import type { PerfilAluno } from '../types'

/**
 * 🔧 Mock do perfil do aluno na plataforma Destrava+.
 * Em produção, substituir por um select real ao perfil do aluno autenticado
 * (coluna `nivel_aluno` fictícia) via Supabase.
 */
export function carregarPerfilAluno(): PerfilAluno {
  return {
    studentId: 'mock-student-001',
    organizationId: 'mock-org-001',
    nome: 'Aluno(a) Destrava+',
    nivelAluno: 'intermediario',
  }
}
