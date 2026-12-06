# Turn on accounts and sync (free, about 15 minutes)

The app works without any of this. Do it when you want sign-in and cross-device sync.

1. **Create a project.** supabase.com → sign up → New project (Free plan). Pick a region near you (Singapore or Mumbai) and save the database password.
2. **Create the tables.** In the project: SQL Editor → New query → paste all of `supabase/setup.sql` → Run. **Already did this before the Daybook update?** Run `supabase/migrate-modules.sql` instead, once, before uploading the new app files. Your existing data is kept.
3. **Connect the app.** Project Settings → API. Copy the Project URL and the `anon` public key into `config.js`. If your dashboard only shows a "publishable" key, use that, and if sign-in errors, use the anon key from the Legacy API keys tab. Both are meant to be public; the database rules protect each user's data.
4. **Allow your site.** Authentication → URL Configuration: set Site URL to your GitHub Pages address (e.g. `https://you.github.io/money-go/`) and add the same address under Redirect URLs.
5. **Email sign-up.** Authentication → Sign In / Providers → Email is on by default, and users confirm by email. Supabase's built-in mailer has a very low hourly limit, fine for you and a few friends. For testing you can turn off "Confirm email".
6. **Google sign-in (optional).** In Google Cloud Console create an OAuth client (type Web). Add the redirect URI shown in Supabase under Authentication → Providers → Google (it looks like `https://YOUR-REF.supabase.co/auth/v1/callback`). Paste the client ID and secret into Supabase and enable Google.
7. **Upload the changed files** to your GitHub repo (index.html, core.js, expenses.js, hub.js, style.css, sw.js, manifest.webmanifest, ACCOUNTS.md, supabase folder) and delete the old app.js.
8. **Keep it awake.** Free projects pause after about a week idle. In your repo: Settings → Secrets and variables → Actions → add `SUPABASE_URL` and `SUPABASE_ANON_KEY`. Then Add file → Create new file, type `.github/workflows/keepalive.yml` as the name, paste the file's contents, commit, and run it once from the Actions tab. GitHub stops scheduled jobs on repos with 60 days of no activity, so open the Actions tab now and then.

Backups: the free plan has no automatic database backups. Keep using Settings → JSON backup.
