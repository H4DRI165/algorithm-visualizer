import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { HeapTree } from './HeapTree'

describe('HeapTree', () => {
  it('draws one node per box and one edge per child', () => {
    const { container } = render(<HeapTree values={[5, 3, 8, 1]} />)
    expect(container.querySelectorAll('circle')).toHaveLength(4)
    expect(container.querySelectorAll('line')).toHaveLength(3)
  })

  it('shows the pointer labels', () => {
    render(
      <HeapTree
        values={[5, 3, 8]}
        states={['idle', 'comparing', 'comparing']}
        pointers={{ parent: 0, left: 1, right: 2 }}
      />,
    )
    expect(screen.getByText('parent')).toBeInTheDocument()
    expect(screen.getByText('right')).toBeInTheDocument()
  })

  it('draws nothing for an empty list', () => {
    const { container } = render(<HeapTree values={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
