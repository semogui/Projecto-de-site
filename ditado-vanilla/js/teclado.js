const LINHA_1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p']
const LINHA_2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l']
const LINHA_3 = ['z', 'x', 'c', 'v', 'b', 'n', 'm']
const EXTRA_ES = ['ñ', '¿', '¡']
const PONTUACAO = [',', '.', '?', '!']

/**
 * Constrói o teclado virtual dentro de `container` e devolve
 * { destruir, definirDesabilitado } para controlo pelo chamador.
 */
export function criarTecladoVirtual(container, { idioma, onInserirCaractere, onBackspace }) {
  let shiftAtivo = true
  let desabilitado = false
  const teclasLetra = new Map()

  container.innerHTML = ''
  container.classList.add('teclado-virtual')

  function criarBotaoLetra(letra) {
    const botao = document.createElement('button')
    botao.type = 'button'
    botao.className = 'tecla'
    botao.dataset.tecla = letra
    botao.textContent = shiftAtivo ? letra.toUpperCase() : letra
    botao.addEventListener('click', () => {
      if (desabilitado) return
      onInserirCaractere(shiftAtivo ? letra.toUpperCase() : letra)
      shiftAtivo = false
      atualizarTextosLetras()
      botaoShift.classList.remove('tecla-shift-ativa')
    })
    teclasLetra.set(letra, botao)
    return botao
  }

  function atualizarTextosLetras() {
    teclasLetra.forEach((botao, letra) => {
      botao.textContent = shiftAtivo ? letra.toUpperCase() : letra
    })
  }

  function criarBotaoSimbolo(simbolo, classeExtra) {
    const botao = document.createElement('button')
    botao.type = 'button'
    botao.className = `tecla ${classeExtra ?? ''}`
    botao.textContent = simbolo
    botao.addEventListener('click', () => {
      if (desabilitado) return
      onInserirCaractere(simbolo)
    })
    return botao
  }

  const linha1 = document.createElement('div')
  linha1.className = 'linha-teclado'
  LINHA_1.forEach((l) => linha1.appendChild(criarBotaoLetra(l)))

  const linha2 = document.createElement('div')
  linha2.className = 'linha-teclado'
  const espacador1 = document.createElement('div')
  espacador1.className = 'espacador-meia'
  const espacador2 = document.createElement('div')
  espacador2.className = 'espacador-meia'
  linha2.appendChild(espacador1)
  LINHA_2.forEach((l) => linha2.appendChild(criarBotaoLetra(l)))
  linha2.appendChild(espacador2)

  const linha3 = document.createElement('div')
  linha3.className = 'linha-teclado'
  const botaoShift = document.createElement('button')
  botaoShift.type = 'button'
  botaoShift.className = 'tecla tecla-especial tecla-shift-ativa'
  botaoShift.textContent = '⇧'
  botaoShift.addEventListener('click', () => {
    if (desabilitado) return
    shiftAtivo = !shiftAtivo
    botaoShift.classList.toggle('tecla-shift-ativa', shiftAtivo)
    atualizarTextosLetras()
  })
  linha3.appendChild(botaoShift)
  LINHA_3.forEach((l) => linha3.appendChild(criarBotaoLetra(l)))
  const botaoBackspace = document.createElement('button')
  botaoBackspace.type = 'button'
  botaoBackspace.dataset.tecla = 'backspace'
  botaoBackspace.className = 'tecla tecla-especial'
  botaoBackspace.textContent = '⌫'
  botaoBackspace.addEventListener('click', () => {
    if (!desabilitado) onBackspace()
  })
  linha3.appendChild(botaoBackspace)

  const linha4 = document.createElement('div')
  linha4.className = 'linha-teclado'
  if (idioma === 'es') {
    EXTRA_ES.forEach((s) => linha4.appendChild(criarBotaoSimbolo(s, 'tecla-simbolo')))
  }
  const botaoEspaco = document.createElement('button')
  botaoEspaco.type = 'button'
  botaoEspaco.dataset.tecla = ' '
  botaoEspaco.className = 'tecla tecla-espaco'
  botaoEspaco.textContent = 'espaço'
  botaoEspaco.addEventListener('click', () => {
    if (!desabilitado) onInserirCaractere(' ')
  })
  linha4.appendChild(botaoEspaco)
  PONTUACAO.forEach((s) => linha4.appendChild(criarBotaoSimbolo(s, 'tecla-simbolo')))

  container.append(linha1, linha2, linha3, linha4)

  function aoPressionarFisico(evento) {
    const tecla = evento.key.toLowerCase()
    const elemento = container.querySelector(`[data-tecla="${CSS.escape(tecla)}"]`)
    elemento?.classList.add('tecla-ativa')
  }
  function aoSoltarFisico(evento) {
    const tecla = evento.key.toLowerCase()
    const elemento = container.querySelector(`[data-tecla="${CSS.escape(tecla)}"]`)
    elemento?.classList.remove('tecla-ativa')
  }
  window.addEventListener('keydown', aoPressionarFisico)
  window.addEventListener('keyup', aoSoltarFisico)

  function definirDesabilitado(valor) {
    desabilitado = valor
    container.classList.toggle('teclado-desabilitado', valor)
    container.querySelectorAll('button').forEach((botao) => {
      botao.disabled = valor
    })
  }

  function destruir() {
    window.removeEventListener('keydown', aoPressionarFisico)
    window.removeEventListener('keyup', aoSoltarFisico)
    container.innerHTML = ''
  }

  return { destruir, definirDesabilitado }
}
