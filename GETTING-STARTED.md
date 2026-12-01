# Getting Pawmise running (Windows-first, about 20 minutes)

You need three things running: **MongoDB** (the database), the **server** (`server/`), and the **client** (`client/`, the website). Do the steps in order.

## 0. Install once
- **Node.js 18 or newer**: https://nodejs.org (LTS). Check: open a terminal, run `node -v`.
- **A code editor**: VS Code is easiest (Notepad likes to save `.env` as `.env.txt`, which breaks things).
- **MongoDB**: pick ONE in step 2.
- **Two test accounts** (each needs a different ID and password).

## 1. Extract the zip
Right-click `pawmise.zip` > **Extract All**. You want `Desktop\pawmise\server`, `Desktop\pawmise\client` (not `pawmise\pawmise\...`). Open the `pawmise` folder in VS Code (File > Open Folder), then use **Terminal > New Terminal**.

## 2. Database (choose one)
**A. MongoDB Atlas (free, no install, works from anywhere)**
1. https://www.mongodb.com/cloud/atlas > create a free **M0** cluster.
2. *Database Access* > add a user with a password (remember it; avoid `@ : /` in the password).
3. *Network Access* > add your IP (for testing "Allow access from anywhere" is fine).
4. *Connect > Drivers* > copy the string, e.g. `mongodb+srv://user:PASSWORD@cluster0.xxxx.mongodb.net/`. Put your password in and add a database name at the end: `.../pawmise`.

**B. Docker (local)**: install Docker Desktop, then run `docker run -d -p 27017:27017 --name pawmise-mongo mongo`. Your string is `mongodb://127.0.0.1:27017/pawmise`.

## 3. App accounts and testing limit
Create an account in the app with your name, a unique preferred ID, and a password. No email address or email verification is used. IDs are 3-24 letters, numbers, dots, underscores or hyphens; passwords are 8-128 characters and are stored as password hashes. Testing is capped at 50 accounts total (up to 25 couples); registration is also rate-limited.

## 4. Configure the server
In the terminal:
```
cd server
copy .env.example .env
npm install
npm run secret
```
`npm run secret` prints a long random string. Open `server\.env` in VS Code and fill it in (no spaces around `=`):
```
MONGODB_URI=<your string from step 2>
SESSION_SECRET=<the string from npm run secret>
ALLOWED_ORIGIN=http://localhost:3000
```
Leave `GEMINI_API_KEY` empty to use the built-in questions (add a key later for Gemini-written ones) and leave the `VAPID_*` lines empty (they enable push).

Now check everything:
```
npm run doctor
```
It tells you in plain words what is missing or wrong, and tests the database connection. Fix what it reports, run it again until it says **All good**. Then:
```
npm run dev
```
You should see `pawmise api up`. Leave this terminal open. (Changing `.env` later needs Ctrl+C and `npm run dev` again.)

## 5. Configure and start the client
Open a **second** terminal:
```
cd client
```
`PAWMISE_API` in `client\config.js` stays `http://localhost:8787`. Then:
```
npm start
```
Open **http://localhost:3000** in Chrome (not by double-clicking `index.html`). The Tailwind CSS is already built; only run `npm install` then `npm run build:css` in `client` if you edit styles.

## 6. Try it as a couple
1. Normal window: create account A, tap **invite your person**, and copy the 8-character code.
2. Incognito window (or another browser profile): open http://localhost:3000, create account B, and enter the code under **have a code?**.
3. Both windows now show the same pet. Then follow **TESTING.md** top to bottom.

## If something goes wrong
| You see | Do this |
|---|---|
| `missing env ...` when starting the server | `server\.env` is missing or misnamed. `dir .env*` should show `.env` (not `.env.txt`). Run `npm run doctor`. |
| doctor: MongoDB could not connect | Atlas: check password and Network Access. Docker: is the container running (`docker ps`)? |
| Browser shows "cannot reach the server" | The server terminal is not running, or `PAWMISE_API` in `client\config.js` is wrong. |
| Console: CORS error | `ALLOWED_ORIGIN` must include exactly `http://localhost:3000`, no trailing slash. Restart the server. |
| "ID or password is incorrect" | Check the ID spelling; IDs are normalized to lowercase. Use **create an account** if you have not registered yet. |
| Registration says testing is full | The shared database has reached its 50-account cap. Deleting a test account frees a slot. |
| Old version still showing after a change | Hard refresh (Ctrl+Shift+R): the service worker caches the app. |
| `npm` or `node` not recognized | Reinstall Node and reopen the terminal. |

## Day to day
- Start: terminal 1 `cd server` then `npm run dev`; terminal 2 `cd client` then `npm start`.
- Checks: `cd server` then `npm run doctor`; tests: `npm test` in `server`, `node --test` in `client`.

## Optional extras
- **AI-written questions**: create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey), put it in `GEMINI_API_KEY`, and restart. `GEMINI_MODEL` defaults to `gemini-3.8-flash`. In the server log, `ai fallback:` means a call failed.
- **Push notifications**: `npx web-push generate-vapid-keys`, put the two keys in `VAPID_PUBLIC` / `VAPID_PRIVATE`, restart; then tap **notify me** in the app. On iPhone, add the app to the Home Screen first.
- **Turn features off**: `FLAGS_OFF=capsules,mood,bucket` in `.env`.

## Putting it online later
1. API: deploy `server/` to Render, Railway or Fly. Set its environment variables from `server/.env.example`. In the API host's settings, set `ALLOWED_ORIGIN` to the exact frontend origin, with no trailing slash: `https://pawmise-client.vercel.app`. Add any custom domain and `http://localhost:3000` (if needed) as comma-separated origins. Keep the service awake for reminder and capsule pings.
2. Website: deploy `client/` to Vercel. The Vercel project root is `client`; `client/vercel.json` configures the CSS build and static output.
3. In `client/config.js`, set `PAWMISE_API` to the API host's HTTPS URL. If you add a custom frontend domain, add its exact origin to the API host's `ALLOWED_ORIGIN` too. After changing it, redeploy or restart the API.
4. In Vercel, open the project **Settings > Domains** and add `pawmise.thatdevmichael.me`. Create the DNS record Vercel shows at your domain's DNS provider; do not guess the CNAME target.
5. Before sharing with other couples: add a short privacy note (the app stores account IDs, names, and couples' private answers).
