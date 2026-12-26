# RNdownloader

Chrome extension (Manifest V3) that downloads videos from RedNote (xiaohongshu.com and rednote.com). Built with React, Vite and Tailwind.

## Run it

1. `npm install`
2. `npm run dev` (rebuilds `dist` on every save)
3. Open `chrome://extensions` and turn on **Developer mode**
4. Click **Load unpacked** and select the `dist` folder
5. Open or refresh a RedNote page and play a video, then click **Download video**

Reopen the popup to see popup changes. After changing `content.js`, `background.js` or `manifest.json`, click the reload icon on the extension's card and refresh the RedNote page.

## Files

- `public/manifest.json`: name, version, permissions, supported sites
- `src/content.js`: detects videos and shows the button on the page
- `src/background.js`: starts the downloads
- `popup.html`, `src/App.jsx`: the popup, listing every video found on the page
