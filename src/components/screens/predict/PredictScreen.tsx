import { useCallback, useEffect, useState, type ReactNode } from 'react'
import {
  bubbleSortAlgorithm,
  type SortingAlgorithm,
} from '../../../algorithms/registry'
import type { Order } from '../../../algorithms/types'
import {
  DEFAULT_LIVES,
  DEFAULT_STAR_RULES,
  type StarRules,
} from '../../../game/core/scoring'
import { isTypingTarget } from '../../../hooks/common/keyboard'
import { usePredictGame } from '../../../hooks/game/usePredictGame'
import { Board } from '../../board/Board'
import { CodeView } from '../../code/CodeView'
import { Feedback } from '../../game/Feedback'
import { Hud } from '../../game/Hud'
import { PredictCards } from '../../game/PredictCards'
import { SplitLayout } from '../../layout/SplitLayout'
import { WatchScreen } from '../watch/WatchScreen'
import type { GameResult } from '../play/PlayScreen'
import { useGameSounds } from '../../../hooks/game/useGameSounds'
import { useListing } from '../../../hooks/common/useListing'
import { AboutPanel } from '../../learn/AboutPanel'
import { stackFor } from '../../../game/views/stackView'
import { EndPanel } from '../../game/EndPanel'
import { PromptCard } from '../../game/PromptCard'

interface PredictScreenProps {
  title: string
  input: readonly number[]
  order?: Order
  lives?: number
  algorithm?: SortingAlgorithm
  starRules?: StarRules
  onComplete?: (result: GameResult) => void
  endActions?: ReactNode
}

const START_HINT =
  'Look at the board and the code, then pick what the algorithm does next.'

export function PredictScreen({
  title,
  input,
  order = 'asc',
  lives = DEFAULT_LIVES,
  algorithm = bubbleSortAlgorithm,
  starRules = DEFAULT_STAR_RULES,
  onComplete,
  endActions,
}: PredictScreenProps) {
  const game = usePredictGame(algorithm, input, order, lives, starRules)
  const { state, prompt, play, spendHint } = game
  useGameSounds(state.lastResult, state.status)
  const playing = state.status === 'playing'
  const options = prompt?.options
  const listing = useListing(algorithm, order)

  const { status, score } = state
  const { stars } = game
  useEffect(() => {
    if (status === 'won') onComplete?.({ stars, score })
  }, [status, stars, score, onComplete])

  const [watchFrom, setWatchFrom] = useState<number | null>(null)
  const watching = watchFrom !== null

  // Open Watch at the step before the question, so the answer stays hidden
  // until the player chooses to step forward.
  const { cursor } = state
  const openHint = useCallback(() => {
    spendHint()
    setWatchFrom(cursor)
  }, [spendHint, cursor])

  useEffect(() => {
    if (watching) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (isTypingTarget(e.target)) return
      if (/^[1-9]$/.test(e.key)) {
        const option = options?.[Number(e.key) - 1]
        if (option) play(option.id)
      } else if (e.key.toLowerCase() === 'h' && playing) {
        openHint()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [watching, playing, options, play, openHint])

  if (watchFrom !== null) {
    return (
      <WatchScreen
        title={`Watch: ${title}`}
        input={input}
        steps={game.steps}
        listing={listing}
        algorithm={algorithm}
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
        maxLives={game.maxLives}
        score={state.score}
        streak={state.streak}
        mistakes={state.mistakes}
        onHint={playing ? openHint : undefined}
      />

      <SplitLayout
        board={
          <>
            <Board values={game.values} states={game.states} />

            <Feedback result={state.lastResult} fallback="" />

            {playing ? (
              prompt && (
                <PromptCard
                  eyebrow="Predict the next step"
                  question={prompt.question}
                  note={START_HINT}
                >
                  <PredictCards options={prompt.options} onChoose={play} />
                </PromptCard>
              )
            ) : (
              <EndPanel
                title={
                  state.status === 'won' ? 'Level complete!' : 'Out of lives'
                }
                stars={game.stars}
              >
                {endActions}
                <button
                  type="button"
                  onClick={game.restart}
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
            anchor={game.anchor}
            vars={game.vars}
            stack={stackFor(
              game.steps,
              playing && state.cursor > 0
                ? game.steps[state.cursor - 1]
                : undefined,
            )}
            tutor={game.tutor}
            collapseOnSmall
          />
        }
      />
      <AboutPanel algorithm={algorithm} />
    </section>
  )
}
