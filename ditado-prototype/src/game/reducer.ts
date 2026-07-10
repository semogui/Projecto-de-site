import type { AcaoJogo, EstadoJogo } from './tipos'
import type { Idioma, Nivel } from '../types'

export function criarEstadoInicial(idioma: Idioma, nivelInicial: Nivel, totalFrases: number): EstadoJogo {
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

export function reducerJogo(estado: EstadoJogo, acao: AcaoJogo): EstadoJogo {
  switch (acao.tipo) {
    case 'CARREGAR_FRASE':
      return {
        ...estado,
        indiceAtual: estado.indiceAtual + 1,
        fraseAtual: acao.frase,
        idsUsados: acao.frase ? [...estado.idsUsados, acao.frase.id] : estado.idsUsados,
        inputAtual: '',
        repeticoesAutomaticasFeitas: 0,
        usosRepetirManualUsados: 0,
        tempoInicioFraseMs: acao.agoraMs,
        status: acao.frase ? 'tocando' : 'finalizado',
      }
    case 'ATUALIZAR_INPUT':
      return { ...estado, inputAtual: acao.texto }
    case 'REGISTRAR_REPETICAO_AUTOMATICA':
      return { ...estado, repeticoesAutomaticasFeitas: estado.repeticoesAutomaticasFeitas + 1 }
    case 'REGISTRAR_REPETICAO_MANUAL':
      return { ...estado, usosRepetirManualUsados: estado.usosRepetirManualUsados + 1 }
    case 'MARCAR_AGUARDANDO_INPUT':
      return { ...estado, status: 'aguardandoInput' }
    case 'RESPONDER': {
      const novoStreak = acao.correta ? estado.streak + 1 : 0
      const novosErrosSeguidos = acao.correta ? 0 : estado.errosSeguidos + 1
      const resultado = {
        fraseId: estado.fraseAtual?.id ?? '',
        correta: acao.correta,
        tempoGastoMs: acao.tempoGastoMs,
        usouRepeticaoManual: acao.usouRepeticaoManual,
      }
      return {
        ...estado,
        status: acao.correta ? 'acertou' : 'errou',
        streak: novoStreak,
        errosSeguidos: novosErrosSeguidos,
        melhorStreak: Math.max(estado.melhorStreak, novoStreak),
        acertos: estado.acertos + (acao.correta ? 1 : 0),
        erros: estado.erros + (acao.correta ? 0 : 1),
        resultados: [...estado.resultados, resultado],
        nivelAtual: acao.novoNivel,
      }
    }
    case 'FINALIZAR':
      return { ...estado, status: 'finalizado' }
    default:
      return estado
  }
}
