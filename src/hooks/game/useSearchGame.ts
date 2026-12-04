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
import type { GameState } from '../../game/core/types'
import {
  createSearchPlayState,
  searchPlayReducer,
  type SearchMove,
} from '../../game/modes/searchPlay'
import {
  getSearchFallbackHint,
  getSearchPrompt,
} from '../../game/views/searchPrompt'
import { getSearchBoardView } from '../../game/views/searchView'
import { getSearchTutor } from '../../game/views/tutor'

type Action =
  | { type: 'move'; move: SearchMove; steps: readonly SearchStep[] }
  | { type: 'hint' }
  | { type: 'restart'; steps: readonly SearchStep[]; lives: number }

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'move':
      return searchPlayReducer(state, action.move, action.steps)
    case 'hint':
      return chargeHint(state)
    case 'restart':
      return createSearchPlayState(action.steps, action.lives)
  }
}

export function useSearchGame(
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
    createSearchPlayState(s, lives),
  )

  const view = useMemo(
    () => getSearchBoardView(values, steps, state.cursor),
    [values, steps, state.cursor],
  )

  const playing = state.status === 'playing'

  const prompt = useMemo(
    () =>
      playing
        ? getSearchPrompt(
            steps,
            state.cursor,
            target,
            algorithm.requiresSorted,
            view.values,
          )
        : null,
    [
      playing,
      steps,
      state.cursor,
      target,
      algorithm.requiresSorted,
      view.values,
    ],
  )

  const current = playing ? steps[state.cursor] : undefined

  const tutor =
    playing && state.lastResult?.correct === false
      ? getSearchTutor(steps, state.cursor)
      : undefined

  const play = useCallback(
    (move: SearchMove) => dispatch({ type: 'move', move, steps }),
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
    anchor: current?.anchor,
    vars: current?.vars,
    ptr: current?.ptr,
    tutor,
    prompt,
    hint: getSearchFallbackHint(algorithm.requiresSorted),
    stars: calculateStars(state.status, state.mistakes, starRules),
    play,
    spendHint,
    restart,
  }
}
