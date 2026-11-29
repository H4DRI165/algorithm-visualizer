import { useEffect, useMemo, useState } from 'react'
import { BADGES, earnedBadgeIds } from '../../levels/badges'
import type { LevelDef } from '../../levels/types'
import type { Progress } from '../../schemas/progress'

const TOAST_MS = 4000

export function useBadgeToast(
  progress: Progress,
  levels: readonly LevelDef[],
): string | null {
  const earned = useMemo(
    () => earnedBadgeIds(progress, levels),
    [progress, levels],
  )
  const key = earned.join(',')

  const [seen, setSeen] = useState(earned)
  const [toast, setToast] = useState<string | null>(null)

  // Adjust state while rendering when the earned list changes (no effect needed).
  if (key !== seen.join(',')) {
    setSeen(earned)
    const fresh = BADGES.filter(
      (b) => earned.includes(b.id) && !seen.includes(b.id),
    )
    setToast(
      fresh.length > 0
        ? `Badge unlocked: ${fresh.map((b) => b.name).join(', ')}`
        : null,
    )
  }

  useEffect(() => {
    if (toast === null) return
    const id = setTimeout(() => setToast(null), TOAST_MS)
    return () => clearTimeout(id)
  }, [toast])

  return toast
}
