# Altair

Astronaut-training tracker: gym, runs, skin care, protein and vitamins, plus a budget for AI subscriptions. *Ready when the call comes.*

Phone first, three tabs (Today, Skin, AI), in a **Korean space** look (Dec 2026): an indigo night with faint, still stars, taegeuk red for training, celadon for done, and a little Hangul beside a few labels (Altair is 견우성 in Korean).

**Today** shows only what you tick: one nudge, a line for the week (gym and runs, minimum 2 runs a week, any days), one checklist (skin AM and PM with today's products, and run) and a gym card with today's group. Tap **Start** to open the group picker, session length and lifts; each lift's weight controls sit on their own line, sized for a thumb. A group that's resting or not next is dimmed; tap it twice to train it anyway (Altair guides, it doesn't block). A lift you've never logged shows a starting point, like *New: try about 5 kg*. Under the cards are three quiet words, like Polaris's Note and Later: **Protein** (one tap: Hit, Close or Missed; optional, so it no longer counts toward readiness), **Plan** (every lift's weight now and the next step) and **Record** (readiness, rank, the growing tree, three totals and the calendar). Tap a word to open it in place, tap it again or press Esc to close it; one opens at a time and all start closed.

**Skin** has its own light K-beauty theme. It shows the weekly check-in on Sundays (how your skin is, new red pimples, any irritation), today's AM and PM steps, vitamins (one check for all three: vitamin C, DHA, zinc), the To buy list (tap an item once you've bought it: an empty one becomes your open one, a low one gets a spare) and any stage suggestion, and a week calendar (tap a day; arrows move between weeks). Five quiet words open the rest: **Stage** (three stages: **1 Clear**: azelaic mornings, Anua 10% + Hyaluron; retinol Mon/Wed/Fri; salicylic Sat; Benzac Tue/Thu from 20 Dec 2026. **2 Maintain**: vitamin C mornings, retinol Mon/Wed/Fri, azelaic other nights, Benzac only on a new pimple. **3 Scars**: dermatologist treatments on the Stage 2 routine, later, once you can book one; not suggested until the dermatologist is marked booked), **Inventory** (a *Before you fly* list at the top for the move home: 5 Anua azelaic, 5 Skin Aqua Super Moisture, 2 Anua Nano Retinol, 1–2 Anua niacinamide, each with a Got it tick; the same items lead the To buy list until ticked; then face wash, moisturizer, sunscreen, lip balm, each treatment and the three vitamins: the open one (OK, Low, None), spares on hand, and a brand you can type; anything in use or starting within three weeks that's low or out with no spare goes on To buy; retinol has its replacement lined up: Anua Nano Retinol 0.3% + Niacin, for when CeraVe stops helping; face wash has CeraVe Hydrating Facial Cleanser for when the Melano runs out; each item also says how easy it is to find in the Philippines: azelaic, the Skin Aqua Super Moisture gel and the Anua retinol are hard, so bring spares), **Guide** (what each product is for), **Timeline** (the dermatologist sits at *Later*: not needed for Stages 1–2) and **Reactions** (what to do if something feels off). **Niacinamide** (Anua 10% + TXA 3%) goes on first every morning in every stage from 7 Dec 2026, once the inventory says you have it. Check-ins suggest when to move up or back; you tap to move. *Repair mode* switches to cleanser and moisturizer only; ending it brings products back in steps.

**AI** has its own **Korean retro-future pop** look (Dec 2026): cream paper with halftone dots, navy outlines with hard offset shadows, a cobalt card with a perspective grid and a ringed planet, D-day stickers, and 인공지능 예산 in Black Han Sans. It's a monthly fund for AI subscriptions. Each billing period runs from your renewal day to the day before it next month: your monthly budget goes in, that period's plan (Pro, Max or Free) and any other AI spending come out, and whatever is left **rolls over**, so a run of Pro periods saves up for a Max one. The card shows what's left this period (or how far over), a D-day to the next charge, and what was carried in, added and spent. **Claude plan** shows this period and the next eleven with what's left at the end of each; tap one to switch Pro, Max or Free. Above the tiles: the next Max and whether it fits, or the first period it would fit without the fund going below zero (one tap plans it), and, when you're not on Max, what switching this period would cost. Three quiet words open the rest: **Spending** (this period's charges; add other AI spending such as API credits), **History** (past periods; appears after the first one) and **Setup** (monthly budget, renewal day, usual plan, plan prices, what you'd saved at the start, currency). Reset leaves the AI fund alone.

**Settings** (the weight button, top right) holds GitHub sync, body weight with its trend, gym days and runs a week, and Reset. If this copy isn't syncing at all (for example a new home-screen icon, which starts with empty storage), a blue banner says so; tap it to connect.

The whole app is one file, `index.html`. Your data does not live in this repo. It lives in a separate **private** repo as `data.json`, and the app commits to it every time you log something.

## Setup (about 5 minutes)

### 1. Private data repo
1. Create a new repository named `altair-data` and set it to **Private**.
2. Tick **Add a README file** so the `main` branch exists.
3. Leave it otherwise empty. Altair creates `data.json` on its first sync.

### 2. App repo (this one)
1. Create a repository named `altair` and upload all of these files together (drag them in at once):
   `index.html`, `manifest.json`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `README.md`
2. Go to **Settings → Pages**. Under Source, choose **Deploy from a branch**, then pick `main` and `/ (root)`, and save.
3. After a minute the app is live at `https://<your-username>.github.io/altair/`.

GitHub Pages on a free account needs this repo to be **public**. That's fine, because it only holds code. To keep the code private too, you need GitHub Pro.

### 3. Access token
1. Open https://github.com/settings/personal-access-tokens/new
2. Name it `altair` and pick an expiry (a year is fine).
3. Under **Repository access**, choose **Only select repositories → altair-data**.
4. Under **Permissions → Repository permissions**, set **Contents: Read and write**. Nothing else is needed.
5. Generate the token and copy it (it starts with `github_pat_`).

### 4. Connect
1. Open your Pages URL.
2. Tap **Parameters** (top right), then **GitHub sync → Configure**.
3. Fill in:
   - **Data repository:** `<your-username>/altair-data`
   - **Branch:** `main`
   - **File:** `data.json`
   - **Access token:** the token from step 3
4. Tap **Save and sync**. The status should read **Saved to GitHub**.

Repeat step 4 on each phone or laptop. Every device then reads and writes the same `data.json`.

## Home screen (iPhone)
1. Open your Pages URL in Safari, tap **Share → Add to Home Screen**. It gets the moon icon and opens full screen with no browser bars.
2. If you added it before the moon icon (6 Dec 2026), delete the old icon first, then add it again. iPhone saves the icon only when you add it. Your data stays.
3. Set up **GitHub sync inside the home-screen app**. On iPhone it keeps its own storage, separate from Safari, so a token saved in Safari won't carry over. Until you do, a blue banner at the top says this copy saves on this device only.

## Moving your data from the Claude version
1. In the Claude-hosted Altair, open **Parameters → GitHub sync → Copy my data**.
2. In your Pages copy, open the same dialog, tap **Paste data from another device**, paste, and tap **Import**.

If copying is blocked there, use the Pages copy from the start. Nothing has been logged yet beyond today.

## How sync works
- Every tap is saved on the device first, then sent to GitHub about 4 seconds later, or right away when you switch apps. Commit messages look like `altair: 2026-11-29 18:40`.
- No signal at the gym? Logs stay on the phone, marked as not synced yet, even if you close the app. They go up by themselves once you're back online.
- If another device saved first, Altair combines both copies instead of overwriting, so neither device loses logs.
- Open devices check GitHub every minute, so a laptop left open catches up on its own.
- A day runs from 3am to 3am, so a late session or meal counts for the day you started it.
- The token is stored only in that browser's local storage. **Disconnect** removes it. The data stays in the repo.
- Your full history is the commit log of `altair-data`. To undo a bad day, restore an older `data.json` from there.

## Troubleshooting
| Message | Fix |
|---|---|
| Token rejected | The token expired or was mistyped. Make a new one. |
| No access | The token is missing **Contents: Read and write**, or `altair-data` wasn't selected. |
| Repository, branch or file path not found | Check the spelling of `owner/name`, and confirm the repo has a `main` branch (step 1.2). |
| Offline · saved here, will sync | Nothing to do. It retries on its own. (In the Claude-hosted copy it never can, so use your Pages URL.) |
| Sync paused (red banner) | Tap it and fix the token, repo or branch. Logs made meanwhile are kept and sent once it's fixed. |
