import { useEffect, useMemo, useState } from 'react'
import { getAlgorithm } from '../../../algorithms/registry'
import type { GameMode } from '../../../game/core/types'
import { BADGES, earnedBadgeIds } from '../../../levels/badges'
import { getStars, isUnlocked, totalStars } from '../../../levels/progress'
import type { LevelDef } from '../../../levels/types'
import type { Progress } from '../../../schemas/progress'

interface LevelMapProps {
  levels: readonly LevelDef[]
  progress: Progress
  onSelect: (levelId: string) => void
  onPractice: () => void
  onArcade: () => void
  onResetProgress: () => void
  onAbout?: () => void
}

const WORLD_INFO: Record<string, { name: string; blurb: string }> = {
  bubble: {
    name: 'Bubble Sort',
    blurb: 'Swap neighbours that are out of order.',
  },
  insertion: {
    name: 'Insertion Sort',
    blurb: 'Slide each box into the sorted part.',
  },
  selection: {
    name: 'Selection Sort',
    blurb: 'Find the smallest box and put it first.',
  },
  merge: {
    name: 'Merge Sort',
    blurb: 'Split in halves, then merge them back.',
  },
  quick: { name: 'Quick Sort', blurb: 'Split the boxes around a pivot.' },
  heap: { name: 'Heap Sort', blurb: 'Build a heap, then take the top box.' },
  predict: { name: 'Predict', blurb: 'Choose what the algorithm does next.' },
  beat: {
    name: 'Beat the algorithm',
    blurb: 'Use fewer swaps than the algorithm.',
  },
  race: {
    name: 'Race',
    blurb: 'Guess which algorithm needs fewer operations.',
  },
  linear: {
    name: 'Linear Search',
    blurb: 'Check each box one by one until you find the target.',
  },
  binary: {
    name: 'Binary Search',
    blurb: 'Cut a sorted row in half on every look.',
  },
  search: {
    name: 'Search Challenges',
    blurb: 'Predict and race the searching algorithms.',
  },
}

const MODE_TEXT: Record<GameMode, string> = {
  'be-the-algorithm': 'Answer each step the way the algorithm would.',
  predict: 'Choose what the algorithm does next.',
  'beat-the-algorithm': 'Sort the boxes with fewer swaps than the algorithm.',
  race: 'Guess which algorithm needs fewer operations, then watch the race.',
}

const smallButton =
  'rounded-md border border-slate-600 px-4 py-1 text-sm hover:bg-slate-700 focus:outline-2 focus:outline-sky-400'

function worldKey(level: LevelDef): string {
  return level.id.split('-')[0] ?? level.id
}

function limit(n: number, noun: string): string {
  if (n === 0) return `no ${noun}s`
  return `up to ${n} ${noun}${n === 1 ? '' : 's'}`
}

function goalText(level: LevelDef): string {
  if (level.mode === 'race') return 'Guess right for 3 stars.'
  const noun = level.mode === 'beat-the-algorithm' ? 'extra swap' : 'mistake'
  return `3 stars: ${limit(level.stars.three, noun)}. 2 stars: ${limit(level.stars.two, noun)}.`
}

interface World {
  key: string
  entries: { level: LevelDef; number: number }[]
}

