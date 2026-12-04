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
import type { PredictPrompt } from '../../../game/modes/predict'
import { stackFor } from '../../../game/views/stackView'
import type { Tutor } from '../../../game/views/tutor'
import { isTypingTarget } from '../../../hooks/common/keyboard'
import { useListing } from '../../../hooks/common/useListing'
import { useGameSounds } from '../../../hooks/game/useGameSounds'
import { usePredictGame } from '../../../hooks/game/usePredictGame'
import { useSearchPredictGame } from '../../../hooks/game/useSearchPredictGame'
import { Board } from '../../board/Board'
import type { BoxState } from '../../board/boxState'
import { CodeView } from '../../code/CodeView'
import { EndPanel } from '../../game/EndPanel'
import { Feedback } from '../../game/Feedback'
import { Hud } from '../../game/Hud'
import { PredictCards } from '../../game/PredictCards'
import { PromptCard } from '../../game/PromptCard'
import { SplitLayout } from '../../layout/SplitLayout'
import { AboutPanel } from '../../learn/AboutPanel'
import type { GameResult } from '../play/PlayScreen'
import { WatchScreen } from '../watch/WatchScreen'

interface PredictScreenProps {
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

const START_HINT =
  'Look at the board and the code, then pick what the algorithm does next.'

interface PredictViewProps {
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
  vars?: Record<string, number>
  tutor?: Tutor
  prompt: PredictPrompt | null
  stars: Stars
  onPlay: (optionId: string) => void
  onSpendHint: () => void
  onRestart: () => void
  onComplete?: (result: GameResult) => void
  endActions?: ReactNode
}

function PredictView({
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
  vars,
  tutor,
  prompt,
  stars,
  onPlay,
  onSpendHint,
  onRestart,
  onComplete,
  endActions,
}: PredictViewProps) {
  useGameSounds(state.lastResult, state.status)
  const playing = state.status === 'playing'
  const options = prompt?.options

  const { status, score, cursor } = state
  useEffect(() => {
    if (status === 'won') onComplete?.({ stars, score })
  }, [status, stars, score, onComplete])

  const [watchFrom, setWatchFrom] = useState<number | null>(null)
  const watching = watchFrom !== null

  // Open Watch at the step before the question, so the answer stays hidden
  // until the player chooses to step forward.
  const openHint = useCallback(() => {
    onSpendHint()
    setWatchFrom(cursor)
  }, [onSpendHint, cursor])

  useEffect(() => {
    if (watching) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (isTypingTarget(e.target)) return
      if (/^[1-9]$/.test(e.key)) {
        const option = options?.[Number(e.key) - 1]
        if (option) onPlay(option.id)
      } else if (e.key.toLowerCase() === 'h' && playing) {
        openHint()
      }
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
            <Board values={values} states={states} target={target} />

            <Feedback result={state.lastResult} fallback="" />

            {playing ? (
              prompt && (
                <PromptCard
                  eyebrow="Predict the next step"
                  question={prompt.question}
                  note={START_HINT}
                >
                  <PredictCards options={prompt.options} onChoose={onPlay} />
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
            vars={vars}
            stack={stackFor(
              steps,
              playing && state.cursor > 0 ? steps[state.cursor - 1] : undefined,
            )}
            tutor={tutor}
            collapseOnSmall
          />
        }
      />
      <AboutPanel algorithm={algorithm} />
    </section>
  )
}

function SortPredictScreen({
  title,
  input,
  order = 'asc',
  lives = DEFAULT_LIVES,
  algorithm,
  starRules = DEFAULT_STAR_RULES,
  onComplete,
  endActions,
}: Omit<PredictScreenProps, 'algorithm' | 'target'> & {
  algorithm: SortingAlgorithm
}) {
  const game = usePredictGame(algorithm, input, order, lives, starRules)
  const listing = useListing(algorithm, order)

  return (
    <PredictView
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
      vars={game.vars}
      tutor={game.tutor}
      prompt={game.prompt}
      stars={game.stars}
      onPlay={game.play}
      onSpendHint={game.spendHint}
      onRestart={game.restart}
      onComplete={onComplete}
      endActions={endActions}
    />
  )
}

function SearchPredictScreen({
  title,
  input,
  target,
  lives = DEFAULT_LIVES,
  algorithm,
  starRules = DEFAULT_STAR_RULES,
  onComplete,
  endActions,
}: Omit<PredictScreenProps, 'algorithm' | 'order'> & {
  algorithm: SearchingAlgorithm
  target: number
}) {
  const game = useSearchPredictGame(algorithm, input, target, lives, starRules)
  const listing = useListing(algorithm)

  return (
    <PredictView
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
      tutor={game.tutor}
      prompt={game.prompt}
      stars={game.stars}
      onPlay={game.play}
      onSpendHint={game.spendHint}
      onRestart={game.restart}
      onComplete={onComplete}
      endActions={endActions}
    />
  )
}

export function PredictScreen({
  algorithm = bubbleSortAlgorithm,
  target,
  ...rest
}: PredictScreenProps) {
  if (algorithm.category === 'searching') {
    return (
      <SearchPredictScreen
        {...rest}
        algorithm={algorithm}
        target={target ?? rest.input[0] ?? 0}
      />
    )
  }
  return <SortPredictScreen {...rest} algorithm={algorithm} />
}
