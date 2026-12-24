import { getSettings } from './store'

// Sound effects and ambient music, synthesised with the Web Audio API: no audio files, no downloads, no API keys, works offline.
type Name = 'tap' | 'start' | 'pause' | 'resume' | 'stop' | 'checkpoint' | 'km' | 'badge' | 'notify' | 'warn' | 'alarm' | 'ok' | 'error'
let ctx: AudioContext | null = null, mus: GainNode | null = null, timer: number | undefined
const ac = () => {
  if (!ctx) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!C) return null
    ctx = new C()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}
export const unlockAudio = () => { ac() }

function tone(f: number, at: number, dur: number, type: OscillatorType = 'sine', v = 0.3, to?: AudioNode) {
  const c = ac(); if (!c) return
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at
  o.type = type; o.frequency.value = f
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g); g.connect(to ?? c.destination); o.start(t); o.stop(t + dur + 0.05)
}
const seq = (f: number[], gap: number, dur: number, type: OscillatorType, v: number) => f.forEach((x, i) => tone(x, i * gap, dur, type, v))

export function sfx(n: Name) {
  const s = getSettings(); if (s.sfx === false) return
  const k = (s.sfxVol ?? 60) / 100
  switch (n) {
    case 'tap': tone(1250, 0, 0.035, 'sine', 0.1 * k); break
    case 'start': seq([523, 659, 784, 1047], 0.1, 0.22, 'triangle', 0.28 * k); break
    case 'pause': seq([660, 440], 0.1, 0.16, 'sine', 0.28 * k); break
    case 'resume': seq([440, 660], 0.1, 0.16, 'sine', 0.28 * k); break
    case 'stop': seq([784, 659, 523, 392], 0.12, 0.26, 'triangle', 0.28 * k); break
    case 'checkpoint': seq([988, 1319], 0.08, 0.2, 'sine', 0.3 * k); break
    case 'km': seq([784, 1047], 0.12, 0.3, 'triangle', 0.28 * k); break
    case 'badge': seq([523, 659, 784, 1047, 1319], 0.09, 0.3, 'triangle', 0.28 * k); tone(1568, 0.5, 0.6, 'sine', 0.2 * k); break
    case 'notify': seq([880, 1175], 0.14, 0.22, 'sine', 0.28 * k); break
    case 'ok': seq([523, 784], 0.1, 0.2, 'sine', 0.26 * k); break
    case 'error': tone(220, 0, 0.3, 'sawtooth', 0.18 * k); break
    case 'warn': [0, 0.24, 0.48].forEach(t => tone(880, t, 0.16, 'square', 0.14 * k)); break
    case 'alarm': for (let i = 0; i < 8; i++) tone(i % 2 ? 960 : 640, i * 0.26, 0.26, 'sawtooth', 0.2 * k); break
  }
}

/** Warning effect: sound + vibration + a red edge flash (drawn by <WarnFx/>). */
export function fireWarn(level: 'warn' | 'alarm' = 'warn') {
  sfx(level)
  navigator.vibrate?.(level === 'alarm' ? [300, 120, 300, 120, 500] : [180, 90, 180])
  window.dispatchEvent(new CustomEvent('st-warn', { detail: level }))
}

// ---- ambient music: slow, soft, random notes from a calm minor scale ----
const SCALE = [220, 246.94, 261.63, 329.63, 392, 440, 523.25]
function pad() {
  const c = ac(); if (!c) return
  if (!mus) { mus = c.createGain(); mus.connect(c.destination) }
  mus.gain.value = ((getSettings().musicVol ?? 30) / 100) * 0.5
  const f = SCALE[Math.floor(Math.random() * SCALE.length)] * (Math.random() < 0.3 ? 0.5 : 1)
  tone(f, 0, 6, 'sine', 0.16, mus); tone(f * 1.004, 0, 6, 'sine', 0.12, mus); if (Math.random() < 0.5) tone(f * 1.5, 0.4, 5, 'sine', 0.07, mus)
}
export function music(on: boolean) {
  if (timer) { clearInterval(timer); timer = undefined }
  if (!on) return
  const go = () => { if (!document.hidden && getSettings().music) pad() }
  go(); timer = window.setInterval(go, 2600)
}
