export function normalizarEspacos(texto) {
  return texto.trim().replace(/\s+/g, ' ')
}

export function fraseCorreta(digitado, esperado) {
  return normalizarEspacos(digitado) === normalizarEspacos(esperado)
}
