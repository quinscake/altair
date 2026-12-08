// Checks that merging two devices' copies of data.json keeps both sides' logs. Run: node test/merge.test.mjs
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
vm.runInContext(js + '\n;globalThis.app = {defaults, mergeStates, today, addDays, get S(){ return S; }};', ctx);
const {app} = ctx, t = app.today(), day = n => app.addDays(t, n);

// The laptop synced first: a skin check-in, a stage move, a run two days ago, vitamins today.
const laptop = app.defaults();
laptop.state.profile.skc = [{d:day(-7), f:'same', n:1, i:0}, {d:day(-1), f:'better', n:0, i:0}];
laptop.state.profile.skHist = [{d:day(-1), n:2}];
laptop.state.profile.at = 100;
laptop.history.days[day(-2)] = {m:'push', ms:[], n:0, c:0, rn:1, v:0};
laptop.state.today.vit = {c:true, dha:true, zn:true}; laptop.state.today.vat = 100;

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
assert.ok(S.state.today.vit.c && S.state.today.sk.am, "today's ticks from both copies are kept");
assert.ok(S.lifts.x.incline.some(e => e.d === t && e.w === 30), "today's lift is in the lift log");

// Both copies checked in on the same day: the copy changed last wins that day.
const a = app.defaults(), b = app.defaults();
a.state.profile.skc = [{d:day(0), f:'worse', n:3, i:1}]; a.state.profile.at = 100;
b.state.profile.skc = [{d:day(0), f:'better', n:0, i:0}]; b.state.profile.at = 300;
app.mergeStates(a, b);
assert.equal(app.S.state.profile.skc.length, 1, 'one check-in per day');
assert.equal(app.S.state.profile.skc[0].f, 'better', 'the newer check-in wins a shared day');

console.log('merge: all checks passed');
