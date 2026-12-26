// Runs on RedNote pages: detects videos and shows a download button while one is open.
// Loaded as a classic script, so it must not import anything.

const videos = [] // detected .mp4 URLs, newest first
const { host, button } = createButton()

const observer = new PerformanceObserver((list) => {
  for (const { name: url } of list.getEntries()) {
    if (/\.mp4(?:[?#]|$)/i.test(url)) addVideo(url)
  }
})
observer.observe({ type: 'resource', buffered: true })

function addVideo(url) {
  // A reopened video moves back to the front
  if (videos.includes(url)) videos.splice(videos.indexOf(url), 1)
  videos.unshift(url)
}

// The page is a single-page app, so check regularly whether a video was opened or closed.
setInterval(() => {
  host.style.display = currentVideo() ? 'block' : 'none'
}, 300)

// The open video, or undefined when none is open.
// RedNote may preload other videos, so prefer the one playing over the last one detected.
function currentVideo() {
  const players = [...document.querySelectorAll('video')].filter((v) => v.getClientRects().length > 0)
  if (players.length === 0) return undefined
  const player = players.find((v) => !v.paused) ?? players[0]
  const src = player.currentSrc
  return /^https?:/.test(src) ? src : videos[0]
}

// Caption of the open post: its title, else its description, else the browser tab title.
function currentCaption() {
  for (const selector of ['#detail-title', '#detail-desc']) {
    const text = document.querySelector(selector)?.textContent.trim()
    if (text) return text
  }
  // Tab titles look like "<caption> - <site name>"; \u5c0f\u7ea2\u4e66 is "Xiaohongshu" in Chinese
  return document.title.match(/^(.+) - (?:\u5c0f\u7ea2\u4e66|rednote)$/i)?.[1] ?? ''
}

function createButton() {
  const host = document.createElement('div')
  host.style.cssText = 'display:none;position:fixed;top:15px;right:15px;z-index:2147483647'

  const button = document.createElement('button')
  button.textContent = 'Download video'
  button.style.cssText =
    'background:#16a34a;color:white;padding:12px 16px;border:0;border-radius:8px;' +
    'font:600 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.25)'
  button.addEventListener('click', download)

  // Shadow DOM keeps the site's CSS away from the button
  host.attachShadow({ mode: 'closed' }).append(button)
  document.body.append(host)
  return { host, button }
}

async function download() {
  const url = currentVideo()
  if (!url) return
  button.disabled = true
  try {
    const result = await chrome.runtime.sendMessage({ type: 'download', url, caption: currentCaption() })
    button.textContent = result?.ok ? 'Download started' : 'Download failed'
  } catch {
    // Happens when the extension was reloaded while this page stayed open
    button.textContent = 'Refresh the page and retry'
  }
  setTimeout(() => {
    button.textContent = 'Download video'
    button.disabled = false
  }, 2000)
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type !== 'getVideos') return
  const current = currentVideo()
  sendResponse({ videos: current ? videos : [], current, caption: currentCaption() })
})
