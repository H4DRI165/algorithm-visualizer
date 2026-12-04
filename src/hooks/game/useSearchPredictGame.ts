import { useCallback, useMemo, useReducer } from 'react'
import type { SearchingAlgorithm } from '../../algorithms/searchRegistry'
import type { SearchStep } from '../../algorithms/searching/types'
import {
  DEFAULT_LIVES,
  DEFAULT_STAR_RULES,
  calculateStars,
  chargeHint,
  type StarRules,
} from '../../game/core/scoring'
import type { GameState, Move } from '../../game/core/types'
import {
  createSearchPredictState,
  getSearchPredictPrompt,
  searchPredictReducer,
} from '../../game/modes/searchPredict'
import { getSearchWatchView } from '../../game/views/searchView'
import { getStepTutor } from '../../game/views/tutor'

type Action =
  | { type: 'move'; move: Move; steps: readonly SearchStep[] }
  | { type: 'hint' }
  | { type: 'restart'; steps: readonly SearchStep[]; lives: number }

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'move':
      return searchPredictReducer(state, action.move, action.steps)
    case 'hint':
      return chargeHint(state)
    case 'restart':
      return createSearchPredictState(action.steps, action.lives)
  }
}

export function useSearchPredictGame(
  algorithm: SearchingAlgorithm,
  values: readonly number[],
  target: number,
  lives: number = DEFAULT_LIVES,
  starRules: StarRules = DEFAULT_STAR_RULES,
) {
  const steps = useMemo(
    () => algorithm.run({ values, target }),
    [algorithm, values, target],
  )

  const [state, dispatch] = useReducer(reducer, steps, (s) =>
    createSearchPredictState(s, lives),
  )

  const view = useMemo(
    () => getSearchWatchView(values, steps, state.cursor),
    [values, steps, state.cursor],
  )

  const playing = state.status === 'playing'

  const prompt = useMemo(
    () => (playing ? getSearchPredictPrompt(steps, state.cursor) : null),
    [playing, steps, state.cursor],
  )

  const shown =
    playing && state.cursor > 0 ? steps[state.cursor - 1] : undefined

  const tutor =
    playing && state.lastResult?.correct === false
      ? getStepTutor(steps, state.cursor)
      : undefined

  const play = useCallback(
    (optionId: string) =>
      dispatch({ type: 'move', move: { type: 'choose', optionId }, steps }),
    [steps],
  )

  const spendHint = useCallback(() => dispatch({ type: 'hint' }), [])

  const restart = useCallback(() => {
    dispatch({ type: 'restart', steps, lives })
  }, [steps, lives])

  return {
    state,
    steps,
    maxLives: lives,
    values: view.values,
    states: view.states,
    anchor: shown?.anchor,
    vars: shown?.vars,
    tutor,
    prompt,
    stars: calculateStars(state.status, state.mistakes, starRules),
    play,
    spendHint,
    restart,
  }
}
