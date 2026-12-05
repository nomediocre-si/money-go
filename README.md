# Where Did My Money Go? — first version

A small, installable-style expense tracker PWA. It is deliberately simple:
- Add an expense with amount, note, category and date
- Monthly total, transaction count, daily average and biggest expense
- Category breakdown and recent expense list
- Delete an expense
- Saves data in this browser on this device using localStorage
- Offline caching after first visit when hosted over HTTPS

## Try it locally
Open `index.html` in a modern browser. The expense tracker works locally, but browser install/offline PWA features require serving it over HTTPS (or localhost).

## Put it online for free
1. Create a GitHub account if you don't have one.
2. Create a new public repository, for example `money-go`.
3. Upload all files in this folder to the repository's root.
4. Open repository **Settings → Pages**.
5. Under Build and deployment, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish the site. It will give you a URL.

## Install on Android
1. Open the published HTTPS URL in Chrome.
2. Open Chrome's menu (⋮).
3. Choose **Install app** or **Add to Home screen**.
4. Confirm. It should appear with its own icon and open in a standalone window.

## Important
- This first version stores data only in the browser on the device. Clearing browser/site data can erase expenses.
- It does not sync between devices and has no account or cloud backup.
- Don't enter sensitive financial or banking credentials.
- Before relying on it for important records, export/backup functionality should be added.
