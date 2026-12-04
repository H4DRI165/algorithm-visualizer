import { useMemo } from 'react'
import type { SortingAlgorithm } from '../../algorithms/registry'
import type { SearchingAlgorithm } from '../../algorithms/searchRegistry'
import type { Order } from '../../algorithms/types'
import type { CodeListing } from '../../code/listing'
import { useLanguage } from './useLanguage'

/** The listing of this algorithm in the language the player picked. */
export function useListing(
  algorithm: SortingAlgorithm | SearchingAlgorithm,
  order: Order = 'asc',
): CodeListing {
  const [lang] = useLanguage()
  return useMemo(
    () =>
      algorithm.category === 'sorting'
        ? algorithm.listing(order, lang)
        : algorithm.listing(lang),
    [algorithm, order, lang],
  )
}
