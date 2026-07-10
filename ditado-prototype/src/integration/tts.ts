/**
 * Wrapper simples sobre a Web Speech API (SpeechSynthesis) para o protótipo.
 * Em produção, avaliar substituir por uma API de TTS já usada na plataforma
 * (perguntar ao time se já existe integração antes de trocar).
 */
export function falarFrase(texto: string, bcp47Lang: string, rate: number): Promise<void> {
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

export function ttsDisponivel(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}
