let audioCtx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AudioContextClass = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioContextClass) return null
  if (!audioCtx) audioCtx = new AudioContextClass()
  return audioCtx
}

function tocarTom(freq: number, duracaoMs: number, tipo: OscillatorType = 'sine', volume = 0.05) {
  const ctx = getCtx()
  if (!ctx) return
  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()
  oscillator.type = tipo
  oscillator.frequency.value = freq
  gain.gain.value = volume
  oscillator.connect(gain)
  gain.connect(ctx.destination)
  oscillator.start()
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duracaoMs / 1000)
  oscillator.stop(ctx.currentTime + duracaoMs / 1000)
}

export function tocarSomAcerto() {
  tocarTom(880, 120)
  setTimeout(() => tocarTom(1175, 140), 90)
}

export function tocarSomErro() {
  tocarTom(180, 180, 'sawtooth', 0.04)
}

export function tocarSomFimDeJogo() {
  tocarTom(660, 120)
  setTimeout(() => tocarTom(880, 150), 110)
  setTimeout(() => tocarTom(1100, 220), 240)
}
