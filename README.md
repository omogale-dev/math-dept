# MathDept Connect

A single place for a college Mathematics Department — notices, timetable, notes,
assignments, discussions, attendance and events. Built with **Next.js 16** +
**Supabase** + **TypeScript**.

This is **Step 1**: account creation, sign-in/sign-out, secure sessions,
protected pages, and a profile with a role (everyone starts as `student`).
The dark / glass app shell and sidebar are in place so later features drop in.

---

## What you need first

- **Node.js 20 or newer** (check with `node --version`)
- A **Supabase account** (free) — https://supabase.com
- A code editor (VS Code is fine)

---

## 1. Create your Supabase project

You have to do this part yourself (creating accounts is on you, not automated).

1. Go to https://supabase.com -> sign in -> **New project**.
2. Name it (e.g. `mathdept-connect`), set a database password, pick a region close
   to your college, create it. Wait ~1 minute for it to provision.

## 2. Create the database tables

1. In your project, open **SQL Editor** -> **New query**.
2. Open `supabase/schema.sql` from this project, copy everything, paste it in, and
   click **Run**. This creates the `profiles` table, the trigger that auto-creates a
   profile on sign-up, and the security rules.

## 3. (Recommended for now) Turn off email confirmation

For the smallest working version, instant sign-up is easiest:

- **Authentication -> Sign In / Providers -> Email** -> turn **"Confirm email" OFF** -> save.

With it off, a new account can sign in immediately. (If you leave it **ON**, sign-up
will instead show "check your email" — the app already handles that path via
`/auth/confirm`, but Supabase's built-in email is slow/rate-limited until you add
your own SMTP. You can revisit this later.)

## 4. Get your keys and add them locally

1. In Supabase, open the **Connect** dialog (top bar) or **Project Settings -> API**.
2. Copy the **Project URL** and the **publishable** key (the `anon` key also works).
3. In this project, copy `.env.local.example` to a new file named `.env.local` and fill in:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-key
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

## 5. Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000 — you should see the landing page. Click **Get started**,
create an account, and you'll land on the dashboard with your name and a `student`
badge. Sign out and back in to confirm sessions work.

### Make yourself an admin (optional)

In Supabase -> **Table Editor -> profiles**, find your row and change `role` to
`admin` (or `faculty`). Refresh the dashboard to see the badge change. Role-based
permissions get wired up in a later step.

---

## 6. Deploy (when you're ready to launch)

1. Push this project to a GitHub repo.
2. Go to https://vercel.com -> **New Project** -> import the repo.
3. Add the same three environment variables in Vercel's project settings, but set
   `NEXT_PUBLIC_SITE_URL` to your real Vercel URL (e.g. `https://mathdept.vercel.app`).
4. Deploy. Then in Supabase -> **Authentication -> URL Configuration**, add your Vercel
   URL to the **Site URL** and **Redirect URLs**.

Free tiers on both Supabase and Vercel are plenty for ~20 users.

---

## Project structure

```
src/
  app/
    page.tsx                 Landing page
    login/page.tsx           Sign in / Create account
    auth/actions.ts          Server actions: signIn, signUp, signOut
    auth/confirm/route.ts    Email-confirmation link handler
    dashboard/layout.tsx     Protected app shell (nav, user, sign out)
    dashboard/page.tsx       Dashboard home
    globals.css              Dark / glass theme
  components/                Logo, SignOutButton
  lib/supabase/
    client.ts                Browser client
    server.ts                Server client
    proxy.ts                 Session refresh + route protection
  proxy.ts                   Proxy entrypoint (Next.js 16)
supabase/schema.sql          Database setup
```

## What's next

- **Step 2:** Notices board — anyone can post, everyone sees it.
- **Step 3:** Restrict posting to faculty/admin (role-based permissions).
- **Step 4:** Add the next feature (timetable or assignments) and repeat the pattern.
