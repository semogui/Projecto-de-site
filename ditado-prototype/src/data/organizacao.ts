import type { Idioma } from '../types'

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
const IDIOMAS_POR_ORGANIZACAO: Record<string, Idioma[]> = {
  'mock-org-001': ['en', 'es'],
}

const IDIOMA_OMISSAO: Idioma[] = ['en']

export function carregarIdiomasDaOrganizacao(organizationId: string): Idioma[] {
  return IDIOMAS_POR_ORGANIZACAO[organizationId] ?? IDIOMA_OMISSAO
}
