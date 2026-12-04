import { useCallback, useMemo, useReducer } from 'react'
import type { SortingAlgorithm } from '../../algorithms/registry'
import type { SearchingAlgorithm } from '../../algorithms/searchRegistry'
import type { SearchStep } from '../../algorithms/searching/types'
import type { Order, SortStep } from '../../algorithms/types'
import {
  countWork,
  createRaceState,
  positionForWork,
  raceReducer,
  raceWinner,
  type RaceGuess,
  type RaceState,
} from '../../game/modes/race'
import { getSearchWatchView } from '../../game/views/searchView'
import { getWatchView } from '../../game/views/watchView'
import { usePlayback } from '../common/usePlayback'

type Action =
  { type: 'guess'; guess: RaceGuess; winner: RaceGuess } | { type: 'restart' }

function reducer(state: RaceState, action: Action): RaceState {
  switch (action.type) {
    case 'guess':
      return raceReducer(state, action.guess, action.winner)
    case 'restart':
      return createRaceState()
  }
}

export function useRaceGame(
  algorithm: SortingAlgorithm | SearchingAlgorithm,
  rival: SortingAlgorithm | SearchingAlgorithm,
  input: readonly number[],
  order: Order = 'asc',
  target: number = input[0] ?? 0,
) {
  const isSearching = algorithm.category === 'searching'

  const stepsA = useMemo(
    () =>
      algorithm.category === 'searching'
        ? algorithm.run({ values: input, target })
        : algorithm.run(input, { order }),
    [algorithm, input, order, target],
  )
  const stepsB = useMemo(
    () =>
      rival.category === 'searching'
        ? rival.run({ values: input, target })
        : rival.run(input, { order }),
    [rival, input, order, target],
  )
  const workA = useMemo(() => countWork(stepsA), [stepsA])
  const workB = useMemo(() => countWork(stepsB), [stepsB])
  const winner = raceWinner(workA, workB)

  const [state, dispatch] = useReducer(reducer, null, () => createRaceState())

  // One clock for both sides: the tick is "operations done so far".
  const playback = usePlayback(Math.max(workA, workB))
  const { position: tick, play, reset } = playback

  const viewA = useMemo(
    () =>
      isSearching
        ? getSearchWatchView(
            input,
            stepsA as readonly SearchStep[],
            positionForWork(stepsA, tick),
          )
        : getWatchView(
            input,
            stepsA as readonly SortStep[],
            positionForWork(stepsA, tick),
          ),
    [isSearching, input, stepsA, tick],
  )
  const viewB = useMemo(
    () =>
      isSearching
        ? getSearchWatchView(
            input,
            stepsB as readonly SearchStep[],
            positionForWork(stepsB, tick),
          )
        : getWatchView(
            input,
            stepsB as readonly SortStep[],
            positionForWork(stepsB, tick),
          ),
    [isSearching, input, stepsB, tick],
  )

  const guessed = state.guess !== null

  const guess = useCallback(
    (choice: RaceGuess) => {
      if (state.status !== 'guessing') return
      dispatch({ type: 'guess', guess: choice, winner })
      play()
    },
    [state.status, winner, play],
  )

  const restart = useCallback(() => {
    dispatch({ type: 'restart' })
    reset()
  }, [reset])

  return {
    state,
    workA,
    workB,
    winner,
    viewA,
    viewB,
    playback,
    guessed,
    doneA: guessed && tick >= workA,
    doneB: guessed && tick >= workB,
    finished: guessed && playback.isAtEnd,
    guess,
    restart,
  }
}
