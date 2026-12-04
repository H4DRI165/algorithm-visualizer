import { useCallback, useEffect, useState, type ReactNode } from 'react'
import {
  bubbleSortAlgorithm,
  type SortingAlgorithm,
} from '../../../algorithms/registry'
import type { SearchingAlgorithm } from '../../../algorithms/searchRegistry'
import type { SearchStep } from '../../../algorithms/searching/types'
import type { Order, SortStep } from '../../../algorithms/types'
import type { CodeListing } from '../../../code/listing'
import {
  DEFAULT_LIVES,
  DEFAULT_STAR_RULES,
  type StarRules,
  type Stars,
} from '../../../game/core/scoring'
import type { GameState } from '../../../game/core/types'
import type { SearchMove } from '../../../game/modes/searchPlay'
import type { BoxState } from '../../board/boxState'
import type { Prompt, PromptOption } from '../../../game/views/prompt'
import type {
  SearchPrompt,
  SearchPromptOption,
} from '../../../game/views/searchPrompt'
import { stackFor } from '../../../game/views/stackView'
import type { Tutor } from '../../../game/views/tutor'
import type { Zone } from '../../../game/views/zones'
import { isTypingTarget } from '../../../hooks/common/keyboard'
import { useListing } from '../../../hooks/common/useListing'
import { useFlashAnchor } from '../../../hooks/game/useFlashAnchor'
import { useGame } from '../../../hooks/game/useGame'
import { useGameSounds } from '../../../hooks/game/useGameSounds'
import { useSearchGame } from '../../../hooks/game/useSearchGame'
import { Board } from '../../board/Board'
import { HeapTree } from '../../board/HeapTree'
import { CodeView } from '../../code/CodeView'
import { EndPanel } from '../../game/EndPanel'
import { Feedback } from '../../game/Feedback'
import { Hud } from '../../game/Hud'
import { PlayControls } from '../../game/PlayControls'
import { PromptCard } from '../../game/PromptCard'
import { SplitLayout } from '../../layout/SplitLayout'
import { AboutPanel } from '../../learn/AboutPanel'
import { WatchScreen } from '../watch/WatchScreen'

export interface GameResult {
  stars: Stars
  score: number
}

interface PlayScreenProps {
  title: string
  input: readonly number[]
  order?: Order
  target?: number
  lives?: number
  algorithm?: SortingAlgorithm | SearchingAlgorithm
  starRules?: StarRules
  onComplete?: (result: GameResult) => void
  endActions?: ReactNode
}

interface PlayViewProps<TOption extends PromptOption | SearchPromptOption> {
  title: string
  input: readonly number[]
  target?: number
  algorithm: SortingAlgorithm | SearchingAlgorithm
  listing: CodeListing
  steps: readonly SortStep[] | readonly SearchStep[]
  state: GameState
  maxLives: number
  values: number[]
  states: BoxState[]
  anchor?: string
  flashAnchor?: string
  vars?: Record<string, number>
  ptr?: Record<string, number>
  zones?: (Zone | undefined)[]
  tutor?: Tutor
  prompt:
    | (Omit<Prompt, 'options'> & { options: TOption[] })
    | (Omit<SearchPrompt, 'options'> & { options: TOption[] })
    | null
  hint: string
  stars: Stars
  showHeapTree?: boolean
  onPlay: (move: TOption['move']) => void
  onSpendHint: () => void
  onRestart: () => void
  onComplete?: (result: GameResult) => void
  endActions?: ReactNode
}

