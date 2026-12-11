// Checks the parts that could lose or miscount your data: merging two devices' copies, and the AI budget's prices and Paid lock.
// Run: node test/data.test.mjs (Node only, nothing to install)
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert';

// Load the app's own script with a stand-in page: every element, property or call returns another stand-in.
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const js = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
const page = new Proxy(function(){}, {get:(t, k) => k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : page, apply:() => page, construct:() => page, set:() => true});
const mem = {};
const ctx = vm.createContext({document:page, window:page, navigator:{}, performance:{now:() => 0}, matchMedia:() => ({matches:false}),
  localStorage:{getItem:k => mem[k] ?? null, setItem:(k, v) => { mem[k] = String(v); }, removeItem:k => { delete mem[k]; }},
  setTimeout:() => 0, clearTimeout:() => {}, setInterval:() => 0, requestAnimationFrame:() => 0, Intl, TextEncoder, TextDecoder, btoa, atob, console});
vm.runInContext(js + '\n;globalThis.app = {defaults, normalize, mergeStates, mergeAI, aiSetPrice, aiPrice, aiPaid, aiStartOf, aiTotals, aiNow, aiShift, today, addDays, get S(){ return S; }, set S(v){ S = v; }};', ctx);
const {app} = ctx, t = app.today(), day = n => app.addDays(t, n);

// The laptop synced first: a skin check-in, a stage move, a run two days ago, vitamins today.
const laptop = app.defaults();
laptop.state.profile.skc = [{d:day(-7), f:'same', n:1, i:0}, {d:day(-1), f:'better', n:0, i:0}];
laptop.state.profile.skHist = [{d:day(-1), n:2}];
laptop.state.profile.at = 100;
laptop.history.days[day(-2)] = {m:'push', ms:[], n:0, c:0, rn:1, v:0};
laptop.state.today.vit = {d3:true, fo:true, cr:true, zn:true}; laptop.state.today.vat = 100;

// The phone was offline: body weight later than the laptop's check-in, a Pull session yesterday, skin AM and a lift today.
const phone = app.defaults();
phone.state.profile.skc = [{d:day(-7), f:'same', n:1, i:0}];
phone.state.profile.kg = 61.2; phone.state.profile.at = 200;
phone.body.w = [{d:day(-1), kg:61.2, at:200}];
phone.history.days[day(-1)] = {m:'pull', ms:['pull'], ml:[1], n:3, c:1, v:3};
phone.lifts.x.row = [{d:day(-1), w:25, u:'kg', h:0, s:3, at:150}];
phone.state.today.sk = {am:true, pm:false}; phone.state.today.sat = 200;
phone.state.today.ex.incline = {w:30, u:'kg', h:false, done:true, at:200};

app.mergeStates(laptop, phone);
const S = app.S, dates = a => (a || []).map(x => x.d).join(' ');

assert.equal(dates(S.state.profile.skc), `${day(-7)} ${day(-1)}`, "the laptop's check-in survives the phone's newer profile");
assert.equal(dates(S.state.profile.skHist), day(-1), "the laptop's stage move survives too");
assert.equal(S.state.profile.kg, 61.2, 'settings follow the copy changed last');
assert.ok(S.history.days[day(-2)] && S.history.days[day(-2)].rn, "the laptop's run is kept");
assert.ok(S.history.days[day(-1)] && S.history.days[day(-1)].c, "the phone's session is kept");
assert.equal(dates(S.lifts.x.row.filter(e => e.d !== 'base')), day(-1), "the phone's lift is kept");
assert.equal(dates(S.body.w), day(-1), "the phone's body weight is kept");
assert.ok(S.state.today.vit.d3 && S.state.today.sk.am, "today's ticks from both copies are kept");
assert.ok(S.lifts.x.incline.some(e => e.d === t && e.w === 30), "today's lift is in the lift log");

// Both copies checked in on the same day: the copy changed last wins that day.
const a = app.defaults(), b = app.defaults();
a.state.profile.skc = [{d:day(0), f:'worse', n:3, i:1}]; a.state.profile.at = 100;
b.state.profile.skc = [{d:day(0), f:'better', n:0, i:0}]; b.state.profile.at = 300;
app.mergeStates(a, b);
assert.equal(app.S.state.profile.skc.length, 1, 'one check-in per day');
assert.equal(app.S.state.profile.skc[0].f, 'better', 'the newer check-in wins a shared day');


