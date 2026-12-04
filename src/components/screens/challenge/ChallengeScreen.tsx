import {
  getAlgorithm,
  playAlgorithms,
  swapAlgorithms,
} from '../../../algorithms/registry'
import type { ShareState } from '../../../schemas/share'
import { BeatScreen } from '../beat/BeatScreen'
import { PlayScreen } from '../play/PlayScreen'
import { PredictScreen } from '../predict/PredictScreen'

interface ChallengeScreenProps {
  share: ShareState
  onBack: () => void
}

function isAscending(values: readonly number[]): boolean {
  for (let i = 1; i < values.length; i++) {
    if ((values[i - 1] ?? 0) > (values[i] ?? 0)) return false
  }
  return true
}

export function ChallengeScreen({ share, onBack }: ChallengeScreenProps) {
  const algorithm = getAlgorithm(share.algo)
  if (!algorithm) {
    return <p role="alert">Unknown algorithm: {share.algo}</p>
  }

  if (
    share.mode === 'beat-the-algorithm' &&
    (algorithm.category !== 'sorting' || !swapAlgorithms.includes(algorithm))
  ) {
    return <p role="alert">{algorithm.name} does not support this mode yet.</p>
  }

  if (
    algorithm.category === 'sorting' &&
    share.mode === 'be-the-algorithm' &&
    !playAlgorithms.includes(algorithm)
  ) {
    return <p role="alert">{algorithm.name} does not support this mode yet.</p>
  }

  if (
    algorithm.category === 'searching' &&
    algorithm.requiresSorted &&
    !isAscending(share.values)
  ) {
    return (
      <p role="alert">
        {algorithm.name} requires a sorted list (smallest to largest).
      </p>
    )
  }

  const target =
    algorithm.category === 'searching'
      ? (share.target ?? share.values[0])
      : undefined

  const props = {
    title: `Challenge: ${algorithm.name}`,
    algorithm,
    input: share.values,
    order: share.order,
    target,
  }

  const key = `${share.algo}-${share.order}-${share.mode}-${share.values.join(',')}-${target ?? ''}`
  let game
  if (share.mode === 'predict') game = <PredictScreen key={key} {...props} />
  else if (
    share.mode === 'beat-the-algorithm' &&
    algorithm.category === 'sorting'
  ) {
    game = <BeatScreen key={key} {...props} algorithm={algorithm} />
  } else {
    game = <PlayScreen key={key} {...props} />
  }

  return (
    <div className="flex w-full max-w-7xl flex-col items-start gap-4">
      <button
        type="button"
        onClick={onBack}
        className="rounded-md border border-slate-600 px-4 py-1 text-sm hover:bg-slate-700 focus:outline-2 focus:outline-sky-400"
      >
        Back to map
      </button>
      {game}
    </div>
  )
}
