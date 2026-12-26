# Red Note Downloader

Chrome, Edge and Firefox extension (Manifest V3) that downloads videos from RedNote (xiaohongshu.com and rednote.com). Built with React, Vite and Tailwind.

## Run it in Chrome or Edge

1. `npm install`
2. `npm run dev` (rebuilds `dist` and `dist-firefox` on every save)
3. Open `chrome://extensions` (or `edge://extensions`) and turn on **Developer mode**
4. Click **Load unpacked** and select the `dist` folder
5. Open or refresh a RedNote page and play a video, then click **Download video**

Reopen the popup to see popup changes. After changing `content.js`, `background.js` or `manifest.json`, click the reload icon on the extension's card and refresh the RedNote page.

## Run it in Firefox

Needs Firefox 140 or newer.

1. `npm install`, then `npm run build`
2. Open `about:debugging#/runtime/this-firefox`
3. Click **Load Temporary Add-on...** and select `dist-firefox/manifest.json`
4. Open or refresh a RedNote page and play a video, then click **Download video**

If the button doesn't appear, open `about:addons`, select Red Note Downloader, and allow the RedNote sites under **Permissions**. Firefox removes temporary add-ons when it closes, so repeat steps 2 and 3 after a restart.

## Files

- `public/manifest.json`: name, version, permissions, supported sites
- `src/content.js`: detects videos and shows the button on the page
- `src/background.js`: starts the downloads
- `popup.html`, `src/App.jsx`: the popup, listing every video found on the page
