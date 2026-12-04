export const MUSIC_KEY = 'algorithm-visualizer:music:v1'

const BPM = 92
const STEP_SECONDS = 60 / BPM / 2 // one eighth note
const LOOKAHEAD_SECONDS = 0.2
const VOLUME = 0.04 // quiet on purpose: it plays under the sound effects
const STEPS_PER_CHORD = 8

interface Chord {
  bass: number
  arp: readonly number[]
}

// A minor, F, C, G (frequencies in Hz).
const CHORDS: readonly Chord[] = [
  { bass: 110, arp: [220, 261.63, 329.63, 261.63] },
  { bass: 87.31, arp: [174.61, 220, 261.63, 220] },
  { bass: 130.81, arp: [261.63, 329.63, 392, 329.63] },
  { bass: 98, arp: [196, 246.94, 293.66, 246.94] },
]
const LOOP_STEPS = CHORDS.length * STEPS_PER_CHORD

function readStored(): boolean {
  try {
    return localStorage.getItem(MUSIC_KEY) === 'on'
  } catch {
    return false
  }
}

// Off by default. Only an explicit "on" is remembered.
let enabled = readStored()
const listeners = new Set<() => void>()

let context: AudioContext | null = null
let master: GainNode | null = null
let timer: ReturnType<typeof setInterval> | null = null
let resumeListenersAttached = false
let nextTime = 0
let step = 0

function playNote(
  ctx: AudioContext,
  out: AudioNode,
  frequency: number,
  start: number,
  seconds: number,
  type: OscillatorType,
  peak: number,
): void {
  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()
  oscillator.type = type
  oscillator.frequency.value = frequency
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds)
  oscillator.connect(gain)
  gain.connect(out)
  oscillator.start(start)
  oscillator.stop(start + seconds)
}

function schedule(): void {
  const ctx = context
  const out = master
  if (!ctx || !out) return
  while (nextTime < ctx.currentTime + LOOKAHEAD_SECONDS) {
    const chord = CHORDS[Math.floor(step / STEPS_PER_CHORD)]
    const inBar = step % STEPS_PER_CHORD
    const arp = chord?.arp[inBar % 4]
    if (chord && arp !== undefined) {
      playNote(ctx, out, arp, nextTime, STEP_SECONDS * 1.6, 'triangle', 0.5)
      if (inBar % 4 === 0) {
        playNote(
          ctx,
          out,
          chord.bass,
          nextTime,
          STEP_SECONDS * 3.6,
          'sine',
          0.9,
        )
      }
    }
    nextTime += STEP_SECONDS
    step = (step + 1) % LOOP_STEPS
  }
}

function start(): void {
  if (timer !== null) return
  try {
    const Ctor = (globalThis as { AudioContext?: typeof AudioContext })
      .AudioContext
    if (!Ctor) return
    if (!context) {
      context = new Ctor()
      master = context.createGain()
      master.gain.value = VOLUME
      master.connect(context.destination)
    }
    const ctx = context
    if (ctx.state === 'suspended') {
      // Browsers wait for a tap or key press before they allow sound.
      if (!resumeListenersAttached) {
        resumeListenersAttached = true
        const resume = () => {
          resumeListenersAttached = false
          void ctx.resume().catch(() => {})
        }
        window.addEventListener('pointerdown', resume, { once: true })
        window.addEventListener('keydown', resume, { once: true })
      }
      void ctx.resume().catch(() => {})
    }
    nextTime = ctx.currentTime + 0.1
    timer = setInterval(schedule, 50)
  } catch {
    // Music is a bonus. It must never break the game.
  }
}

function stop(): void {
  if (timer === null) return
  clearInterval(timer)
  timer = null
}

/** Starts or stops the loop to match the setting and the tab state. */
export function syncMusic(): void {
  if (enabled && !document.hidden) start()
  else stop()
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', syncMusic)
}

export function isMusicEnabled(): boolean {
  return enabled
}

export function setMusicEnabled(value: boolean): void {
  enabled = value
  try {
    localStorage.setItem(MUSIC_KEY, value ? 'on' : 'off')
  } catch {
    // Storage unavailable: the choice just won't be remembered.
  }
  syncMusic()
  listeners.forEach((listener) => listener())
}

export function subscribeMusic(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