export function LevelMap({
  levels,
  progress,
  onSelect,
  onPractice,
  onArcade,
  onResetProgress,
  onAbout,
}: LevelMapProps) {
  const [confirming, setConfirming] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [trophiesOpen, setTrophiesOpen] = useState(false)

  const earned = new Set(earnedBadgeIds(progress, levels))

  // The level to play next: the first open level without stars.
  const currentIndex = useMemo(() => {
    const i = levels.findIndex(
      (l) =>
        isUnlocked(levels, progress, l.id) && getStars(progress, l.id) === 0,
    )
    return i === -1 ? Math.max(levels.length - 1, 0) : i
  }, [levels, progress])
  const currentLevel = levels[currentIndex]
  const currentWorld = currentLevel ? worldKey(currentLevel) : undefined

  const closeSheets = () => {
    setSelectedId(null)
    setTrophiesOpen(false)
  }
  const sheetOpen = selectedId !== null || trophiesOpen

  useEffect(() => {
    if (!sheetOpen) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setSelectedId(null)
        setTrophiesOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [sheetOpen])

  const worlds = useMemo(() => {
    const out: World[] = []
    levels.forEach((level, i) => {
      const key = worldKey(level)
      const entry = { level, number: i + 1 }
      const last = out[out.length - 1]
      if (last?.key === key) last.entries.push(entry)
      else out.push({ key, entries: [entry] })
    })
    return out
  }, [levels])

  const selected = levels.find((l) => l.id === selectedId)
  const selectedNumber = selected ? levels.indexOf(selected) + 1 : 0

  return (
    <section
      aria-label="Level map"
      className="flex w-full max-w-7xl flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Choose a level</h2>
        <p className="text-sm text-slate-300">
          Stars: <strong>{totalStars(progress, levels)}</strong> of{' '}
          {levels.length * 3}
        </p>
      </div>

      {currentLevel && (
        <section
          aria-label="Up next"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-800 p-4"
        >
          <div>
            <p className="text-xs text-slate-400">
              {`Up next: level ${currentIndex + 1}`}
            </p>
            <h3 className="text-lg font-semibold">{currentLevel.title}</h3>
          </div>
          <button
            type="button"
            onClick={() => onSelect(currentLevel.id)}
            className="rounded-xl border-2 border-violet-400 bg-violet-600 px-6 py-2 font-bold text-white hover:bg-violet-500 focus:outline-2 focus:outline-offset-2 focus:outline-sky-400"
          >
            Continue
          </button>
        </section>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-label={`Trophy room, ${earned.size} of ${BADGES.length} earned`}
          onClick={() => {
            setSelectedId(null)
            setTrophiesOpen(true)
          }}
          className={smallButton}
        >
          <span aria-hidden="true">
            🏆 {earned.size}/{BADGES.length}
          </span>
        </button>
        <button type="button" className={smallButton} onClick={onPractice}>
          Free practice
        </button>
        <button type="button" className={smallButton} onClick={onArcade}>
          {`Arcade (best ${progress.bestArcadeScore})`}
        </button>
        {onAbout && (
          <button type="button" className={smallButton} onClick={onAbout}>
            About the sorts
          </button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {worlds.map((world) => {
          const info = WORLD_INFO[world.key]
          const name = info?.name ?? world.key
          const worldStars = world.entries.reduce(
            (sum, { level }) => sum + getStars(progress, level.id),
            0,
          )
          const first = world.entries[0]
          const open = first
            ? isUnlocked(levels, progress, first.level.id)
            : false
          const isCurrentWorld = world.key === currentWorld

          return (
            <section
              key={world.key}
              aria-label={name}
              className={`flex flex-col gap-4 rounded-2xl border p-4 ${
                isCurrentWorld
                  ? 'border-sky-400 bg-slate-800'
                  : 'border-slate-700 bg-slate-800/60'
              } ${open ? '' : 'opacity-70'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold">{name}</h3>
                  {info && (
                    <p className="text-xs text-slate-400">{info.blurb}</p>
                  )}
                </div>
                <span className="shrink-0 text-xs text-amber-300">
                  {`★ ${worldStars}/${world.entries.length * 3}`}
                </span>
              </div>

              <ol
                aria-label={`${name} levels`}
                className="flex flex-wrap gap-x-5 gap-y-4"
              >
                {world.entries.map(({ level, number }) => {
                  const unlocked = isUnlocked(levels, progress, level.id)
                  const stars = getStars(progress, level.id)
                  const isCurrent = number - 1 === currentIndex && unlocked
                  let tone = 'border-slate-600 bg-slate-800 text-slate-500'
                  if (stars > 0) tone = 'border-white bg-white text-slate-900'
                  else if (unlocked)
                    tone = 'border-white bg-slate-700 text-white'
                  return (
                    <li
                      key={level.id}
                      className="flex w-24 flex-col items-center gap-1"
                    >
                      <button
                        type="button"
                        disabled={!unlocked}
                        aria-label={`Level ${number}: ${level.title}, ${
                          unlocked ? `${stars} of 3 stars` : 'locked'
                        }`}
                        onClick={() => {
                          setTrophiesOpen(false)
                          setSelectedId(level.id)
                        }}
                        className={`flex h-14 w-14 items-center justify-center rounded-full border-4 text-lg font-bold focus:outline-2 focus:outline-offset-2 focus:outline-sky-400 disabled:cursor-not-allowed ${tone} ${
                          level.id === selectedId
                            ? 'ring-4 ring-sky-400'
                            : isCurrent
                              ? 'ring-4 ring-sky-400/40 motion-safe:animate-pulse'
                              : ''
                        }`}
                      >
                        <span aria-hidden="true">
                          {unlocked ? number : '🔒'}
                        </span>
                      </button>
                      <span
                        aria-hidden="true"
                        className="min-h-8 text-center text-xs leading-tight text-slate-300"
                      >
                        {level.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-4 text-xs text-amber-300"
                      >
                        {unlocked && stars > 0
                          ? `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`
                          : ''}
                      </span>
                    </li>
                  )
                })}
              </ol>
            </section>
          )
        })}
      </div>

      <p className="text-sm text-slate-400">
        Finish a level to unlock the next one. Fewer mistakes earn more stars.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        {confirming ? (
          <>
            <span className="text-sm text-slate-300">
              Erase all saved stars?
            </span>
            <button
              type="button"
              className={smallButton}
              onClick={() => {
                onResetProgress()
                setConfirming(false)
              }}
            >
              Yes, reset
            </button>
            <button
              type="button"
              className={smallButton}
              onClick={() => setConfirming(false)}
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            type="button"
            className={smallButton}
            onClick={() => setConfirming(true)}
          >
            Reset progress
          </button>
        )}
      </div>

      {sheetOpen && (
        <div
          aria-hidden="true"
          onClick={closeSheets}
          className="fixed inset-0 z-20 bg-black/50"
        />
      )}

      {selected && (
        <section
          aria-label="Level details"
          className="fixed inset-x-0 bottom-0 z-30 mx-auto flex w-full max-w-lg flex-col gap-3 rounded-t-2xl border border-slate-600 bg-slate-800 p-5 shadow-2xl sm:inset-y-0 sm:my-auto sm:h-fit sm:rounded-2xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-slate-400">Level {selectedNumber}</p>
              <h3 className="text-lg font-semibold">{selected.title}</h3>
            </div>
            <button type="button" className={smallButton} onClick={closeSheets}>
              Close
            </button>
          </div>

          <ul className="flex flex-col gap-1 text-sm text-slate-200">
            <li>
              {getAlgorithm(selected.algorithmId)?.name ?? selected.algorithmId}
              {selected.rivalId &&
                ` vs ${getAlgorithm(selected.rivalId)?.name ?? selected.rivalId}`}
            </li>
            <li>
              {selected.target !== undefined
                ? `Target ${selected.target}, ${selected.input.length} boxes`
                : `${selected.order === 'asc' ? 'Ascending' : 'Descending'}, ${selected.input.length} boxes`}
            </li>
            {(selected.mode === 'be-the-algorithm' ||
              selected.mode === 'predict') && <li>{selected.lives} lives</li>}
          </ul>

          <p className="text-sm text-slate-300">{MODE_TEXT[selected.mode]}</p>
          <p className="text-sm text-slate-300">{goalText(selected)}</p>
          <p className="text-sm text-amber-300">
            Best: {getStars(progress, selected.id)} of 3 stars
          </p>

          <button
            type="button"
            autoFocus
            onClick={() => onSelect(selected.id)}
            className="rounded-xl border-2 border-violet-400 bg-violet-600 px-6 py-3 text-lg font-bold text-white hover:bg-violet-500 focus:outline-2 focus:outline-offset-2 focus:outline-sky-400"
          >
            Play
          </button>
        </section>
      )}

      {trophiesOpen && (
        <section
          aria-label="Badges"
          className="fixed inset-x-0 bottom-0 z-30 mx-auto flex w-full max-w-lg flex-col gap-3 rounded-t-2xl border border-slate-600 bg-slate-800 p-5 shadow-2xl sm:inset-y-0 sm:my-auto sm:h-fit sm:rounded-2xl"
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold">Trophy room</h3>
            <button type="button" className={smallButton} onClick={closeSheets}>
              Close
            </button>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {BADGES.map((badge) => {
              const has = earned.has(badge.id)
              return (
                <li
                  key={badge.id}
                  className={`rounded-lg border px-3 py-2 text-sm ${
                    has
                      ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                      : 'border-slate-700 text-slate-400'
                  }`}
                >
                  <span className="font-semibold">
                    {`${has ? '★ ' : ''}${badge.name}`}
                  </span>
                  <span className="sr-only">
                    {has ? ' (earned)' : ` (locked: ${badge.description})`}
                  </span>
                  <span aria-hidden="true" className="block text-xs">
                    {badge.description}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </section>
  )
}
