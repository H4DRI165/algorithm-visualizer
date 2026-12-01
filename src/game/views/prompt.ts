import type { CompareStyle, Order, SortStep } from '../../algorithms/types'
import type { Move } from '../core/types'

export interface PromptOption {
  id: 'swap' | 'keep' | 'select' | 'left' | 'right' | 'move'
  label: string
  /** A few words under the label, such as "Yes" or "91 goes first". */
  detail?: string
  shortcut: string
  move: Move
}

export interface Prompt {
  /** A short name for this kind of decision, shown above the question. */
  title: string
  question: string
  options: PromptOption[]
}

type BaseOption = Omit<PromptOption, 'detail'>

const KEEP: BaseOption = {
  id: 'keep',
  label: 'Keep',
  shortcut: 'K',
  move: { type: 'keep' },
}

function option(base: BaseOption, detail: string | null): PromptOption {
  return detail === null ? base : { ...base, detail }
}

function show(
  values: readonly number[],
  index: number | undefined,
): string | null {
  const value = index === undefined ? undefined : values[index]
  return value === undefined ? null : String(value)
}

function titleFor(style: CompareStyle, step: SortStep, order: Order): string {
  const bigger = order === 'asc' ? 'bigger' : 'smaller'
  const extreme = order === 'asc' ? 'smallest' : 'largest'
  switch (style) {
    case 'swap':
      return 'Compare neighbours'
    case 'smallest':
      return step.type === 'swap'
        ? 'Move it into place'
        : `Look for the ${extreme}`
    case 'merge':
      return 'Merge the two groups'
    case 'partition':
      return step.type === 'swap' ? 'Place the pivot' : 'Split around the pivot'
    case 'heap':
      if (step.anchor === 'compareChild') return `Find the ${bigger} child`
      if (step.anchor === 'extract') return 'Move the top to the end'
      return 'Compare parent and child'
  }
}

export function getPrompt(
  steps: readonly SortStep[],
  cursor: number,
  style: CompareStyle,
  order: Order,
  /** The board values before this step. Used to put numbers in the text. */
  values: readonly number[] = [],
): Prompt | null {
  const current = steps[cursor]
  if (current === undefined) return null
  const title = titleFor(style, current, order)

  if (current.type === 'swap') {
    const a = show(values, current.indices[0])
    const b = show(values, current.indices[1])
    return {
      title,
      question: `${current.msg}.`,
      options: [
        option(
          {
            id: 'swap',
            label: 'Swap',
            shortcut: 'S',
            move: { type: 'swap', indices: current.indices },
          },
          a !== null && b !== null ? `${a} ↔ ${b}` : null,
        ),
      ],
    }
  }

  if (current.type !== 'compare') return null

  const left = show(values, current.indices[0])
  const right = show(values, current.indices[1])
  const known = left !== null && right !== null
  const bigger = order === 'asc' ? 'bigger' : 'smaller'
  const smaller = order === 'asc' ? 'smaller' : 'larger'

  if (style === 'merge') {
    return {
      title,
      question: `Which front box is ${smaller}?`,
      options: [
        option(
          {
            id: 'left',
            label: 'Take left',
            shortcut: 'L',
            move: { type: 'take', side: 'left' },
          },
          left !== null ? `${left} goes first` : null,
        ),
        option(
          {
            id: 'right',
            label: 'Take right',
            shortcut: 'R',
            move: { type: 'take', side: 'right' },
          },
          right !== null ? `${right} goes first` : null,
        ),
      ],
    }
  }

  if (style === 'heap' && current.take !== undefined) {
    return {
      title,
      question: known
        ? `Which child is ${bigger}?`
        : `${current.msg}. Which child is the ${bigger} one?`,
      options: [
        option(
          {
            id: 'left',
            label: 'Left child',
            shortcut: 'L',
            move: { type: 'take', side: 'left' },
          },
          left,
        ),
        option(
          {
            id: 'right',
            label: 'Right child',
            shortcut: 'R',
            move: { type: 'take', side: 'right' },
          },
          right,
        ),
      ],
    }
  }

  if (style === 'swap' || style === 'heap') {
    let question = `${current.msg}. Should these two swap?`
    if (known) {
      question =
        style === 'heap'
          ? `Is the child ${right} ${bigger} than the parent ${left}?`
          : `Is ${left} ${bigger} than ${right}?`
    }
    return {
      title,
      question,
      options: [
        option(
          {
            id: 'swap',
            label: 'Swap',
            shortcut: 'S',
            move: { type: 'swap', indices: current.indices },
          },
          known ? 'Yes' : null,
        ),
        option(KEEP, known ? 'No' : null),
      ],
    }
  }

  if (style === 'partition') {
    return {
      title,
      question: known
        ? `Is ${left} ${smaller} than the pivot ${right}?`
        : `${current.msg}. Does this box belong on the left of the pivot?`,
      options: [
        option(
          {
            id: 'move',
            label: 'Move left',
            shortcut: 'M',
            move: { type: 'move' },
          },
          known ? 'Yes, goes left' : null,
        ),
        option(KEEP, known ? 'No, stays right' : null),
      ],
    }
  }

  const word = order === 'asc' ? 'smallest' : 'largest'
  return {
    title,
    question: known
      ? `Is ${right} ${smaller} than ${left}?`
      : `${current.msg}. Is the right box the new ${word}?`,
    options: [
      option(
        {
          id: 'select',
          label: `New ${word}`,
          shortcut: 'N',
          move: { type: 'select', index: current.indices[1] },
        },
        known ? 'Yes' : null,
      ),
      option(KEEP, known ? 'No' : null),
    ],
  }
}

export function getFallbackHint(style: CompareStyle, order: Order): string {
  if (style === 'merge') {
    const side = order === 'asc' ? 'smaller' : 'larger'
    return `Each group is already in order, so only the front boxes matter. Take the ${side} one. If they are equal, take the left one.`
  }
  if (style === 'partition') {
    const side = order === 'asc' ? 'smaller' : 'larger'
    return `Move the box to the left if it is ${side} than the pivot, otherwise keep it.`
  }
  if (style === 'heap') {
    const side = order === 'asc' ? 'bigger' : 'smaller'
    return `Pick the ${side} child. Swap the parent with it if the child is ${side}, otherwise keep.`
  }
  if (style === 'swap') {
    const side = order === 'asc' ? 'bigger' : 'smaller'
    return `Swap if the left box is ${side}, keep if the pair is already in order.`
  }
  const side = order === 'asc' ? 'smaller' : 'larger'
  return `Pick the new box if the right box is ${side} than the selected one, otherwise keep.`
}
