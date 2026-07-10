// Catálogo de idiomas suportados pela plataforma (o super admin escolhe entre estes).
export const IDIOMAS = [
  { valor: 'en', label: 'Inglês', bcp47: 'en-US' },
  { valor: 'es', label: 'Espanhol', bcp47: 'es-ES' },
]

export function bcp47Do(idioma) {
  return IDIOMAS.find((i) => i.valor === idioma)?.bcp47 ?? 'en-US'
}

export const NIVEL_CONFIGS = {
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

export const ORDEM_NIVEIS = ['iniciante', 'intermediario', 'avancado']

export function subirNivel(atual) {
  const idx = ORDEM_NIVEIS.indexOf(atual)
  return ORDEM_NIVEIS[Math.min(idx + 1, ORDEM_NIVEIS.length - 1)]
}

export function descerNivel(atual) {
  const idx = ORDEM_NIVEIS.indexOf(atual)
  return ORDEM_NIVEIS[Math.max(idx - 1, 0)]
}

/**
 * 🔧 Mock da tabela `conteudo_ditado` (nome fictício).
 * Em produção, substituir por um select real filtrando idioma + nivel.
 */
const CONTEUDO_DITADO = [
  // Inglês - iniciante
  { id: 'en-ini-1', idioma: 'en', nivel: 'iniciante', texto: 'I like coffee.' },
  { id: 'en-ini-2', idioma: 'en', nivel: 'iniciante', texto: 'She has a small dog.' },
  { id: 'en-ini-3', idioma: 'en', nivel: 'iniciante', texto: 'We are going home.' },
  { id: 'en-ini-4', idioma: 'en', nivel: 'iniciante', texto: 'The book is on the table.' },
  { id: 'en-ini-5', idioma: 'en', nivel: 'iniciante', texto: 'He plays soccer on Sundays.' },
  { id: 'en-ini-6', idioma: 'en', nivel: 'iniciante', texto: 'My sister lives in Lisbon.' },

  // Inglês - intermediário
  { id: 'en-int-1', idioma: 'en', nivel: 'intermediario', texto: 'Could you send me the report before lunch?' },
  { id: 'en-int-2', idioma: 'en', nivel: 'intermediario', texto: 'They have been studying English for two years.' },
  { id: 'en-int-3', idioma: 'en', nivel: 'intermediario', texto: 'The weather changed suddenly last night.' },
  { id: 'en-int-4', idioma: 'en', nivel: 'intermediario', texto: 'I would rather stay home than go out tonight.' },
  { id: 'en-int-5', idioma: 'en', nivel: 'intermediario', texto: 'Our flight was delayed because of the storm.' },
  { id: 'en-int-6', idioma: 'en', nivel: 'intermediario', texto: 'She decided to change careers last year.' },

  // Inglês - avançado
  { id: 'en-avc-1', idioma: 'en', nivel: 'avancado', texto: 'Despite the setbacks, the team delivered the project on time.' },
  { id: 'en-avc-2', idioma: 'en', nivel: 'avancado', texto: 'Had we known earlier, we would have changed our strategy.' },
  { id: 'en-avc-3', idioma: 'en', nivel: 'avancado', texto: 'The negotiations collapsed after weeks of intense discussion.' },
  { id: 'en-avc-4', idioma: 'en', nivel: 'avancado', texto: 'It is imperative that every stakeholder reviews the proposal.' },
  { id: 'en-avc-5', idioma: 'en', nivel: 'avancado', texto: 'Not only did she finish first, but she also broke the record.' },
  { id: 'en-avc-6', idioma: 'en', nivel: 'avancado', texto: 'The committee reconvened to reassess the budget shortfall.' },

  // Espanhol - iniciante
  { id: 'es-ini-1', idioma: 'es', nivel: 'iniciante', texto: 'Me gusta el café.' },
  { id: 'es-ini-2', idioma: 'es', nivel: 'iniciante', texto: 'Ella tiene un perro pequeño.' },
  { id: 'es-ini-3', idioma: 'es', nivel: 'iniciante', texto: 'Vamos a casa.' },
  { id: 'es-ini-4', idioma: 'es', nivel: 'iniciante', texto: 'El libro está en la mesa.' },
  { id: 'es-ini-5', idioma: 'es', nivel: 'iniciante', texto: 'Él juega fútbol los domingos.' },
  { id: 'es-ini-6', idioma: 'es', nivel: 'iniciante', texto: 'Mi hermana vive en Lisboa.' },

  // Espanhol - intermediário
  { id: 'es-int-1', idioma: 'es', nivel: 'intermediario', texto: '¿Podrías enviarme el informe antes del almuerzo?' },
  { id: 'es-int-2', idioma: 'es', nivel: 'intermediario', texto: 'Llevan dos años estudiando español.' },
  { id: 'es-int-3', idioma: 'es', nivel: 'intermediario', texto: 'El clima cambió de repente anoche.' },
  { id: 'es-int-4', idioma: 'es', nivel: 'intermediario', texto: 'Prefiero quedarme en casa esta noche.' },
  { id: 'es-int-5', idioma: 'es', nivel: 'intermediario', texto: 'Nuestro vuelo se retrasó por la tormenta.' },
  { id: 'es-int-6', idioma: 'es', nivel: 'intermediario', texto: 'Ella decidió cambiar de carrera el año pasado.' },

  // Espanhol - avançado
  { id: 'es-avc-1', idioma: 'es', nivel: 'avancado', texto: 'A pesar de los contratiempos, el equipo entregó el proyecto a tiempo.' },
  { id: 'es-avc-2', idioma: 'es', nivel: 'avancado', texto: 'Si lo hubiéramos sabido antes, habríamos cambiado de estrategia.' },
  { id: 'es-avc-3', idioma: 'es', nivel: 'avancado', texto: 'Las negociaciones colapsaron tras semanas de intensa discusión.' },
  { id: 'es-avc-4', idioma: 'es', nivel: 'avancado', texto: 'Es imprescindible que cada parte interesada revise la propuesta.' },
  { id: 'es-avc-5', idioma: 'es', nivel: 'avancado', texto: 'No solo terminó primera, sino que también rompió el récord.' },
  { id: 'es-avc-6', idioma: 'es', nivel: 'avancado', texto: 'El comité se reunió de nuevo para reevaluar el déficit presupuestario.' },
]

export function carregarFraseDeNivel(idioma, nivel, excluirIds) {
  const candidatas = CONTEUDO_DITADO.filter(
    (f) => f.idioma === idioma && f.nivel === nivel && !excluirIds.includes(f.id),
  )
  if (candidatas.length === 0) return null
  return candidatas[Math.floor(Math.random() * candidatas.length)]
}

/**
 * 🔧 Mock da configuração de idiomas por organização (nome fictício de
 * tabela: `organizacoes_idiomas` / `configuracao_idiomas_organizacao`).
 *
 * O super admin da plataforma define, por organização, quais idiomas
 * ficam disponíveis (uma organização pode ter apenas um idioma, ou
 * partilhar vários). O aluno nunca escolhe um idioma livremente — ele
 * herda sempre este conjunto, através da organização/gerente onde está
 * matriculado.
 */
const IDIOMAS_POR_ORGANIZACAO = {
  'mock-org-001': ['en', 'es'],
}
const IDIOMA_OMISSAO = ['en']

export function carregarIdiomasDaOrganizacao(organizationId) {
  return IDIOMAS_POR_ORGANIZACAO[organizationId] ?? IDIOMA_OMISSAO
}

/**
 * 🔧 Mock do perfil do aluno na plataforma Destrava+.
 * Em produção, substituir pelo perfil real do aluno autenticado
 * (coluna `nivel_aluno` fictícia) via Supabase.
 */
export function carregarPerfilAluno() {
  return {
    studentId: 'mock-student-001',
    organizationId: 'mock-org-001',
    nome: 'Aluno(a) Destrava+',
    nivelAluno: 'intermediario',
  }
}