function PlayView<TOption extends PromptOption | SearchPromptOption>({
  title,
  input,
  target,
  algorithm,
  listing,
  steps,
  state,
  maxLives,
  values,
  states,
  anchor,
  flashAnchor,
  vars,
  ptr,
  zones,
  tutor,
  prompt,
  hint,
  stars,
  showHeapTree = false,
  onPlay,
  onSpendHint,
  onRestart,
  onComplete,
  endActions,
}: PlayViewProps<TOption>) {
  useGameSounds(state.lastResult, state.status)
  const playing = state.status === 'playing'
  const options = prompt?.options

  const { status, score, cursor } = state
  useEffect(() => {
    if (status === 'won') onComplete?.({ stars, score })
  }, [status, stars, score, onComplete])

  const [watchFrom, setWatchFrom] = useState<number | null>(null)
  const watching = watchFrom !== null

  const openHint = useCallback(() => {
    onSpendHint()
    setWatchFrom(cursor + 1)
  }, [onSpendHint, cursor])

  useEffect(() => {
    if (watching) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (isTypingTarget(e.target)) return
      const key = e.key.toLowerCase()
      const option = options?.find((o) => o.shortcut.toLowerCase() === key)
      if (option) onPlay(option.move)
      else if (key === 'h' && playing) openHint()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [watching, playing, options, onPlay, openHint])

  if (watchFrom !== null) {
    return (
      <WatchScreen
        title={`Watch: ${title}`}
        input={input}
        steps={steps}
        listing={listing}
        algorithm={algorithm}
        target={target}
        startAt={watchFrom}
        onClose={() => setWatchFrom(null)}
        closeLabel="Back to game"
      />
    )
  }

  return (
    <section
      aria-label={title}
      className="flex w-full max-w-7xl flex-col gap-6"
    >
      <h2 className="text-xl font-semibold">{title}</h2>

      <Hud
        lives={state.lives}
        maxLives={maxLives}
        score={state.score}
        streak={state.streak}
        mistakes={state.mistakes}
        onHint={playing ? openHint : undefined}
      />

      <SplitLayout
        board={
          <>
            <Board
              values={values}
              states={states}
              pointers={ptr}
              zones={zones}
              target={target}
            />
            {showHeapTree && (
              <HeapTree values={values} states={states} pointers={ptr} />
            )}

            <Feedback result={state.lastResult} fallback="" />

            {playing ? (
              prompt && (
                <PromptCard
                  eyebrow={prompt.title}
                  question={prompt.question}
                  note={`Rule: ${hint}`}
                >
                  <PlayControls options={prompt.options} onChoose={onPlay} />
                </PromptCard>
              )
            ) : (
              <EndPanel
                title={
                  state.status === 'won' ? 'Level complete!' : 'Out of lives'
                }
                stars={stars}
              >
                {endActions}
                <button
                  type="button"
                  onClick={onRestart}
                  className="rounded-lg border-2 border-sky-400 bg-sky-500/20 px-6 py-2 font-semibold hover:bg-sky-500/30 focus:outline-2 focus:outline-offset-2 focus:outline-sky-400"
                >
                  Play again
                </button>
                <button
                  type="button"
                  onClick={() => setWatchFrom(0)}
                  className="rounded-lg border-2 border-slate-500 px-6 py-2 font-semibold hover:bg-slate-700 focus:outline-2 focus:outline-offset-2 focus:outline-sky-400"
                >
                  Watch replay
                </button>
              </EndPanel>
            )}
          </>
        }
        code={
          <CodeView
            listing={listing}
            anchor={anchor}
            flashAnchor={flashAnchor}
            vars={vars}
            stack={stackFor(steps, playing ? steps[state.cursor] : undefined)}
            tutor={tutor}
            collapseOnSmall
          />
        }
      />
      <AboutPanel algorithm={algorithm} />
    </section>
  )
}

function SortPlayScreen({
  title,
  input,
  order = 'asc',
  lives = DEFAULT_LIVES,
  algorithm,
  starRules = DEFAULT_STAR_RULES,
  onComplete,
  endActions,
}: Omit<PlayScreenProps, 'algorithm' | 'target'> & {
  algorithm: SortingAlgorithm
}) {
  const game = useGame(algorithm, input, order, lives, starRules)
  const flashAnchor = useFlashAnchor(game.steps, game.state.cursor)
  const listing = useListing(algorithm, order)

  return (
    <PlayView<PromptOption>
      title={title}
      input={input}
      algorithm={algorithm}
      listing={listing}
      steps={game.steps}
      state={game.state}
      maxLives={game.maxLives}
      values={game.values}
      states={game.states}
      anchor={game.anchor}
      flashAnchor={flashAnchor}
      vars={game.vars}
      ptr={game.ptr}
      zones={game.zones}
      tutor={game.tutor}
      prompt={game.prompt}
      hint={game.hint}
      stars={game.stars}
      showHeapTree={algorithm.compareStyle === 'heap'}
      onPlay={game.play}
      onSpendHint={game.spendHint}
      onRestart={game.restart}
      onComplete={onComplete}
      endActions={endActions}
    />
  )
}

function SearchPlayScreen({
  title,
  input,
  target,
  lives = DEFAULT_LIVES,
  algorithm,
  starRules = DEFAULT_STAR_RULES,
  onComplete,
  endActions,
}: Omit<PlayScreenProps, 'algorithm' | 'order'> & {
  algorithm: SearchingAlgorithm
  target: number
}) {
  const game = useSearchGame(algorithm, input, target, lives, starRules)
  const listing = useListing(algorithm)

  return (
    <PlayView<SearchPromptOption>
      title={title}
      input={input}
      target={target}
      algorithm={algorithm}
      listing={listing}
      steps={game.steps}
      state={game.state}
      maxLives={game.maxLives}
      values={game.values}
      states={game.states}
      anchor={game.anchor}
      vars={game.vars}
      ptr={game.ptr}
      tutor={game.tutor}
      prompt={game.prompt}
      hint={game.hint}
      stars={game.stars}
      onPlay={(move: SearchMove) => game.play(move)}
      onSpendHint={game.spendHint}
      onRestart={game.restart}
      onComplete={onComplete}
      endActions={endActions}
    />
  )
}

export function PlayScreen({
  algorithm = bubbleSortAlgorithm,
  target,
  ...rest
}: PlayScreenProps) {
  if (algorithm.category === 'searching') {
    return (
      <SearchPlayScreen
        {...rest}
        algorithm={algorithm}
        target={target ?? rest.input[0] ?? 0}
      />
    )
  }
  return <SortPlayScreen {...rest} algorithm={algorithm} />
}
