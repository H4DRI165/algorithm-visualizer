import { useEffect, useSyncExternalStore } from 'react'
import {
  isMusicEnabled,
  setMusicEnabled,
  subscribeMusic,
  syncMusic,
} from '../../audio/music'

export function MusicToggle() {
  const enabled = useSyncExternalStore(subscribeMusic, isMusicEnabled)

  // A saved "on" starts the loop when the app opens.
  useEffect(() => {
    syncMusic()
  }, [])

  return (
    <button
      type="button"
      aria-label="Music"
      aria-pressed={enabled}
      onClick={() => setMusicEnabled(!enabled)}
      className="rounded-md border border-slate-600 px-4 py-1 text-sm hover:bg-slate-700 focus:outline-2 focus:outline-sky-400 aria-pressed:border-sky-400 aria-pressed:bg-sky-500/20"
    >
      {`Music: ${enabled ? 'on' : 'off'}`}
    </button>
  )
}
