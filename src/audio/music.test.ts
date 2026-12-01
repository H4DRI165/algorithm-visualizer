import { afterEach, describe, expect, it } from 'vitest'
import { MUSIC_KEY, isMusicEnabled, setMusicEnabled } from './music'

afterEach(() => setMusicEnabled(false))

describe('music setting', () => {
  it('is off by default', () => {
    expect(isMusicEnabled()).toBe(false)
  })

  it('can be switched on and is remembered', () => {
    setMusicEnabled(true)
    expect(isMusicEnabled()).toBe(true)
    expect(localStorage.getItem(MUSIC_KEY)).toBe('on')
    setMusicEnabled(false)
    expect(localStorage.getItem(MUSIC_KEY)).toBe('off')
  })

  it('does not throw when audio is unavailable', () => {
    expect(() => setMusicEnabled(true)).not.toThrow()
  })
})
