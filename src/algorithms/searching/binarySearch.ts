import { at } from '../utils'
import type { SearchInput, SearchStep } from './types'

/** The list must already be sorted in ascending order. */
export function binarySearch({ values, target }: SearchInput): SearchStep[] {
  const steps: SearchStep[] = []
  let lo = 0
  let hi = values.length - 1

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    const value = at(values, mid)
    steps.push({
      type: 'compare',
      anchor: 'compare',
      index: mid,
      msg: `Compare the middle box ${value} with the target ${target}`,
      ptr: { lo, mid, hi },
      vars: { lo, mid, hi, target },
    })

    if (value === target) {
      steps.push({
        type: 'found',
        anchor: 'found',
        index: mid,
        msg: `${value} is the target, found at position ${mid + 1}`,
        ptr: { mid },
        vars: { lo, mid, hi, target },
      })
      return steps
    }

    if (value < target) {
      steps.push({
        type: 'discard',
        anchor: 'discardLeft',
        from: lo,
        to: mid,
        msg: `${value} is smaller than ${target}, so the target can only be on the right`,
        ptr: { lo, mid, hi },
        vars: { lo, mid, hi, target },
      })
      lo = mid + 1
    } else {
      steps.push({
        type: 'discard',
        anchor: 'discardRight',
        from: mid,
        to: hi,
        msg: `${value} is larger than ${target}, so the target can only be on the left`,
        ptr: { lo, mid, hi },
        vars: { lo, mid, hi, target },
      })
      hi = mid - 1
    }
  }

  steps.push({
    type: 'missing',
    anchor: 'missing',
    msg: `Nothing is left to check, so ${target} is not here`,
    vars: { lo, hi, target },
  })
  return steps
}
