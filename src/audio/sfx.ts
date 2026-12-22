/**
 * Tiny WebAudio sound engine - no audio files, works fully offline.
 * All sounds are synthesized on demand and fail silently if audio is blocked.
 */

export type SfxName =
  | 'tap'
  | 'flip'
  | 'reveal'
  | 'imposter'
  | 'success'
  | 'error'
  | 'vote'
  | 'tick'
  | 'win'
  | 'lose'

let ctx: AudioContext | null = null
let soundEnabled = true
let hapticsEnabled = true

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled
}

export function setHapticsEnabled(enabled: boolean): void {
  hapticsEnabled = enabled
}

export function haptic(pattern: number | number[] = 12): void {
  if (!hapticsEnabled) return
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern)
    }
  } catch {
    // unsupported
  }
}

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null
  try {
    if (!ctx) {
      const Ctor = window.AudioContext
      if (!Ctor) return null
      ctx = new Ctor()
    }
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

interface ToneOptions {
  freq: number
  endFreq?: number
  start?: number
  duration?: number
  type?: OscillatorType
  gain?: number
}

function tone({
  freq,
  endFreq,
  start = 0,
  duration = 0.15,
  type = 'sine',
  gain = 0.08,
}: ToneOptions): void {
  const c = audio()
  if (!c) return
  const t0 = c.currentTime + start
  const osc = c.createOscillator()
  const vol = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration)
  vol.gain.setValueAtTime(0.0001, t0)
  vol.gain.exponentialRampToValueAtTime(gain, t0 + 0.015)
  vol.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
  osc.connect(vol).connect(c.destination)
  osc.start(t0)
  osc.stop(t0 + duration + 0.05)
}

export function playSfx(name: SfxName): void {
  if (!soundEnabled) return
  switch (name) {
    case 'tap':
      tone({ freq: 520, duration: 0.06, gain: 0.04, type: 'triangle' })
      break
    case 'flip':
      tone({ freq: 320, endFreq: 760, duration: 0.16, gain: 0.05, type: 'triangle' })
      break
    case 'reveal':
      tone({ freq: 523.25, duration: 0.18, gain: 0.06 })
      tone({ freq: 659.25, start: 0.1, duration: 0.22, gain: 0.06 })
      tone({ freq: 783.99, start: 0.2, duration: 0.3, gain: 0.05 })
      break
    case 'imposter':
      tone({ freq: 130, endFreq: 82, duration: 0.5, gain: 0.09, type: 'sawtooth' })
      tone({ freq: 98, start: 0.12, duration: 0.5, gain: 0.05, type: 'triangle' })
      break
    case 'success':
      tone({ freq: 523.25, duration: 0.16, gain: 0.07 })
      tone({ freq: 659.25, start: 0.12, duration: 0.16, gain: 0.07 })
      tone({ freq: 783.99, start: 0.24, duration: 0.26, gain: 0.07 })
      break
    case 'error':
      tone({ freq: 220, endFreq: 140, duration: 0.28, gain: 0.07, type: 'square' })
      break
    case 'vote':
      tone({ freq: 700, duration: 0.08, gain: 0.05, type: 'triangle' })
      break
    case 'tick':
      tone({ freq: 1100, duration: 0.04, gain: 0.03 })
      break
    case 'win':
      ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone({ freq: f, start: i * 0.14, duration: 0.32, gain: 0.07 }),
      )
      break
    case 'lose':
      ;[392, 329.63, 261.63].forEach((f, i) =>
        tone({ freq: f, start: i * 0.16, duration: 0.3, gain: 0.06, type: 'triangle' }),
      )
      break
  }
}

// ─── Ambient music (optional, default off) ─────────────────────────────────

let musicTimer: ReturnType<typeof setInterval> | null = null
let musicStep = 0
const PENTATONIC = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33]

export function startMusic(): void {
  if (musicTimer !== null) return
  const c = audio()
  if (!c) return
  const playPad = () => {
    const now = c.currentTime
    const base = PENTATONIC[(musicStep * 2 + Math.floor(musicStep / 3)) % PENTATONIC.length] / 2
    const notes = [base, base * 1.5]
    notes.forEach((freq, index) => {
      const osc = c.createOscillator()
      const vol = c.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      const t = now + index * 0.4
      vol.gain.setValueAtTime(0.0001, t)
      vol.gain.exponentialRampToValueAtTime(0.018, t + 0.8)
      vol.gain.exponentialRampToValueAtTime(0.0001, t + 3.6)
      osc.connect(vol).connect(c.destination)
      osc.start(t)
      osc.stop(t + 3.8)
    })
    musicStep++
  }
  playPad()
  musicTimer = setInterval(playPad, 2600)
}

export function stopMusic(): void {
  if (musicTimer !== null) {
    clearInterval(musicTimer)
    musicTimer = null
  }
}
