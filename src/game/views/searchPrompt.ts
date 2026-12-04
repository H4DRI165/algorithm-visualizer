import type { SearchStep } from '../../algorithms/searching/types'
import type { SearchMove } from '../modes/searchPlay'

export interface SearchPromptOption {
  id: 'found' | 'next' | 'left' | 'right'
  label: string
  detail?: string
  shortcut: string
  move: SearchMove
}

export interface SearchPrompt {
  title: string
  question: string
  options: SearchPromptOption[]
}

export function getSearchPrompt(
  steps: readonly SearchStep[],
  cursor: number,
  target: number,
  requiresSorted: boolean,
  values: readonly number[] = [],
): SearchPrompt | null {
  const current = steps[cursor]
  if (current?.type !== 'compare') return null
  const value = values[current.index]
  const known = value !== undefined

  if (!requiresSorted) {
    return {
      title: 'Check this box',
      question: known
        ? `Is ${value} equal to the target ${target}?`
        : `${current.msg}. Is this the target?`,
      options: [
        {
          id: 'found',
          label: 'Found',
          detail: known ? `${value} = ${target}` : 'Yes, match',
          shortcut: 'F',
          move: { type: 'found' },
        },
        {
          id: 'next',
          label: 'Move on',
          detail: known ? `${value} ≠ ${target}` : 'No, check next',
          shortcut: 'N',
          move: { type: 'discard', side: 'next' },
        },
      ],
    }
  }

  return {
    title: 'Check the middle box',
    question: known
      ? `How does the middle box ${value} compare to ${target}?`
      : `${current.msg}. Where should binary search go next?`,
    options: [
      {
        id: 'left',
        label: 'Go left',
        detail: known ? `${value} > ${target}` : 'Middle is too big',
        shortcut: 'L',
        move: { type: 'discard', side: 'left' },
      },
      {
        id: 'found',
        label: 'Found',
        detail: known ? `${value} = ${target}` : 'Exact match',
        shortcut: 'F',
        move: { type: 'found' },
      },
      {
        id: 'right',
        label: 'Go right',
        detail: known ? `${value} < ${target}` : 'Middle is too small',
        shortcut: 'R',
        move: { type: 'discard', side: 'right' },
      },
    ],
  }
}

export function getSearchFallbackHint(requiresSorted: boolean): string {
  return requiresSorted
    ? 'Compare the middle box with the target. If the middle is too small, cross out the left half and go right; if too big, cross out the right half and go left.'
    : 'Compare this box with the target. Stop if it matches, otherwise cross it out and move to the next box.'
}
