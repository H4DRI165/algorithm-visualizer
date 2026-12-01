import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { bubbleSort } from '../../../algorithms/sorting/bubbleSort'
import { mergeSort } from '../../../algorithms/sorting/mergeSort'
import { getBubbleSortListing } from '../../../code/bubbleSort'
import { getMergeSortListing } from '../../../code/mergeSort'
import { WatchScreen } from './WatchScreen'

describe('WatchScreen call stack', () => {
  it('shows the stack for merge sort, empty at the start', async () => {
    const user = userEvent.setup()
    render(
      <WatchScreen
        title="W"
        input={[3, 1, 2]}
        steps={mergeSort([3, 1, 2])}
        listing={getMergeSortListing('asc')}
      />,
    )
    expect(screen.getByLabelText('Call stack')).toHaveTextContent('empty')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByLabelText('Call stack')).toHaveTextContent(
      'mergeSort(0, 1)',
    )
  })

  it('has no stack panel for bubble sort', () => {
    render(
      <WatchScreen
        title="W"
        input={[2, 1, 3]}
        steps={bubbleSort([2, 1, 3])}
        listing={getBubbleSortListing('asc')}
      />,
    )
    expect(screen.queryByLabelText('Call stack')).toBeNull()
  })
})
