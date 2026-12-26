// Background script (service worker in Chrome, event page in Firefox): starts downloads for the page button and the popup.
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type !== 'download') return

  startDownload(message)
    .then(() => sendResponse({ ok: true }))
    .catch((error) => {
      console.error('Download failed:', error)
      sendResponse({ ok: false })
    })

  return true // keeps the channel open for the async response
})

async function startDownload({ url, caption }) {
  const name = cleanCaption(caption)
  if (name) {
    try {
      return await downloadAs(url, `${name}.mp4`)
    } catch (error) {
      console.warn('Caption not usable as a file name, using the video id:', error)
    }
  }
  return downloadAs(url, idFileName(url))
}

// Chrome can ignore the filename option of download() when another extension also listens for
// file names, so the name is suggested again in onDeterminingFilename.
const pendingNames = new Map() // url -> file name
let cleanupTimer

function downloadAs(url, filename) {
  // Firefox has no onDeterminingFilename and always honors the filename option
  if (!chrome.downloads.onDeterminingFilename) return chrome.downloads.download({ url, filename })

  pendingNames.set(url, filename)
  if (!chrome.downloads.onDeterminingFilename.hasListener(suggestName)) {
    chrome.downloads.onDeterminingFilename.addListener(suggestName)
  }

  // Listen only around our own downloads, so other extensions' file names are left alone
  clearTimeout(cleanupTimer)
  cleanupTimer = setTimeout(() => {
    chrome.downloads.onDeterminingFilename.removeListener(suggestName)
    pendingNames.clear()
  }, 20000)

  return chrome.downloads.download({ url, filename })
}

function suggestName(item, suggest) {
  if (item.byExtensionId !== chrome.runtime.id) return
  const filename = pendingNames.get(item.url)
  if (filename) suggest({ filename })
}

// Removes what file names can't contain and keeps the length reasonable.
function cleanCaption(caption = '') {
  const text = caption
    .replace(/\s+/g, ' ')
    .replace(/[\\/:*?"<>|~]/g, ' ')
    .replace(/\p{C}/gu, '')
    .replace(/ +/g, ' ')
  return [...text].slice(0, 80).join('').replace(/^[. ]+|[. ]+$/g, '')
}

function idFileName(url) {
  const id = new URL(url).pathname
    .split('/')
    .pop()
    .replace(/\.mp4$/i, '')
    .replace(/[^\w-]/g, '_')
  return `rednote_${id || Date.now()}.mp4`
}
