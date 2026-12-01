import { useEffect, useState, type ReactNode } from 'react'
import {
  bubbleSortAlgorithm,
  getSortingAlgorithm,
  playAlgorithms,
  swapAlgorithms,
} from '../../../algorithms/registry'
import type { Order } from '../../../algorithms/types'
import { PRESETS, makePreset, type PresetId } from '../../../game/core/presets'
import { MAX_BOXES, MIN_BOXES } from '../../../schemas/boxes'
import { encodeShare, type ShareMode } from '../../../schemas/share'
import { PlayScreen } from '../play/PlayScreen'
import { BeatScreen } from '../beat/BeatScreen'
import { PredictScreen } from '../predict/PredictScreen'

interface Setup {
  algorithmId: string
  order: Order
  preset: PresetId
  size: number
}

interface Puzzle {
  setup: Setup
  input: number[]
  round: number
}

const SIZES = Array.from(
  { length: MAX_BOXES - MIN_BOXES + 1 },
  (_, i) => MIN_BOXES + i,
)

const SHARE_MODES: { id: ShareMode; label: string }[] = [
  { id: 'be-the-algorithm', label: 'Be the algorithm' },
  { id: 'predict', label: 'Predict' },
  { id: 'beat-the-algorithm', label: 'Beat the algorithm' },
]

const INITIAL_SETUP: Setup = {
  algorithmId: bubbleSortAlgorithm.id,
  order: 'asc',
  preset: 'random',
  size: 5,
}

function createPuzzle(setup: Setup, round: number): Puzzle {
  return {
    setup,
    input: makePreset(setup.preset, setup.size, setup.order),
    round,
  }
}

const buttonClass =
  'rounded-md border border-slate-600 px-4 py-1 text-sm hover:bg-slate-700 focus:outline-2 focus:outline-sky-400'

interface ChipProps {
  active: boolean
  onClick: () => void
  children: ReactNode
}