// AI budget: a new price counts from next month; months already charged keep what they cost.
app.S = app.normalize(app.defaults());
const A = app.S.state.aib, m = n => app.aiShift(app.aiNow(), n);
Object.assign(A, {budget:30000, start:m(-1), plans:{pro:1100, max:8000}, months:{[m(-1)]:'max', [m(0)]:'max', [m(1)]:'max', [m(2)]:'pro'}});
app.aiSetPrice('max', 8500);
assert.equal(app.aiPrice(m(-1), 'max'), 8000, 'last month keeps what it cost');
assert.equal(app.aiPrice(m(0), 'max'), 8000, 'this month was charged at the old price too');
assert.equal(app.aiPrice(m(1), 'max'), 8500, 'next month uses the new price');
assert.equal(app.aiTotals().spent, 8000 + 8000 + 8500 + 1100, 'the year adds up');
A.months[m(-1)] = 'pro';
assert.equal(app.aiPrice(m(-1), 'pro'), 1100, 'a month switched to Pro costs Pro');

// Entering a price for the first time freezes nothing at 0.
A.plans.pro = 0; app.aiSetPrice('pro', 1200);
assert.equal(app.aiPrice(m(-1), 'pro'), 1200, 'a first price applies to every month');

// Frozen prices survive a merge with a copy that never saw the change.
const other = app.normalize(app.defaults()).state.aib;
assert.equal(app.mergeAI(other, A).paid[`${m(0)}:max`], 8000, 'the merged copy keeps the frozen price');

// Paid: a month locks only once its charge date has come, keeps its price, and the lock survives a merge.
app.S = app.normalize(app.defaults());
const B = app.S.state.aib;
Object.assign(B, {budget:30000, start:m(0), plans:{pro:1100, max:8000}, months:{[m(0)]:'max', [m(1)]:'pro'}});
assert.ok(app.aiStartOf(m(0)) <= t && app.aiStartOf(m(1)) > t, 'this month has been charged, next month has not');
assert.ok(!app.aiPaid(m(1)).ok && !B.lk[m(1)], 'next month cannot be marked paid before its charge date');
assert.ok(!app.aiPaid(m(2)).ok && !B.lk[m(2)], 'a month with no pick cannot be marked paid');
assert.ok(app.aiPaid(m(0)).ok && B.lk[m(0)] === 1, 'this month can be marked paid');
app.aiSetPrice('max', 9000);
assert.equal(app.aiPrice(m(0), 'max'), 8000, 'a paid month keeps what it cost');
const older = app.normalize(app.defaults()).state.aib;
Object.assign(older, {months:{[m(0)]:'max'}, mat:{[m(0)]:1}});
assert.equal(app.mergeAI(older, B).lk[m(0)], 1, 'the lock survives a merge with an older copy');
assert.ok(app.aiPaid(m(0)).ok && !B.lk[m(0)], 'tapping Paid again unlocks');

// Monthly budget: set on its own; each month that has started adds it, a month marked paid takes off what it cost,
// and the year projected is twelve budgets less every pick, paid or planned.
app.S = app.normalize(app.defaults());
const C = app.S.state.aib;
Object.assign(C, {mo:5000, budget:1, start:m(0), plans:{pro:1100, max:8000}, months:{[m(0)]:'max', [m(1)]:'pro', [m(2)]:'max'}});
let Tt = app.aiTotals();
assert.equal(Tt.now, 5000, 'nothing paid yet: this month\'s budget is all left');
assert.equal(Tt.left, 60000 - (8000 + 1100 + 8000), 'the year projected counts every pick');
app.aiPaid(m(0)); Tt = app.aiTotals();
assert.equal(Tt.paid, 8000, 'the paid month is an expense');
assert.equal(Tt.now, 5000 - 8000, 'what was paid this month comes off already');
assert.equal(Tt.bal[m(0)], -3000, 'balance after this month');
assert.equal(Tt.bal[m(1)], -3000 + 5000 - 1100, 'balance after next month, if the plan holds');
assert.equal(Tt.bal[m(11)], Tt.left, 'the last month ends where the year projected does');
const picksBefore = Tt.left; C.months[m(3)] = 'pro';
assert.equal(app.aiTotals().now, -3000, 'planning a later month does not touch what is left now');
assert.equal(app.aiTotals().left, picksBefore - 1100, 'but it does change the year projected');
const olderC = app.normalize(app.defaults()).state.aib; olderC.at = 1; C.at = 2;
assert.equal(app.mergeAI(olderC, C).mo, 5000, 'the monthly budget survives a merge');

console.log('data checks: all passed');
