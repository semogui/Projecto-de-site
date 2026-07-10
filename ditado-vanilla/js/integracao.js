/**
 * Wrapper simples sobre a Web Speech API (SpeechSynthesis) para o protótipo.
 * Em produção, avaliar substituir por uma API de TTS já usada na plataforma.
 */
export function falarFrase(texto, bcp47Lang, rate) {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      resolve()
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(texto)
    utterance.lang = bcp47Lang
    utterance.rate = rate
    utterance.onend = () => resolve()
    utterance.onerror = () => resolve()
    window.speechSynthesis.speak(utterance)
  })
}

export function pararFala() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
}

let audioCtx = null

function getCtx() {
  if (typeof window === 'undefined') return null
  const AudioContextClass = window.AudioContext ?? window.webkitAudioContext
  if (!AudioContextClass) return null
  if (!audioCtx) audioCtx = new AudioContextClass()
  return audioCtx
}

function tocarTom(freq, duracaoMs, tipo = 'sine', volume = 0.05) {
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

/**
 * 🔧 Stub da RPC real `registrar_pontuacao_jogo` (nome fictício) do
 * sistema de pontuação já existente na plataforma Destrava+.
 *
 * Em produção, substituir o corpo desta função por algo como:
 *   const { data, error } = await supabase.rpc('registrar_pontuacao_jogo', params)
 *   if (error) throw error
 *   return data
 */
export async function registrarPontuacaoJogo(params) {
  console.log('[MOCK RPC] registrar_pontuacao_jogo', params)
  await new Promise((resolve) => setTimeout(resolve, 300))
  return { success: true }
}

export function montarParametrosPontuacao(organizationId, studentId, resultado) {
  return {
    _organization_id: organizationId,
    _student_id: studentId,
    _modulo: 'ditado',
    _pontos: resultado.pontos,
    _acertos: resultado.acertos,
    _erros: resultado.erros,
  }
}
