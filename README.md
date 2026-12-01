# Pawmise
<<<<<<< HEAD
> **New here? Start with GETTING-STARTED.md** (step by step, Windows-first), then TESTING.md.

Private couple's pet app. Static frontend (Vercel or Netlify) + Express/MongoDB API. The Gemini key never leaves the server.

## Requirements
Node 18+, a MongoDB URI (Atlas free tier works), optional Gemini API key (without it, questions come from a built-in pool).

## Run locally
```
cd server && cp .env.example .env   # fill MONGODB_URI, SESSION_SECRET, GEMINI_API_KEY
npm install && npm run dev
cd ../client && npm install && npm run build:css
npx serve . -l 3000                  # or open index.html; add the origin to ALLOWED_ORIGIN
```
Create an account with a name, unique ID, and password. The first person gets a one-time invite code (valid 48h, single use); their partner creates an account and enters the code. Testing is capped at 50 accounts.

## Deploy
1. API: host `server/` on Render/Railway/Fly. Set the variables from `server/.env.example` (`ALLOWED_ORIGIN` = your website URL). Use a host that stays awake for reminders.
2. Frontend: set `client/config.js` to the deployed API URL, then deploy `client/` to Vercel or Netlify. Vercel settings are in `client/vercel.json`; add your custom domain in Vercel project settings.

## API (all under `/api`, header `Authorization: Bearer <session token>`)
`GET /state` · `POST /tasks` · `DELETE /tasks/:id` · `POST /tasks/:id/complete` · `POST /question/answer {slot,text}` · `POST /question/reveal` · `POST /question/next` (AI, 10/hr) · `GET /history` (memory book) · `POST /tasks/:id/complete {slot}` · `POST /profile {petName|reroll|slot,name}`
=======
Private couple's pet app. Static frontend (Netlify) + Express/MongoDB API. The supported implementation is `client/` with `server/src/`; the Anthropic key never leaves the server.

## Requirements
Node 18+, a MongoDB URI (Atlas free tier works), optional Anthropic API key (without it, questions come from a built-in pool).

## Run locally
```
cd server && cp .env.example .env   # fill MONGODB_URI, PAWMISE_KEY_A, PAWMISE_KEY_B, and optional AI/push settings
npm install && npm run dev
cd ../client && npm install && npm run build:css
npx serve . -l 8888                  # add http://localhost:8888 to ALLOWED_ORIGIN
```
First load asks for your passcode; it is stored in that browser.
Each partner has their own (`PAWMISE_KEY_A` / `PAWMISE_KEY_B`). The server derives who you are from it, so nobody can answer or rename in the other's place.

## Deploy
1. API: host `server/` on Render/Railway/Fly. Set every variable from `.env.example` (`ALLOWED_ORIGIN` = your Netlify URL).
2. Frontend: the deployed build uses `https://pawmise-3569.onrender.com` by default and localhost uses `http://localhost:8787`. Push to Netlify; `netlify.toml` builds the Tailwind CSS (no CDN).

## API (all under `/api`, header `x-pawmise-key`)
`GET /state` · `POST /tasks` · `PATCH /tasks/:id` · `DELETE /tasks/:id` · `POST /tasks/:id/complete` · `POST /question/answer {text}` · `POST /question/reveal` · `POST /question/next` (AI, 10/hr) · `GET /history` (memory book) · `POST /profile {petName|reroll|name}`
>>>>>>> origin/main
Stash: `POST /coupons {label,cost}` · `DELETE /coupons/:id` · `POST /coupons/:id/redeem` · `POST /stash/:id/use`
Every EXP point earned is also spendable currency (the wallet); redeeming a coupon spends it atomically and never lowers the pet's level.
Every route returns the full state. EXP, levels, streaks and the blind reveal are computed server-side; answers are not sent to the client until revealed.

## Two phones
You only ever see your own answer box; your partner's shows `still writing…` or a sealed envelope. Phones sync every 15s and when the tab regains focus. EXP, streak and bonus updates are atomic on the server.

## Also included
- **Install + offline shell:** `manifest.json` + `sw.js` (network-first shell cache). Add to home screen on Android/iOS. Note: icon is SVG; add 192/512 PNGs to the manifest if your browser wants them for the install prompt.
- **Push pings:** `npx web-push generate-vapid-keys`, set `VAPID_*`, deploy, then each partner taps *notify me* once. You get pinged when your partner finishes a task, seals an answer or breaks the seals. iOS needs the app added to the home screen first.
- **Editable tasks:** ✎ edits label + EXP, × deletes, any unfinished task. Finished tasks are locked.
<<<<<<< HEAD
- **Tests:** `cd server && npm test` (day/timezone/EXP/fallback-question logic).