function Chip({ active, onClick, children }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full border px-4 py-1 text-sm focus:outline-2 focus:outline-sky-400 ${
        active
          ? 'border-violet-400 bg-violet-600 text-white'
          : 'border-slate-600 text-slate-200 hover:bg-slate-700'
      }`}
    >
      {children}
    </button>
  )
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-2">
      <span aria-hidden="true" className="text-sm text-slate-300">
        {label}
      </span>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  )
}

interface PracticeScreenProps {
  onBack: () => void
}

export function PracticeScreen({ onBack }: PracticeScreenProps) {
  const [puzzle, setPuzzle] = useState(() => createPuzzle(INITIAL_SETUP, 0))
  const [shareMode, setShareMode] = useState<ShareMode>('be-the-algorithm')
  const [sheetOpen, setSheetOpen] = useState(false)
  const [link, setLink] = useState<string | null>(null)
  // null = not tried yet, true = copied, false = copy it by hand
  const [copied, setCopied] = useState<boolean | null>(null)

  const { setup } = puzzle
  const algorithm =
    getSortingAlgorithm(setup.algorithmId) ?? bubbleSortAlgorithm
  const presetLabel =
    PRESETS.find((p) => p.id === setup.preset)?.label ?? setup.preset
  const summary = [
    algorithm.name,
    setup.order === 'asc' ? 'Ascending' : 'Descending',
    presetLabel,
    `${setup.size} boxes`,
  ].join(', ')
  const shareModes = swapAlgorithms.includes(algorithm)
    ? SHARE_MODES
    : SHARE_MODES.filter((m) => m.id !== 'beat-the-algorithm')

  useEffect(() => {
    if (!sheetOpen) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setSheetOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [sheetOpen])

  function update(patch: Partial<Setup>) {
    const next = getSortingAlgorithm(patch.algorithmId ?? setup.algorithmId)
    // Beat counts swaps, so it is not offered for every algorithm.
    if (
      next &&
      !swapAlgorithms.includes(next) &&
      shareMode === 'beat-the-algorithm'
    ) {
      setShareMode('be-the-algorithm')
    }
    setPuzzle(createPuzzle({ ...setup, ...patch }, puzzle.round + 1))
    setLink(null)
    setCopied(null)
  }

  async function shareChallenge() {
    const url = `${window.location.origin}${window.location.pathname}${encodeShare(
      {
        algo: setup.algorithmId,
        values: puzzle.input,
        order: setup.order,
        mode: shareMode,
      },
    )}`
    setLink(url)
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const gameProps = {
    title: `Practice: ${algorithm.name}`,
    algorithm,
    input: puzzle.input,
    order: setup.order,
    endActions: (
      <button
        type="button"
        onClick={() => setSheetOpen(true)}
        className="rounded-lg border-2 border-slate-500 px-6 py-2 font-semibold hover:bg-slate-700 focus:outline-2 focus:outline-offset-2 focus:outline-sky-400"
      >
        Share this puzzle
      </button>
    ),
  }

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex w-full max-w-7xl justify-start">
        <button type="button" onClick={onBack} className={buttonClass}>
          Back to map
        </button>
      </div>

      <section
        aria-label="Practice setup"
        className="flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2"
      >
        <p className="text-sm text-slate-200">{summary}</p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className={buttonClass}
          >
            Edit setup
          </button>
          <button
            type="button"
            onClick={() => update({})}
            className={buttonClass}
          >
            New puzzle
          </button>
        </div>
      </section>

      {shareMode === 'predict' ? (
        <PredictScreen key={`${puzzle.round}-predict`} {...gameProps} />
      ) : shareMode === 'beat-the-algorithm' ? (
        <BeatScreen key={`${puzzle.round}-beat`} {...gameProps} />
      ) : (
        <PlayScreen key={`${puzzle.round}-play`} {...gameProps} />
      )}

      {sheetOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setSheetOpen(false)}
            className="fixed inset-0 z-20 bg-black/50"
          />
          <section
            aria-label="Edit practice setup"
            className="fixed inset-x-0 bottom-0 z-30 mx-auto flex max-h-[85vh] w-full max-w-lg flex-col gap-5 overflow-y-auto rounded-t-2xl border border-slate-600 bg-slate-800 p-5 shadow-2xl sm:inset-y-0 sm:my-auto sm:h-fit sm:rounded-2xl"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold">Practice setup</h3>
              <button
                type="button"
                autoFocus
                onClick={() => setSheetOpen(false)}
                className={buttonClass}
              >
                Done
              </button>
            </div>

            <Group label="Algorithm">
              {playAlgorithms.map((a) => (
                <Chip
                  key={a.id}
                  active={a.id === setup.algorithmId}
                  onClick={() => update({ algorithmId: a.id })}
                >
                  {a.name}
                </Chip>
              ))}
            </Group>

            <Group label="Order">
              <Chip
                active={setup.order === 'asc'}
                onClick={() => update({ order: 'asc' })}
              >
                Ascending
              </Chip>
              <Chip
                active={setup.order === 'desc'}
                onClick={() => update({ order: 'desc' })}
              >
                Descending
              </Chip>
            </Group>

            <Group label="Starting shape">
              {PRESETS.map((p) => (
                <Chip
                  key={p.id}
                  active={p.id === setup.preset}
                  onClick={() => update({ preset: p.id })}
                >
                  {p.label}
                </Chip>
              ))}
            </Group>

            <Group label="Box count">
              {SIZES.map((n) => (
                <Chip
                  key={n}
                  active={n === setup.size}
                  onClick={() => update({ size: n })}
                >
                  {String(n)}
                </Chip>
              ))}
            </Group>

            <Group label="Mode">
              {shareModes.map((m) => (
                <Chip
                  key={m.id}
                  active={m.id === shareMode}
                  onClick={() => {
                    setShareMode(m.id)
                    setLink(null)
                    setCopied(null)
                  }}
                >
                  {m.label}
                </Chip>
              ))}
            </Group>

            <hr className="border-slate-700" />

            <button
              type="button"
              onClick={() => void shareChallenge()}
              className={buttonClass}
            >
              Copy challenge link
            </button>

            {link !== null && (
              <input
                type="text"
                readOnly
                aria-label="Challenge link"
                value={link}
                onFocus={(e) => e.currentTarget.select()}
                className="w-full rounded-md border border-slate-600 bg-slate-900 px-2 py-1 text-sm text-slate-100 focus:outline-2 focus:outline-sky-400"
              />
            )}
            {copied !== null && (
              <p role="status" className="text-sm text-slate-300">
                {copied
                  ? 'Link copied to the clipboard.'
                  : 'Copy the link from the box above.'}
              </p>
            )}
          </section>
        </>
      )}
    </div>
  )
}
