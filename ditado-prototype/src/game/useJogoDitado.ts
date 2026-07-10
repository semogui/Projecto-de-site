import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import type { Idioma, Nivel, ResultadoFinal } from '../types'
import { NIVEL_CONFIGS } from '../data/niveis'
import { IDIOMAS, carregarFraseDeNivel } from '../data/conteudoDitado'
import { criarEstadoInicial, reducerJogo } from './reducer'
import { calcularNovoNivel } from './adaptativo'
import { fraseCorreta } from './normalizar'
import { falarFrase, pararFala } from '../integration/tts'
import { tocarSomAcerto, tocarSomErro } from '../integration/sons'

const PAUSA_ENTRE_REPETICOES_MS = 550
const PAUSA_APOS_RESPOSTA_MS = 1100

function bcp47Do(idioma: Idioma): string {
  return IDIOMAS.find((i) => i.valor === idioma)?.bcp47 ?? 'en-US'
}

export function useJogoDitado(idioma: Idioma, nivelInicial: Nivel, totalFrases: number) {
  const [estado, dispatch] = useReducer(reducerJogo, undefined, () =>
    criarEstadoInicial(idioma, nivelInicial, totalFrases),
  )
  const [tempoRestanteMs, setTempoRestanteMs] = useState<number | null>(null)
  const [reproduzindoAudio, setReproduzindoAudio] = useState(false)
  const [resultadoFinal, setResultadoFinal] = useState<ResultadoFinal | null>(null)

  const avancarTimeoutRef = useRef<number | null>(null)
  const respondidoRef = useRef(false)
  const cancelarSequenciaRef = useRef(false)
  const jaIniciouRef = useRef(false)

  const config = NIVEL_CONFIGS[estado.nivelAtual]

  const limparTimersDeFrase = useCallback(() => {
    if (avancarTimeoutRef.current !== null) {
      window.clearTimeout(avancarTimeoutRef.current)
      avancarTimeoutRef.current = null
    }
    cancelarSequenciaRef.current = true
    pararFala()
  }, [])

  const carregarProximaFrase = useCallback(() => {
    const frase = carregarFraseDeNivel(idioma, estado.nivelAtual, estado.idsUsados)
    dispatch({ tipo: 'CARREGAR_FRASE', frase, agoraMs: Date.now() })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idioma, estado.nivelAtual, estado.idsUsados])

  // Carrega a primeira frase ao montar (guardado contra o duplo efeito do StrictMode em dev)
  useEffect(() => {
    if (jaIniciouRef.current) return
    jaIniciouRef.current = true
    carregarProximaFrase()
    return () => limparTimersDeFrase()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Sequencia de reproducao automatica ao carregar uma nova frase
  useEffect(() => {
    if (!estado.fraseAtual || estado.status !== 'tocando') return
    respondidoRef.current = false
    cancelarSequenciaRef.current = false
    const frase = estado.fraseAtual
    const bcp47 = bcp47Do(idioma)

    async function reproduzirSequencia() {
      setReproduzindoAudio(true)
      for (let i = 0; i < config.repeticoesAutomaticas; i += 1) {
        if (cancelarSequenciaRef.current) break
        await falarFrase(frase.texto, bcp47, config.velocidadeTTS)
        if (i > 0) dispatch({ tipo: 'REGISTRAR_REPETICAO_AUTOMATICA' })
        if (i < config.repeticoesAutomaticas - 1) {
          await new Promise((resolve) => setTimeout(resolve, PAUSA_ENTRE_REPETICOES_MS))
        }
      }
      setReproduzindoAudio(false)
      if (!cancelarSequenciaRef.current) {
        dispatch({ tipo: 'MARCAR_AGUARDANDO_INPUT' })
      }
    }

    void reproduzirSequencia()
    return () => {
      cancelarSequenciaRef.current = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado.fraseAtual, estado.status])

  const responder = useCallback(
    (correta: boolean) => {
      if (respondidoRef.current || estado.status === 'finalizado') return
      respondidoRef.current = true
      cancelarSequenciaRef.current = true
      pararFala()
      setTempoRestanteMs(null)

      const tempoGastoMs = Date.now() - estado.tempoInicioFraseMs
      const novoNivel = calcularNovoNivel(estado.nivelAtual, estado.streak, estado.errosSeguidos, correta)
      dispatch({
        tipo: 'RESPONDER',
        correta,
        tempoGastoMs,
        usouRepeticaoManual: estado.usosRepetirManualUsados > 0,
        novoNivel,
      })

      if (correta) tocarSomAcerto()
      else tocarSomErro()

      avancarTimeoutRef.current = window.setTimeout(() => {
        const proximoIndice = estado.indiceAtual + 1
        if (proximoIndice >= totalFrases) {
          dispatch({ tipo: 'FINALIZAR' })
        } else {
          carregarProximaFrase()
        }
      }, PAUSA_APOS_RESPOSTA_MS)
    },
    [estado, totalFrases, carregarProximaFrase],
  )

  // Cronometro visivel (intermediario/avancado)
  useEffect(() => {
    if (estado.status !== 'aguardandoInput' || config.tempoPorFrase === null) {
      setTempoRestanteMs(null)
      return
    }
    const totalMs = config.tempoPorFrase * 1000
    setTempoRestanteMs(totalMs)
    const intervalo = window.setInterval(() => {
      const restante = totalMs - (Date.now() - estado.tempoInicioFraseMs)
      if (restante <= 0) {
        setTempoRestanteMs(0)
        window.clearInterval(intervalo)
        responder(false)
      } else {
        setTempoRestanteMs(restante)
      }
    }, 100)
    return () => window.clearInterval(intervalo)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado.status, estado.fraseAtual, config.tempoPorFrase])

  const onInputChange = useCallback(
    (texto: string) => {
      if (estado.status !== 'aguardandoInput' && estado.status !== 'tocando') return
      dispatch({ tipo: 'ATUALIZAR_INPUT', texto })
      if (estado.fraseAtual && fraseCorreta(texto, estado.fraseAtual.texto)) {
        responder(true)
      }
    },
    [estado.status, estado.fraseAtual, responder],
  )

  const onRepetirManual = useCallback(() => {
    if (!estado.fraseAtual) return
    if (estado.usosRepetirManualUsados >= config.usosRepetirManual) return
    dispatch({ tipo: 'REGISTRAR_REPETICAO_MANUAL' })
    void falarFrase(estado.fraseAtual.texto, bcp47Do(idioma), config.velocidadeTTS)
  }, [estado.fraseAtual, estado.usosRepetirManualUsados, config.usosRepetirManual, config.velocidadeTTS, idioma])

  const onDesistirFrase = useCallback(() => {
    if (!estado.fraseAtual) return
    responder(fraseCorreta(estado.inputAtual, estado.fraseAtual.texto))
  }, [estado.fraseAtual, estado.inputAtual, responder])

  // Monta o resultado final quando o jogo termina
  useEffect(() => {
    if (estado.status !== 'finalizado' || resultadoFinal) return
    const tempos = estado.resultados.map((r) => r.tempoGastoMs)
    const tempoMedioMs = tempos.length > 0 ? tempos.reduce((a, b) => a + b, 0) / tempos.length : 0
    const pontosBase = estado.acertos * 100
    const bonusStreak = estado.melhorStreak * 15
    setResultadoFinal({
      totalFrases,
      acertos: estado.acertos,
      erros: estado.erros,
      tempoMedioMs,
      pontos: pontosBase + bonusStreak,
      melhorStreak: estado.melhorStreak,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado.status])

  return {
    estado,
    config,
    tempoRestanteMs,
    reproduzindoAudio,
    resultadoFinal,
    onInputChange,
    onRepetirManual,
    onDesistirFrase,
  }
}
