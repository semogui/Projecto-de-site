import type { Nivel, NivelConfig } from '../types'

export const NIVEL_CONFIGS: Record<Nivel, NivelConfig> = {
  iniciante: {
    nivel: 'iniciante',
    label: 'Iniciante',
    velocidadeTTS: 0.7,
    repeticoesAutomaticas: 3,
    tempoPorFrase: null,
    usosRepetirManual: 5,
  },
  intermediario: {
    nivel: 'intermediario',
    label: 'Intermediário',
    velocidadeTTS: 1,
    repeticoesAutomaticas: 2,
    tempoPorFrase: 25,
    usosRepetirManual: 2,
  },
  avancado: {
    nivel: 'avancado',
    label: 'Avançado',
    velocidadeTTS: 1.25,
    repeticoesAutomaticas: 1,
    tempoPorFrase: 12,
    usosRepetirManual: 1,
  },
}

export const ORDEM_NIVEIS: Nivel[] = ['iniciante', 'intermediario', 'avancado']

export function subirNivel(atual: Nivel): Nivel {
  const idx = ORDEM_NIVEIS.indexOf(atual)
  return ORDEM_NIVEIS[Math.min(idx + 1, ORDEM_NIVEIS.length - 1)]
}

export function descerNivel(atual: Nivel): Nivel {
  const idx = ORDEM_NIVEIS.indexOf(atual)
  return ORDEM_NIVEIS[Math.max(idx - 1, 0)]
}
