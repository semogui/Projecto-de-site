import { NIVEL_CONFIGS, bcp47Do, carregarFraseDeNivel } from './dados.js'
import { calcularNovoNivel } from './adaptativo.js'
import { fraseCorreta } from './normalizar.js'
import { falarFrase, pararFala, tocarSomAcerto, tocarSomErro } from './integracao.js'

const PAUSA_ENTRE_REPETICOES_MS = 550
const PAUSA_APOS_RESPOSTA_MS = 1100

function esperar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function criarEstadoInicial(idioma, nivelInicial, totalFrases) {
  return {
    idioma,
    nivelBase: nivelInicial,
    nivelAtual: nivelInicial,
    totalFrases,
    indiceAtual: -1,
    fraseAtual: null,
    idsUsados: [],
    inputAtual: '',
    streak: 0,
    errosSeguidos: 0,
    melhorStreak: 0,
    acertos: 0,
    erros: 0,
    resultados: [],
    repeticoesAutomaticasFeitas: 0,
    usosRepetirManualUsados: 0,
    tempoInicioFraseMs: 0,
    status: 'tocando',
  }
}

/**
 * Máquina de estados do jogo de ditado. Emite `onMudar(instantaneo)` sempre
 * que algo relevante para a UI muda (nova frase, input, cronómetro, resultado).
 */
export class JogoDitado {
  constructor({ idioma, nivelInicial, totalFrases, onMudar }) {
    this.idioma = idioma
    this.totalFrases = totalFrases
    this.onMudar = onMudar

    this.estado = criarEstadoInicial(idioma, nivelInicial, totalFrases)
    this.tempoRestanteMs = null
    this.reproduzindoAudio = false
    this.resultadoFinal = null

    this._avancarTimeoutId = null
    this._cronometroIntervalId = null
    this._respondido = false
    this._cancelarSequencia = false

    this._carregarProximaFrase()
  }

  destruir() {
    if (this._avancarTimeoutId) clearTimeout(this._avancarTimeoutId)
    if (this._cronometroIntervalId) clearInterval(this._cronometroIntervalId)
    this._cancelarSequencia = true
    pararFala()
  }

  _emit() {
    const config = NIVEL_CONFIGS[this.estado.nivelAtual]
    this.onMudar({
      estado: this.estado,
      config,
      tempoRestanteMs: this.tempoRestanteMs,
      reproduzindoAudio: this.reproduzindoAudio,
      resultadoFinal: this.resultadoFinal,
    })
  }

  _carregarProximaFrase() {
    const frase = carregarFraseDeNivel(this.idioma, this.estado.nivelAtual, this.estado.idsUsados)
    this.estado = {
      ...this.estado,
      indiceAtual: this.estado.indiceAtual + 1,
      fraseAtual: frase,
      idsUsados: frase ? [...this.estado.idsUsados, frase.id] : this.estado.idsUsados,
      inputAtual: '',
      repeticoesAutomaticasFeitas: 0,
      usosRepetirManualUsados: 0,
      tempoInicioFraseMs: Date.now(),
      status: frase ? 'tocando' : 'finalizado',
    }
    this._emit()

    if (frase) {
      this._reproduzirSequencia(frase)
    } else {
      this._montarResultadoFinal()
    }
  }

  async _reproduzirSequencia(frase) {
    this._respondido = false
    this._cancelarSequencia = false
    const config = NIVEL_CONFIGS[this.estado.nivelAtual]
    const bcp47 = bcp47Do(this.idioma)

    this.reproduzindoAudio = true
    this._emit()

    for (let i = 0; i < config.repeticoesAutomaticas; i += 1) {
      if (this._cancelarSequencia) break
      await falarFrase(frase.texto, bcp47, config.velocidadeTTS)
      if (i > 0) {
        this.estado = { ...this.estado, repeticoesAutomaticasFeitas: this.estado.repeticoesAutomaticasFeitas + 1 }
      }
      if (i < config.repeticoesAutomaticas - 1) {
        await esperar(PAUSA_ENTRE_REPETICOES_MS)
      }
    }

    this.reproduzindoAudio = false
    if (!this._cancelarSequencia) {
      this.estado = { ...this.estado, status: 'aguardandoInput' }
      this._iniciarCronometroSeNecessario()
    }
    this._emit()
  }

