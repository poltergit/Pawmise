# Pawmise: manual validation checklist
Things only you can do (they need real accounts, devices and ears). Tick each; send me the failing step plus the server log line or browser console error.

## 0. Setup
- [ ] Server running, `pawmise api up` in the log. `npm test` in `server` and `node --test` in `client` pass.
- [ ] On a push or pull request, the GitHub Actions server tests (including throwaway-Mongo integration tests), client tests, and CSS build all pass.
- [ ] Create two test accounts with different IDs and passwords.

## 1. Pairing (two accounts, two phones)
- [ ] Phone A creates an account, sees the pairing card, taps invite: a code appears. Phone B creates an account, enters the code: both show "paired" within ~15s, names are correct.
- [ ] Reusing the code (third account, or A's old code) fails. A wrong code fails with a clear message.
- [ ] Blind reveal: A seals an answer + guess. On B, open the network tab: `/state` must NOT contain A's answer or guess. B seals; break the seals: both show; judge a guess; nailed = +10 EXP once.
- [ ] Answer draft: type an answer and guess, refresh before sealing, and confirm the same phone/slot restores them; clear draft removes both. The other phone/slot must not see the local draft. Sealing still hides the answer from `/state` until reveal.
- [ ] Mood: A checks in; A can edit or clear the private mood and note while B has not submitted. B sees only "A has checked in". After B picks, both moods show, edit/clear controls disappear, and +10 EXP is awarded only once.
- [ ] Text controls: edit/delete an unfinished task, future or past milestone, unfinished bucket item, and an unredeemed custom coupon; confirm completed tasks/items, redeemed coupons, and sealed answers cannot be changed.
- [ ] Capsule: A writes a note and attaches a photo for tomorrow. B sees "sealed until then"; neither text nor photo is present in `/state` or the image endpoint before opening. The author can see their own photo. After the date, B can load it and it appears in an authorized backup. Also try a photo over the limit and a photo-only capsule.
- [ ] Capsule editing: before opening, A can edit its text/date or replace/remove its photo and delete it; B cannot edit/delete A's note. Once the opening date arrives, neither edit nor delete is offered and the API refuses changes.

## 2. Concurrency and money-ish rules
- [ ] Complete different tasks on both phones at the same second: EXP is the sum of both, streak is +1 not +2.
- [ ] Redeem a coupon you can't afford: refused. Redeem your own coupon: refused. Partner's coupon: works and they get a push.
- [ ] Tap "buy" twice fast on a wardrobe item: charged once.

## 3. Push (real iPhone)
- [ ] In Settings, tap **Install Pawmise** in Chrome when the native prompt is available. If it is not, confirm the Chrome menu instructions and help link are clear. After install, the install action reports the installed state.
- [ ] iPhone: Share > Add to Home Screen, open from the icon, tap *notify me*, allow. Partner's task completion arrives as a notification with the app closed.
- [ ] Streak reminder: enable it, set the hour to the next hour, leave a live streak undone: one push at that hour, none after.

## 4. Look and feel (real browsers: Chrome, Safari iPhone, Android Chrome, Firefox)
- [ ] With WebGL enabled, the shipped rigged retriever loads, stays centered in the park, wags its tail, idles, reacts to a tap, and uses the level-up / long-absence animations. Check each wearable on the model. The same model scales through current levels until the stage-specific models are added. With WebGL blocked or the model unavailable, it falls back to the animated SVG dog.
- [ ] Tilt follows the pointer (desktop) or the phone (tap the habitat once to allow motion on iOS). Tab changes transition smoothly; scroll cards rise subtly where supported. Reduced-motion turns transitions and animation off.
- [ ] Icons: Android install prompt offers Pawmise with the right icon; iPhone home screen icon looks right.
- [ ] No horizontal overflow at 320px or 360px widths. Cards render cleanly: goal, dates, bucket list, recap, trophies, mood, question controls, capsules, wardrobe.
- [ ] Desktop layout uses the companion/pet area beside the active page; the four-item navigation switches Today, Ask, Rewards and Settings, and account actions are in Settings.

## 5. Sound
- [ ] Turn sound on in Settings: tick on task, soft pop on boop, rising chime on level-up. Volume comfortable? Off by default after a fresh install.

## 6. Safety flows
- [ ] Erase: A asks to erase (and leave). B sees the request and can decline (nothing changes) or agree (pet/history/notes gone; A is moved to a fresh solo pet). Request older than 7 days does nothing.
- [ ] Alone (solo) erase works immediately. Leave pairing: partner keeps history, your name disappears from it. Delete account: last person out erases everything.
- [ ] Presence: shows only when BOTH have turned it on.
- [ ] Feature flags: set `FLAGS_OFF=capsules,mood,bucket`, restart: those sections disappear and their endpoints return 404.

## 7. Offline queue, seasons, branches
- [ ] Airplane mode: complete a task: it ticks locally and says it will send. Seal an answer / mood / bucket tick the same way. Turn the network back on: within ~15s (or instantly on reconnect) they reach the server and the partner sees them. Nothing is double-counted if you also did it on the other phone.
- [ ] Offline, boot the installed app: it shows your last view with "offline: showing your last view". Other actions (boop, buy) just say you are offline.
- [ ] Seasonal: items marked "limited" only appear in the wardrobe inside their window (Dec 1 to Jan 6, Feb 1 to 14, Oct 15 to Nov 2) and can't be bought outside it; owned ones stay wearable. The pet mentions the event on alternate days.
- [ ] Branch: reach level 6. The collar color differs by what you did most; dreamers also get firefly-like sparkles. It never changes after it locks in.

## 8. Sparks
- [ ] Open the Rewards tab: a "trophy bonus" toast appears once for any trophies you already have; the sparks counter rises by 25 each. Reopen: no second payout.
- [ ] Hit a weekly goal: +60 EXP and +5 sparks. Buy Tiny wings with enough sparks (and not before): they appear on the 3D pet; Soft aura gives a faint glow. Tapping buy twice charges once.

## 9. Platform
- [ ] Invite link: from phone A tap *share the invite* and open the link on phone B (signed out): after creating an account the code is already typed in; you still tap *join*. Opening the link while paired changes nothing.
- [ ] Notification preferences: switch off "a boop" on B; A boops: B gets nothing, others still arrive. Set quiet hours around the current time: nothing arrives; outside them it does. An erase request always arrives.
- [ ] Sign out everywhere: sign in on two browsers, press it on one: the other is signed out at its next action.
- [ ] `https://YOUR-SERVER/health` shows `{"ok":true,"db":true}` without logging in; put it in an uptime monitor (UptimeRobot, Better Stack).
- [ ] After a deploy that adds a migration, the server log shows `migrated to vN: ...` exactly once.

## 10. Onboarding, feedback, accessibility
- [ ] A brand-new account sees the welcome screen: name the pet, pick a pack; the task list becomes that pack and the pet has that name. A second phone of the same couple never sees it. An account that existed before this version does not see it (migration v3).
- [ ] *report a problem*: a short message is stored; find it in Atlas under the `feedbacks` collection. Under 5 characters is refused.
- [ ] *text size* cycles normal/large/extra large and everything stays readable at 360px width; *font: plain* swaps the handwriting for a plain font. With a screen reader the pet's line and toasts are announced.
- [ ] With the AI key set, questions that contain a link, a banned topic, or no question mark never reach you (look for `ai fallback: output failed the checks` in the log).

## 11. Shared home, story, and recovery
- [ ] Today shows one next task, today's question/check-in, the next important date, and any capsule waiting to open. Quick-add actions are reachable without leaving the home base.
- [ ] In *our story*, search and filter opened capsules, answered questions, milestones, and completed bucket-list items. Sealed questions/answers stay absent; after reveal, both answers appear. Pin a favorite and confirm it remains in the full timeline when **favorites only** is unchecked; filter to favorites, then reload and confirm the pin persists.
- [ ] Delete an editable item and use **Undo** before its brief window closes; confirm it returns once. Let the window expire and confirm Undo is no longer offered. Answer drafts survive refresh on that device and can be cleared before sealing.
- [ ] Complete a promise, redeem a coupon, and open a capsule: each gets gentle feedback without exposing private text. Repeat with reduced motion enabled; decorative movement is absent.
- [ ] With the API unavailable, the sign-in screen explains the connection problem and offers **Retry** instead of waiting indefinitely. Restore the API and retry. While signed in, verify the offline banner and recovery action, and confirm queued work is not duplicated after reconnect.
- [ ] Sign into the same pair on two separate browsers. A shared change appears on the other browser promptly; if the live connection is unavailable, polling still catches it.
- [ ] Configure an administrator and open the admin view: it shows aggregate counts only, without names, answers, capsule text, or other identifying details. A regular account cannot access it.
- [ ] Pair with a friend or family member: onboarding, questions, check-ins, task packs, and notifications make sense without assuming a romantic relationship.
- [ ] **Report a problem**, text-size/font controls, pet/toast announcements, keyboard navigation, visible focus, and reduced-motion behavior work at desktop and mobile widths.
