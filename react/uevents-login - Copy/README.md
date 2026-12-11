# uevents-login

Email + password sign-up with email verification (via Brevo). React + Vite
frontend, small Express API.

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Create your env file.** Copy `.env.example` to `.env.local` in the project
   root and fill it in:

   | Variable | What it is |
   |---|---|
   | `BREVO_API_KEY` | Brevo API key. Ask the project owner for it (never commit it). |
   | `BREVO_SENDER_EMAIL` | A sender address verified in Brevo. |
   | `BREVO_SENDER_NAME` | Display name on the verification email. |
   | `SESSION_SECRET` | Random string that signs the session cookie. Generate your own: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
   | `APP_URL` | Where the Vite app runs. Use `http://localhost:5173` for local dev. |

3. **Run it**

   ```bash
   npm run dev:all
   ```

   This starts Vite on http://localhost:5173 and the API on
   http://localhost:3001. Vite proxies `/api` to the API server.

   You can also run them separately: `npm run dev` and `npm run server`.

## How it works

- `/` shows the sign-in page, `/signup` shows the sign-up page.
- Sign up creates an unverified user and emails a link through Brevo.
- The link hits `GET /api/verify`, which marks the user verified (links expire
  after 24 hours) and redirects to the sign-in page.
- Sign in (`POST /api/login`) requires a verified email and sets a signed,
  `httpOnly` session cookie that lasts 7 days.

## Project layout

```
server/
  index.ts        Express routes: /api/signup, /api/verify, /api/login
  lib/auth.ts     Password hashing, verify tokens, session cookie signing
  lib/brevo.ts    Sends the verification email through Brevo's API
  lib/users.ts    User storage (see below)
src/
  App.tsx         Picks the sign-in or sign-up page
  pages/          LoginPage.tsx, SignupPage.tsx
```

## Notes

- **User storage is a local JSON file** (`data/users.json`, gitignored). Accounts
  you create locally only exist on your machine. To move to a real database,
  replace `read()` and `write()` (or the whole module) in `server/lib/users.ts`.
  The routes only use `mutate()` and `findByEmail()`.
- **Brevo IP blocking:** if sending fails with a 401 about an "unrecognised IP
  address", add your IP at https://app.brevo.com/security/authorised_ips or turn
  blocking off.
- **Never commit** `.env.local` or `data/`.

## Not built yet

- Resend-verification option
- Rate limiting on login and sign-up
- Logout and a way for the frontend to read the current session
- Real database