  _iniciarCronometroSeNecessario() {
    const config = NIVEL_CONFIGS[this.estado.nivelAtual]
    if (config.tempoPorFrase === null) {
      this.tempoRestanteMs = null
      return
    }
    const totalMs = config.tempoPorFrase * 1000
    this.tempoRestanteMs = totalMs
    this._cronometroIntervalId = setInterval(() => {
      const restante = totalMs - (Date.now() - this.estado.tempoInicioFraseMs)
      if (restante <= 0) {
        this.tempoRestanteMs = 0
        clearInterval(this._cronometroIntervalId)
        this._cronometroIntervalId = null
        this._emit()
        this.responder(false)
      } else {
        this.tempoRestanteMs = restante
        this._emit()
      }
    }, 100)
  }

  onInputChange(texto) {
    if (this.estado.status !== 'aguardandoInput' && this.estado.status !== 'tocando') return
    this.estado = { ...this.estado, inputAtual: texto }
    this._emit()
    if (this.estado.fraseAtual && fraseCorreta(texto, this.estado.fraseAtual.texto)) {
      this.responder(true)
    }
  }

  responder(correta) {
    if (this._respondido || this.estado.status === 'finalizado') return
    this._respondido = true
    this._cancelarSequencia = true
    pararFala()
    if (this._cronometroIntervalId) {
      clearInterval(this._cronometroIntervalId)
      this._cronometroIntervalId = null
    }
    this.tempoRestanteMs = null

    const tempoGastoMs = Date.now() - this.estado.tempoInicioFraseMs
    const novoNivel = calcularNovoNivel(this.estado.nivelAtual, this.estado.streak, this.estado.errosSeguidos, correta)
    const novoStreak = correta ? this.estado.streak + 1 : 0
    const novosErrosSeguidos = correta ? 0 : this.estado.errosSeguidos + 1

    this.estado = {
      ...this.estado,
      status: correta ? 'acertou' : 'errou',
      streak: novoStreak,
      errosSeguidos: novosErrosSeguidos,
      melhorStreak: Math.max(this.estado.melhorStreak, novoStreak),
      acertos: this.estado.acertos + (correta ? 1 : 0),
      erros: this.estado.erros + (correta ? 0 : 1),
      resultados: [
        ...this.estado.resultados,
        {
          fraseId: this.estado.fraseAtual?.id ?? '',
          correta,
          tempoGastoMs,
          usouRepeticaoManual: this.estado.usosRepetirManualUsados > 0,
        },
      ],
      nivelAtual: novoNivel,
    }
    this._emit()

    if (correta) tocarSomAcerto()
    else tocarSomErro()

    this._avancarTimeoutId = setTimeout(() => {
      const proximoIndice = this.estado.indiceAtual + 1
      if (proximoIndice >= this.totalFrases) {
        this.estado = { ...this.estado, status: 'finalizado' }
        this._emit()
        this._montarResultadoFinal()
      } else {
        this._carregarProximaFrase()
      }
    }, PAUSA_APOS_RESPOSTA_MS)
  }

  onRepetirManual() {
    const config = NIVEL_CONFIGS[this.estado.nivelAtual]
    if (!this.estado.fraseAtual) return
    if (this.estado.usosRepetirManualUsados >= config.usosRepetirManual) return
    this.estado = { ...this.estado, usosRepetirManualUsados: this.estado.usosRepetirManualUsados + 1 }
    this._emit()
    void falarFrase(this.estado.fraseAtual.texto, bcp47Do(this.idioma), config.velocidadeTTS)
  }

  onDesistirFrase() {
    if (!this.estado.fraseAtual) return
    this.responder(fraseCorreta(this.estado.inputAtual, this.estado.fraseAtual.texto))
  }

  _montarResultadoFinal() {
    const tempos = this.estado.resultados.map((r) => r.tempoGastoMs)
    const tempoMedioMs = tempos.length > 0 ? tempos.reduce((a, b) => a + b, 0) / tempos.length : 0
    const pontosBase = this.estado.acertos * 100
    const bonusStreak = this.estado.melhorStreak * 15
    this.resultadoFinal = {
      totalFrases: this.totalFrases,
      acertos: this.estado.acertos,
      erros: this.estado.erros,
      tempoMedioMs,
      pontos: pontosBase + bonusStreak,
      melhorStreak: this.estado.melhorStreak,
    }
    this._emit()
  }
}
