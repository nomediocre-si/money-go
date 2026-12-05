# Where Did My Money Go?

A calm, private expense tracker (NPR). Installable, works offline, no account, no server. All data lives in your browser's localStorage.

## Deploy free on GitHub Pages
1. Create a GitHub account, then **New repository** (e.g. `money-go`), set it to **Public**.
2. Click **Add file → Upload files**, drag in everything from this folder (index.html, style.css, app.js, sw.js, manifest.webmanifest, .nojekyll and the `icons` folder), then **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. Wait about a minute. Your app is live at `https://YOUR-USERNAME.github.io/money-go/` (HTTPS is automatic, which PWAs need).

To update later, upload the changed files again. If users do not see changes, bump `V` in `sw.js` (e.g. `wdmm-v2`).

## Install
**Android (Chrome):** open the link, tap the menu (⋮) → **Install app** / **Add to Home screen**. Or use Settings → Install in the app.
**iPhone (Safari only):** open the link in Safari, tap **Share** → **Add to Home Screen** → **Add**.

## Back up your data
Your data is stored per browser and per device. Use Settings → **JSON backup** regularly. Clearing browser data erases it.
