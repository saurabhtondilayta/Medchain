# Connecting MedChain to Supabase

This wires MedChain's **authentication** to Supabase. Until you complete the
follow-up (moving records / requests / ledger off `localStorage`), the data
layer in `src/lib/store.js` still uses the browser store — only login,
registration, and sessions are real.

> **Fallback:** if `.env` is missing the Supabase keys, the app automatically
> stays in its original self-contained localStorage demo. Nothing breaks while
> you set this up.

## 1. Create a project
1. Go to <https://supabase.com> → **New project**. Note the project URL and the
   **anon/public** API key (Project Settings → API).

## 2. Run the schema
1. Supabase dashboard → **SQL Editor** → **New query**.
2. Paste the contents of [`schema.sql`](./schema.sql) and click **Run**.
   This creates the `profiles`, `records`, `access_requests`, and `ledger`
   tables, helper functions, and row-level-security policies.

## 3. Configure the env
1. Copy `.env.example` to `.env` in the project root.
2. Fill in:
   ```
   VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR-ANON-KEY
   ```
3. Restart `npm run dev` (Vite only reads `.env` at startup).

## 4. Make registration use a 6-digit code (not a magic link)
The Register screen expects a **6-digit OTP** by email. Point the email
template at the token:

- Dashboard → **Authentication → Email Templates → Confirm signup**.
- Make sure the body includes `{{ .Token }}` (the 6-digit code). The default
  template uses `{{ .ConfirmationURL }}` (a link) — add or swap in `{{ .Token }}`.

For quick local testing you can instead disable email confirmation:
Dashboard → **Authentication → Providers → Email → "Confirm email" = off**.
With it off, `signUp` returns a session immediately; the OTP step still calls
`verifyOtp`, so leaving confirmation **on** with `{{ .Token }}` is the realistic path.

## 5. Demo accounts
The "Demo patient / Demo hospital" buttons on the login screen only work if
those accounts exist **in Supabase**. Either register fresh accounts through
the app, or create them in Dashboard → **Authentication → Users → Add user**,
then insert matching `profiles` rows.

## What changed in the code
| File | Change |
| --- | --- |
| `src/lib/supabase.js` | New Supabase client (null-safe when unconfigured). |
| `src/context/AuthContext.jsx` | Real auth: `signInWithPassword`, `signUp` + `verifyOtp`, session via `onAuthStateChange`. Falls back to localStorage when unconfigured. |
| `src/components/ProtectedRoute.jsx` | Waits for the async session (`loading`) before redirecting. |
| `src/pages/Login.jsx`, `src/pages/Register.jsx` | `await` the now-async auth calls; OTP banner adapts to emailed codes. |
| `supabase/schema.sql` | Tables, RLS policies, helper functions. |

## Follow-up (not done yet)
Move the data layer in `src/lib/store.js` from `localStorage` to Supabase:
hydrate the in-memory cache from the DB on login, write through on `mutate()`,
and subscribe to Realtime. The selectors (`select.*`) and page components stay
the same — see the inline note at the top of `store.js`.
