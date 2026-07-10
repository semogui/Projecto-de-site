import type { Nivel } from '../types'
import { subirNivel, descerNivel } from '../data/niveis'

const STREAK_PARA_SUBIR = 3
const ERROS_PARA_DESCER = 2

/**
 * Sistema adaptativo tipo "streak": 3 acertos seguidos sobem de nível,
 * 2 erros seguidos descem de nível. Usado para reforçar o nível oficial
 * do aluno (🔧 `nivel_aluno`) apenas durante a sessão de jogo.
 */
export function calcularNovoNivel(
  nivelAtual: Nivel,
  streakAtual: number,
  errosSeguidosAtual: number,
  correta: boolean,
): Nivel {
  if (correta) {
    const novoStreak = streakAtual + 1
    if (novoStreak > 0 && novoStreak % STREAK_PARA_SUBIR === 0) {
      return subirNivel(nivelAtual)
    }
    return nivelAtual
  }
  const novosErrosSeguidos = errosSeguidosAtual + 1
  if (novosErrosSeguidos >= ERROS_PARA_DESCER) {
    return descerNivel(nivelAtual)
  }
  return nivelAtual
}
