/**
 * Normaliza espaços para comparação de digitação, mas preserva
 * maiúsculas/minúsculas e pontuação — o aluno deve digitar exatamente o que ouviu.
 */
export function normalizarEspacos(texto: string): string {
  return texto.trim().replace(/\s+/g, ' ')
}

export function fraseCorreta(digitado: string, esperado: string): boolean {
  return normalizarEspacos(digitado) === normalizarEspacos(esperado)
}
