import type { Frase, Idioma, Nivel, ResultadoFrase } from '../types'

export type StatusJogo =
  | 'tocando'
  | 'aguardandoInput'
  | 'acertou'
  | 'errou'
  | 'finalizado'

export interface EstadoJogo {
  idioma: Idioma
  nivelBase: Nivel
  nivelAtual: Nivel
  totalFrases: number
  indiceAtual: number
  fraseAtual: Frase | null
  idsUsados: string[]
  inputAtual: string
  streak: number
  errosSeguidos: number
  melhorStreak: number
  acertos: number
  erros: number
  resultados: ResultadoFrase[]
  repeticoesAutomaticasFeitas: number
  usosRepetirManualUsados: number
  tempoInicioFraseMs: number
  status: StatusJogo
}

export type AcaoJogo =
  | { tipo: 'CARREGAR_FRASE'; frase: Frase | null; agoraMs: number }
  | { tipo: 'ATUALIZAR_INPUT'; texto: string }
  | { tipo: 'REGISTRAR_REPETICAO_AUTOMATICA' }
  | { tipo: 'REGISTRAR_REPETICAO_MANUAL' }
  | { tipo: 'MARCAR_AGUARDANDO_INPUT' }
  | {
      tipo: 'RESPONDER'
      correta: boolean
      tempoGastoMs: number
      usouRepeticaoManual: boolean
      novoNivel: Nivel
    }
  | { tipo: 'FINALIZAR' }