## 3D layer
The pet lives in a sunny illustrated dog park with a doghouse, grass and a tennis ball. The habitat tilts with the pointer or phone gyro; tabs turn like pages; revealed answers flip over; cards swing up out of depth as you scroll (needs CSS scroll-driven animations: Chrome, Edge, Safari 26+; elsewhere cards just appear flat); confetti tumbles in 3D. Decorative motion respects `prefers-reduced-motion`.

## Coupons and backup
A coupon is a promise: whoever creates it can't cash it in, their partner can, and the creator gets pinged. Built-in coupons are open to either of you. *Download a backup* (Stash tab) exports everything as JSON; unrevealed answers are never included.

## WebGL pet
The WebGL pet uses the rigged Golden Retriever in `client/models/golden_retriever_pet.glb` and its bundled `Idle`, `Walk`, `Jump`, `Play_Excited`, `Sleep`, `Paw_Shake`, and other animation clips. `client/vendor/GLTFLoader.js` matches the vendored three.js r128. Tapping the dog triggers a playful reaction; daily activity, level-ups, and long absences choose fitting animations. The current model scales through the existing level stages until stage-specific models are added. It stays centered in the park, pauses off-screen and in hidden tabs, and falls back to the animated SVG if WebGL or the model is unavailable. `cd client && node --test` checks the stage mapping and bundled rig/animations without a GPU.

## Accounts
Accounts use a unique, case-insensitive ID and a password hashed with scrypt; no email is collected or verified. Registration is limited to 5 attempts per IP per hour and 50 total accounts in the test database. `POST /auth/register`, `POST /auth/login`, `POST /invite`, `POST /join {code}`, `DELETE /account`. Deleting an account frees a testing slot; the last person out erases the couple's data.

## Guess, boop, leave
- **Guess my answer:** when sealing an answer you can also guess what your partner will say (hidden until the reveal). After the reveal, each person judges the guess about their own answer: nailed it (+10 EXP, once each), close, or missed.
- **Boop (♥ on the habitat):** shows on your partner's pet and pings their phone. 20 per hour.
- **Leave this pairing:** you get a fresh solo couple; your partner keeps the shared pet and history and your name is removed from it. Download a backup first if you want the history.

## Timezone, reminders, icons
- **Per-couple timezone:** set from your browser at first sign-in; either partner can switch it in *little settings* (Stash tab). Tasks, streaks, daily questions and the bonus all use it. A couple has one shared day, so long-distance couples have to pick one.
- **Streak reminder:** opt-in per person, sent once at the hour you choose (that is also your quiet hours: nothing else is ever sent by it), only when your streak is alive and nobody has done a task today. It runs on a timer inside the API process, so it needs a host that stays awake. Turning it on also asks for push permission.
- **Memory book** now shows each guess and whether it was nailed.
- **PNG icons** (192/512) are in the manifest for Android install.

## Wardrobe and gentle mood
- **Wardrobe (Stash tab):** bow, crown, glasses, scarf, bought from the shared EXP wallet (atomic, no double-buy), one item per slot (head/face/neck), worn on the 3D pet. The SVG fallback pet does not show accessories.
- **Gentle mood:** if nobody has done anything for 3+ days the pet looks wistful (small frown, sleepy eyes, head tilt) and says it missed you. There is no EXP loss, no level loss, and no streak guilt beyond the existing streak counter. The first task of the day brings the smile back.

## Our dates and the weekly goal
- **Weekly goal (top of Tasks):** every task either of you finishes counts toward a shared target (default 7, adjustable 3 to 21). Reaching it pays +60 EXP once per week and pings your partner. The week starts Monday in your couple's timezone and resets by itself.
- **Our dates (bottom of Tasks):** set *together since* for an anniversary countdown (it counts which anniversary is next) and add up to 10 more dates, one-off or yearly (birthdays). On the day, the pet boops and says so once. No EXP is attached to dates.

## Our week and trophies (Stash tab)
Loads when you open the tab: tasks done this week, questions opened, guesses nailed, current and best streak, plus 11 trophies derived from your existing data (levels, streaks, reveals, nailed guesses, goals won, wardrobe, coupons, dates). New trophies celebrate the next time you open the tab. *Share our week* sends a one-line text. `bestStreak` and `goalsWon` only count from this version onward.

## Question settings, bucket list, sound
- **Questions:** *light / mixed / deep* sets the category of the NEXT questions (mixed leans light). *like* / *meh* rate the current question per person; those thumbs on past questions (never your answers) are sent to the AI as taste hints. *skip this one* works only while nothing is sealed; skip and "another question" share one limit of 10 per hour per couple.
- **Bucket list (Tasks tab):** up to 30 shared things to do. Ticking one off is permanent and pays +20 EXP once; unfinished ones can be removed.
- **Sound (little settings):** off by default; soft chimes on task, boop and level-up, generated with WebAudio (no audio files).

