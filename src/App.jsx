import { useEffect, useState } from 'react'

async function getVideos() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  const { videos, current, caption } = await chrome.tabs.sendMessage(tab.id, { type: 'getVideos' })
  // The video being watched goes first
  return { caption, videos: [...new Set([current, ...videos])].filter(Boolean) }
}

export default function App() {
  const [status, setStatus] = useState('loading') // loading | ready | unavailable
  const [videos, setVideos] = useState([])
  const [caption, setCaption] = useState('')

  useEffect(() => {
    getVideos()
      .then((found) => {
        setVideos(found.videos)
        setCaption(found.caption)
        setStatus('ready')
      })
      .catch(() => setStatus('unavailable')) // no content script in this tab
  }, [])

  return (
    <main className="w-80 p-4">
      <h1 className="text-lg font-semibold">Red Note Downloader</h1>
      {status === 'unavailable' && (
        <p className="mt-1 text-sm text-gray-600">Open a RedNote page. If you are already on one, refresh it.</p>
      )}
      {status === 'ready' && videos.length === 0 && (
        <p className="mt-1 text-sm text-gray-600">No video is open. Open a video, then click this icon again.</p>
      )}
      {videos.length > 0 && (
        <ul className="mt-3 max-h-80 space-y-2 overflow-y-auto">
          {videos.map((url, index) => (
            // The caption belongs to the open post, so only the current video gets it
            <VideoRow
              key={url}
              url={url}
              caption={index === 0 ? caption : ''}
              label={index === 0 ? caption || 'Current video' : `Video ${index + 1}`}
            />
          ))}
        </ul>
      )}
    </main>
  )
}

function VideoRow({ url, caption, label }) {
  const [text, setText] = useState('Download')

  async function download() {
    const result = await chrome.runtime.sendMessage({ type: 'download', url, caption })
    setText(result?.ok ? 'Started' : 'Failed, retry')
  }

  return (
    <li className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-2">
      <span className="min-w-0 truncate text-sm" title={label}>{label}</span>
      <button
        type="button"
        onClick={download}
        className="shrink-0 cursor-pointer rounded-md bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700"
      >
        {text}
      </button>
    </li>
  )
}
