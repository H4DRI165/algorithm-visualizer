import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StackPanel } from './StackPanel'

describe('StackPanel', () => {
  it('shows a placeholder when the stack is empty', () => {
    render(<StackPanel frames={[]} />)
    expect(screen.getByText('empty')).toBeInTheDocument()
  })

  it('draws the newest call on top and marks it', () => {
    render(<StackPanel frames={['outer(0, 4)', 'inner(0, 1)']} />)
    const rows = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(rows).toHaveLength(2)
    expect(rows[0]).toHaveTextContent('inner(0, 1)')
    expect(rows[0]).toHaveAttribute('data-top', 'true')
    expect(rows[1]).toHaveTextContent('outer(0, 4)')
  })
})
