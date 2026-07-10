import type { ResultadoFinal } from '../types'

interface RegistrarPontuacaoJogoParams {
  _organization_id: string
  _student_id: string
  _modulo: string
  _pontos: number
  _acertos: number
  _erros: number
}

/**
 * 🔧 Stub da RPC real `registrar_pontuacao_jogo` (nome fictício) do sistema
 * de pontuação já existente na plataforma Destrava+.
 *
 * Em produção, substituir o corpo desta função por algo como:
 *
 *   const { data, error } = await supabase.rpc('registrar_pontuacao_jogo', params)
 *   if (error) throw error
 *   return data
 */
export async function registrarPontuacaoJogo(params: RegistrarPontuacaoJogoParams): Promise<{ success: boolean }> {
  console.log('[MOCK RPC] registrar_pontuacao_jogo', params)
  await new Promise((resolve) => setTimeout(resolve, 300))
  return { success: true }
}

export function montarParametrosPontuacao(
  organizationId: string,
  studentId: string,
  resultado: ResultadoFinal,
): RegistrarPontuacaoJogoParams {
  return {
    _organization_id: organizationId,
    _student_id: studentId,
    _modulo: 'ditado',
    _pontos: resultado.pontos,
    _acertos: resultado.acertos,
    _erros: resultado.erros,
  }
}
