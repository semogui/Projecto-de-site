export type Idioma = 'en' | 'es'

export type Nivel = 'iniciante' | 'intermediario' | 'avancado'

export interface Frase {
  id: string
  idioma: Idioma
  nivel: Nivel
  texto: string
}

export interface NivelConfig {
  nivel: Nivel
  label: string
  velocidadeTTS: number
  repeticoesAutomaticas: number
  /** segundos por frase, null = sem cronometro / sem pressao */
  tempoPorFrase: number | null
  usosRepetirManual: number
}

/**
 * Perfil do aluno vindo da plataforma Destrava+.
 * 🔧 Substituir pela leitura real da coluna `nivel_aluno` (nome fictício) do perfil do aluno no Supabase.
 */
export interface PerfilAluno {
  studentId: string
  organizationId: string
  nome: string
  nivelAluno: Nivel
}

export interface ResultadoFrase {
  fraseId: string
  correta: boolean
  tempoGastoMs: number
  usouRepeticaoManual: boolean
}

export interface ResultadoFinal {
  totalFrases: number
  acertos: number
  erros: number
  tempoMedioMs: number
  pontos: number
  melhorStreak: number
}
