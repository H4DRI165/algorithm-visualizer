import { at } from '../utils'
import type { SearchInput, SearchStep } from './types'

export function linearSearch({ values, target }: SearchInput): SearchStep[] {
  const steps: SearchStep[] = []

  for (let i = 0; i < values.length; i++) {
    const value = at(values, i)
    steps.push({
      type: 'compare',
      anchor: 'compare',
      index: i,
      msg: `Compare ${value} with the target ${target}`,
      ptr: { i },
      vars: { i, target },
    })

    if (value === target) {
      steps.push({
        type: 'found',
        anchor: 'found',
        index: i,
        msg: `${value} is the target, found at position ${i + 1}`,
        ptr: { i },
        vars: { i, target },
      })
      return steps
    }

    steps.push({
      type: 'discard',
      anchor: 'discard',
      from: i,
      to: i,
      msg: `${value} is not ${target}, so move on to the next box`,
      ptr: { i },
      vars: { i, target },
    })
  }

  steps.push({
    type: 'missing',
    anchor: 'missing',
    msg: `Every box was checked and ${target} is not here`,
    vars: { target },
  })
  return steps
}
