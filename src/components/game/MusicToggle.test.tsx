import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { MUSIC_KEY, isMusicEnabled, setMusicEnabled } from '../../audio/music'
import { MusicToggle } from './MusicToggle'

afterEach(() => setMusicEnabled(false))

describe('MusicToggle', () => {
  it('starts off and switches on and off', async () => {
    const user = userEvent.setup()
    render(<MusicToggle />)
    const button = screen.getByRole('button', { name: 'Music' })
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(button).toHaveTextContent('Music: off')

    await user.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'true')
    expect(button).toHaveTextContent('Music: on')
    expect(isMusicEnabled()).toBe(true)
    expect(localStorage.getItem(MUSIC_KEY)).toBe('on')

    await user.click(button)
    expect(isMusicEnabled()).toBe(false)
  })
})
