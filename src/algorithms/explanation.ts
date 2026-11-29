export interface Explanation {
  summary: string
  analogy: string
  whenToUse: string
}

/** Short, friendly text for the About screen, keyed by algorithm id. */
export const EXPLANATIONS: Record<string, Explanation> = {
  'bubble-sort': {
    summary:
      'Compares neighbours and swaps them when they are out of order. After each pass the biggest box has moved to the end.',
    analogy:
      'Like air bubbles rising in a glass: the largest value floats up to the end on every pass.',
    whenToUse:
      'Great for learning how sorting works. Rarely the best choice for real work.',
  },
  'selection-sort': {
    summary:
      'Finds the smallest box in the unsorted part and swaps it to the front, one position at a time.',
    analogy:
      'Like picking the shortest person from a line again and again and sending them to the front.',
    whenToUse:
      'When swaps are expensive. It never makes more than one swap per position.',
  },
  'insertion-sort': {
    summary:
      'Grows a sorted section on the left by sliding each new box back until it fits.',
    analogy: 'Like sorting playing cards in your hand, one card at a time.',
    whenToUse:
      'Small or nearly sorted lists. It does very little work when the list is almost in order.',
  },
}