## Mood check-in and time capsules (Ask tab)
- **Mood:** each of you picks calm / happy / tired / stressed / low (plus an optional one-liner) once a day. Nothing shows until both are in, then both appear together. +10 EXP once a day when both have checked in. Mood data is left out of backups.
- **Time capsules:** write a note or attach a photo that opens on a future date (up to 5 years, max 20). Photos are resized to at most 250 KB and stored with the capsule. Before it opens, neither the note text nor photo is sent to the recipient; on the day, a background check pings them once. Backups only include unlocked notes and your own.

## Erase with consent, presence, flags, error log
- **Erase our history (Stash tab):** either partner asks; the other must agree (optionally the asker also leaves). Wipes pet, tasks, questions, answers, coupons, stash, notes, dates, bucket list; accounts stay. Request expires after 7 days; either side can cancel. If you're alone it erases immediately.
- **Presence:** opt-in per person; you only see your partner's last-seen when both of you have it on.
- **Feature flags:** `FLAGS_OFF=capsules,mood,bucket` in the server env switches those features off (UI hidden, endpoints 404).
- **Error log:** unexpected browser errors are posted (max 5 per page, no personal data beyond your user id) and printed in the server log as `client-error`. No third-party analytics or tracking is included.
- **Pet speech:** the pet's line now depends on time of day, tasks done, streak and absence, and uses your name. `TESTING.md` is the manual validation checklist.

## Offline queue, seasons, branches, more wardrobe
- **Offline queue:** task completions, answer seals, mood check-ins and bucket ticks made without signal are kept on the device (max 50, dropped after 12h) and sent on reconnect; tasks tick locally at once. The app also remembers your last view for offline starts. Boops, purchases and settings need a connection.
- **Wardrobe:** 11 items now. Three are seasonal (Santa hat Dec 1 to Jan 6, Sparkle glasses Feb 1 to 14, Pumpkin Oct 15 to Nov 2): buyable only in season, wearable forever once owned.
- **Seasonal events:** the pet mentions the active season on alternate days.
- **Evolution branches:** at level 6 the dog locks in doer / talker / dreamer from what you did most (tasks / revealed questions / bucket ticks + capsules). The branch gives its collar a distinct color; dreamers also get firefly-like sparkles.

## Sparks (game credits)
Two currencies, on purpose. **EXP** grows the pet and pays for everyday things (coupons, basic wardrobe). **Sparks** are rarer and only earned, never bought: +25 the first time each trophy is unlocked (claimed when you open the Stash tab; existing trophies pay out once as a catch-up) and +5 each time you hit the weekly goal. They buy the rare back-slot items: *Tiny wings* (60) and *Soft aura* (90). Trophies and wings are visible on the 3D pet only. No payment code exists anywhere in this app.

## Platform bits
- **API versioning:** the app now talks to `/api/v1`; `/api` stays as an alias so older cached copies keep working. `GET /health` (no login, no data) is for uptime pings.
- **Migrations:** `server/src/migrate.js` runs at startup and applies numbered, repeat-safe data fixes (v1 and v2 backfill old answers and ratings). New schema changes that touch existing data become the next number there.
- **Invite links:** *share the invite* sends `yoursite/?invite=CODE`; it only pre-fills the code, the person still taps join.
- **Notification preferences:** per type switches plus quiet hours (little settings). Erase requests always come through.
- **Sign out everywhere** revokes every session token for your account.

## Onboarding, feedback, accessibility, AI checks
- **Onboarding:** new couples name the pet and pick a task pack (a bit of everything, living together, long distance, gamers). Applies once; existing couples are skipped by migration v3.
- **Report a problem:** stored in the `feedbacks` collection (read it in Atlas); 5 per hour per person; deleted with the account.
- **Accessibility:** text size (3 steps) and a plain-font switch in little settings, remembered per device; the pet's line and toasts are announced to screen readers.
- **AI checks:** the generated question must be one clean question mark-ended line of 15 to 200 characters, with no links and nothing from a small off-limits list (sex, violence, self-harm, infidelity, passwords, body weight, ex-partners). Otherwise the built-in set is used. The list is a starting point you can edit in `server/src/ai.js`.
=======
- **Evolution gallery:** preview every pet stage and reroll the current look.
- **Task variety:** categories, daily/weekday/weekend/custom schedules, and optional partner approval.
- **Weekly goals, streak freezes, pet care:** track the week, protect one streak gap, and maintain happiness/comfort.
- **Memories:** add private notes, mood, photo URLs, anniversaries, and seasonal looks.
- **Question categories and notification preferences:** choose the reflection style and which pushes you receive.
- **Card collection:** collect 60 Golden Retriever cards in six themed sets, with ratings from 1 to 10, rarity weights, pity protection, level rewards, duplicates, and pawdust.
- **Tests:** `cd server && npm test` (day/timezone/EXP/fallback-question logic).
>>>>>>> origin/main
