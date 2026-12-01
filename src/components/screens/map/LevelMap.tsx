import { useEffect, useMemo, useRef, useState } from 'react'
import { getSortingAlgorithm } from '../../../algorithms/registry'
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

const NODE = 64
const STEP_X = 150
const PAD_X = 100
const BASE_Y = 200
const WAVE = 70
const HEIGHT = 380

const WORLD_NAMES: Record<string, string> = {
  bubble: 'Bubble Sort',
  insertion: 'Insertion Sort',
  selection: 'Selection Sort',
  merge: 'Merge Sort',
  quick: 'Quick Sort',
  heap: 'Heap Sort',
  predict: 'Predict',
  beat: 'Beat the algorithm',
  race: 'Race',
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

function nodePos(i: number): { x: number; y: number } {
  return { x: PAD_X + i * STEP_X, y: BASE_Y + WAVE * Math.sin(i * 1.1) }
}

function segment(i: number): string {
  const a = nodePos(i)
  const b = nodePos(i + 1)
  const mid = (b.x - a.x) / 2
  return `M ${a.x} ${a.y} C ${a.x + mid} ${a.y}, ${b.x - mid} ${b.y}, ${b.x} ${b.y}`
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
  const scrollRef = useRef<HTMLDivElement>(null)

  const earned = new Set(earnedBadgeIds(progress, levels))

  // The level to play next: the first open level without stars.
  const currentIndex = useMemo(() => {
    const i = levels.findIndex(
      (l) =>
        isUnlocked(levels, progress, l.id) && getStars(progress, l.id) === 0,
    )
    return i === -1 ? Math.max(levels.length - 1, 0) : i
  }, [levels, progress])
  const currentX = nodePos(currentIndex).x

  // Start the map centred on the current level.
  useEffect(() => {
    const el = scrollRef.current
    if (!el || typeof el.scrollTo !== 'function') return
    el.scrollTo({ left: Math.max(0, currentX - el.clientWidth / 2) })
  }, [currentX])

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
    const out: { key: string; start: number }[] = []
    levels.forEach((l, i) => {
      if (out[out.length - 1]?.key !== worldKey(l)) {
        out.push({ key: worldKey(l), start: i })
      }
    })
    return out
  }, [levels])

  const width = PAD_X * 2 + Math.max(levels.length - 1, 0) * STEP_X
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

      <div
        ref={scrollRef}
        className="overflow-x-auto rounded-2xl border border-slate-700 bg-gradient-to-b from-slate-800 to-slate-900"
      >
        <div className="relative" style={{ width, height: HEIGHT }}>
          <svg
            aria-hidden="true"
            width={width}
            height={HEIGHT}
            className="absolute inset-0"
          >
            {levels.slice(0, -1).map((level, i) => {
              const done = getStars(progress, level.id) >= 1
              return (
                <path
                  key={level.id}
                  d={segment(i)}
                  fill="none"
                  stroke={done ? '#ffffff' : '#64748b'}
                  strokeWidth={done ? 4 : 3}
                  strokeLinecap="round"
                  strokeDasharray={done ? undefined : '2 10'}
                />
              )
            })}
          </svg>

          {worlds.map((world) => (
            <div
              key={world.key}
              aria-hidden="true"
              className="absolute top-3 rounded-full border border-slate-600 bg-slate-900/70 px-3 py-1 text-xs text-slate-300"
              style={{ left: nodePos(world.start).x - NODE / 2 }}
            >
              {WORLD_NAMES[world.key] ?? world.key}
            </div>
          ))}

          <ol aria-label="Levels" className="absolute inset-0">
            {levels.map((level, i) => {
              const unlocked = isUnlocked(levels, progress, level.id)
              const stars = getStars(progress, level.id)
              const { x, y } = nodePos(i)
              const isCurrent = i === currentIndex && unlocked
              let tone = 'border-slate-600 bg-slate-800 text-slate-500'
              if (stars > 0) tone = 'border-white bg-white text-slate-900'
              else if (unlocked) tone = 'border-white bg-slate-700 text-white'
              return (
                <li
                  key={level.id}
                  className="absolute flex -translate-x-1/2 flex-col items-center gap-1"
                  style={{ left: x, top: y - NODE / 2 }}
                >
                  <button
                    type="button"
                    disabled={!unlocked}
                    aria-label={`Level ${i + 1}: ${level.title}, ${
                      unlocked ? `${stars} of 3 stars` : 'locked'
                    }`}
                    onClick={() => {
                      setTrophiesOpen(false)
                      setSelectedId(level.id)
                    }}
                    style={{ width: NODE, height: NODE }}
                    className={`flex items-center justify-center rounded-full border-4 text-lg font-bold focus:outline-2 focus:outline-offset-2 focus:outline-sky-400 disabled:cursor-not-allowed ${tone} ${
                      level.id === selectedId
                        ? 'ring-4 ring-sky-400'
                        : isCurrent
                          ? 'ring-4 ring-sky-400/40 motion-safe:animate-pulse'
                          : ''
                    }`}
                  >
                    <span aria-hidden="true">{unlocked ? i + 1 : '🔒'}</span>
                  </button>
                  <span
                    aria-hidden="true"
                    className="w-28 truncate text-center text-xs text-slate-300"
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
        </div>
      </div>

      {levels[currentIndex] && (
        <section
          aria-label="Up next"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-800 p-4"
        >
          <div>
            <p className="text-xs text-slate-400">
              {`Up next: level ${currentIndex + 1}`}
            </p>
            <h3 className="text-lg font-semibold">
              {levels[currentIndex]?.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = levels[currentIndex]
              if (next) onSelect(next.id)
            }}
            className="rounded-xl border-2 border-violet-400 bg-violet-600 px-6 py-2 font-bold text-white hover:bg-violet-500 focus:outline-2 focus:outline-offset-2 focus:outline-sky-400"
          >
            Continue
          </button>
        </section>
      )}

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
              {getSortingAlgorithm(selected.algorithmId)?.name ??
                selected.algorithmId}
              {selected.rivalId &&
                ` vs ${getSortingAlgorithm(selected.rivalId)?.name ?? selected.rivalId}`}
            </li>
            <li>
              {selected.order === 'asc' ? 'Ascending' : 'Descending'},{' '}
              {selected.input.length} boxes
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
