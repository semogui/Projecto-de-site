import { IDIOMAS, NIVEL_CONFIGS, ORDEM_NIVEIS, carregarIdiomasDaOrganizacao, carregarPerfilAluno } from './dados.js'
import { JogoDitado } from './jogo.js'
import { criarTecladoVirtual } from './teclado.js'
import { registrarPontuacaoJogo, montarParametrosPontuacao, tocarSomFimDeJogo } from './integracao.js'

const TOTAL_FRASES_POR_SESSAO = 6

const perfil = carregarPerfilAluno()
const idiomasDisponiveis = carregarIdiomasDaOrganizacao(perfil.organizationId)

const telaSelecao = document.getElementById('tela-selecao')
const telaJogo = document.getElementById('tela-jogo')
const telaResultado = document.getElementById('tela-resultado')

function mostrarTela(tela) {
  ;[telaSelecao, telaJogo, telaResultado].forEach((t) => {
    t.hidden = t !== tela
  })
}

// ---------------------------------------------------------------------
// Tela de seleção
// ---------------------------------------------------------------------

let idiomaSelecionado = idiomasDisponiveis[0]
let nivelSelecionado = perfil.nivelAluno

function renderSelecao() {
  document.getElementById('selecao-nome').textContent = perfil.nome
  document.getElementById('selecao-nivel-atual').textContent = NIVEL_CONFIGS[perfil.nivelAluno].label

  const opcoesIdioma = IDIOMAS.filter((i) => idiomasDisponiveis.includes(i.valor))
  const wrapOpcoes = document.getElementById('selecao-idioma-opcoes')
  const wrapFixo = document.getElementById('selecao-idioma-fixo')

  if (opcoesIdioma.length > 1) {
    wrapFixo.hidden = true
    wrapOpcoes.hidden = false
    wrapOpcoes.innerHTML = ''
    opcoesIdioma.forEach((opcao) => {
      const botao = document.createElement('button')
      botao.type = 'button'
      botao.className = `opcao ${idiomaSelecionado === opcao.valor ? 'opcao-ativa' : ''}`
      botao.textContent = opcao.label
      botao.addEventListener('click', () => {
        idiomaSelecionado = opcao.valor
        renderSelecao()
      })
      wrapOpcoes.appendChild(botao)
    })
  } else {
    wrapOpcoes.hidden = true
    wrapFixo.hidden = false
    document.getElementById('selecao-idioma-fixo-nome').textContent = opcoesIdioma[0]?.label ?? ''
  }

  const wrapNiveis = document.getElementById('selecao-nivel-opcoes')
  wrapNiveis.innerHTML = ''
  ORDEM_NIVEIS.forEach((n) => {
    const cfg = NIVEL_CONFIGS[n]
    const botao = document.createElement('button')
    botao.type = 'button'
    botao.className = `opcao opcao-nivel ${nivelSelecionado === n ? 'opcao-ativa' : ''}`
    botao.innerHTML = `
      <span class="opcao-nivel-titulo">${cfg.label}</span>
      <span class="opcao-nivel-detalhe">${cfg.velocidadeTTS}x · ${cfg.repeticoesAutomaticas}x áudio · ${
        cfg.tempoPorFrase ? `${cfg.tempoPorFrase}s` : 'sem cronómetro'
      }</span>
    `
    botao.addEventListener('click', () => {
      nivelSelecionado = n
      renderSelecao()
    })
    wrapNiveis.appendChild(botao)
  })
}

document.getElementById('botao-comecar').addEventListener('click', () => {
  iniciarJogo(idiomaSelecionado, nivelSelecionado)
})

renderSelecao()

// ---------------------------------------------------------------------
// Tela de jogo
// ---------------------------------------------------------------------

const inputEl = document.getElementById('jogo-input')
const feedbackEl = document.getElementById('jogo-feedback')
const barraTempoEl = document.getElementById('jogo-barra-tempo')
const mensagemResultadoEl = document.getElementById('jogo-mensagem-resultado')
const indicadorAudioEl = document.getElementById('jogo-indicador-audio')
const contadorFraseEl = document.getElementById('jogo-contador-frase')
const progressoPreenchimentoEl = document.getElementById('jogo-progresso-preenchimento')
const badgeNivelEl = document.getElementById('jogo-badge-nivel')
const streakEl = document.getElementById('jogo-streak')
const streakValorEl = document.getElementById('jogo-streak-valor')
const botaoRepetirEl = document.getElementById('jogo-botao-repetir')
const botaoDesistirEl = document.getElementById('jogo-botao-desistir')
const tecladoContainer = document.getElementById('teclado-virtual')

let jogoAtual = null
let teclado = null
let indiceAnterior = -1
let resultadoTratado = false

function renderFeedback(esperado, digitado) {
  if (digitado.length === 0) {
    feedbackEl.classList.add('feedback-vazio')
    feedbackEl.textContent = 'A aguardar a tua escrita…'
    return
  }
  feedbackEl.classList.remove('feedback-vazio')
  feedbackEl.textContent = ''
  digitado.split('').forEach((caractere, indice) => {
    const span = document.createElement('span')
    const classe = caractere === esperado[indice] ? 'char-certo' : 'char-errado'
    span.className = `char ${classe}`
    span.textContent = caractere === ' ' ? ' ' : caractere
    feedbackEl.appendChild(span)
  })
  const cursor = document.createElement('span')
  cursor.className = 'char-cursor'
  feedbackEl.appendChild(cursor)
}

function renderBarraTempo(tempoRestanteMs, tempoTotalMs) {
  if (tempoRestanteMs === null || tempoTotalMs === null) {
    barraTempoEl.textContent = 'Sem cronómetro — escreve com calma'
    return
  }
  const percentagem = Math.max(0, Math.min(100, (tempoRestanteMs / tempoTotalMs) * 100))
  const critico = percentagem < 25
  barraTempoEl.textContent = ''
  const preenchimento = document.createElement('div')
  preenchimento.className = `barra-tempo-preenchimento ${critico ? 'barra-tempo-critica' : ''}`
  preenchimento.style.width = `${percentagem}%`
  const rotulo = document.createElement('span')
  rotulo.className = 'barra-tempo-rotulo'
  rotulo.textContent = `${(tempoRestanteMs / 1000).toFixed(1)}s`
  barraTempoEl.appendChild(preenchimento)
  barraTempoEl.appendChild(rotulo)
}

function iniciarJogo(idioma, nivelInicial) {
  resultadoTratado = false
  indiceAnterior = -1
  mostrarTela(telaJogo)

  teclado = criarTecladoVirtual(tecladoContainer, {
    idioma,
    onInserirCaractere: (c) => jogoAtual?.onInputChange(inputEl.value + c),
    onBackspace: () => jogoAtual?.onInputChange(inputEl.value.slice(0, -1)),
  })

  inputEl.value = ''
  inputEl.oninput = (evento) => jogoAtual?.onInputChange(evento.target.value)
  botaoRepetirEl.onclick = () => jogoAtual?.onRepetirManual()
  botaoDesistirEl.onclick = () => jogoAtual?.onDesistirFrase()

  jogoAtual = new JogoDitado({
    idioma,
    nivelInicial,
    totalFrases: TOTAL_FRASES_POR_SESSAO,
    onMudar: atualizarTelaJogo,
  })
}

function atualizarTelaJogo({ estado, config, tempoRestanteMs, reproduzindoAudio, resultadoFinal }) {
  if (estado.indiceAtual !== indiceAnterior) {
    indiceAnterior = estado.indiceAtual
    inputEl.value = ''
    inputEl.focus()
  } else if (inputEl.value !== estado.inputAtual) {
    inputEl.value = estado.inputAtual
  }

  contadorFraseEl.textContent = `Frase ${Math.min(estado.indiceAtual + 1, estado.totalFrases)} de ${estado.totalFrases}`
  const acabouFrase = estado.status === 'acertou' || estado.status === 'errou'
  const progresso = ((estado.indiceAtual + (acabouFrase ? 1 : 0)) / estado.totalFrases) * 100
  progressoPreenchimentoEl.style.width = `${progresso}%`

  badgeNivelEl.textContent = NIVEL_CONFIGS[estado.nivelAtual].label
  streakValorEl.textContent = estado.streak
  streakEl.classList.toggle('streak-em-chamas', estado.streak >= 3)
  streakEl.querySelector('.streak-icone').textContent = estado.streak >= 3 ? '🔥' : '✨'

  renderBarraTempo(tempoRestanteMs, config.tempoPorFrase ? config.tempoPorFrase * 1000 : null)

  indicadorAudioEl.classList.toggle('indicador-audio-ativo', reproduzindoAudio)
  indicadorAudioEl.textContent = reproduzindoAudio
    ? '🔊 A tocar o áudio…'
    : '🎧 Ouve a frase e escreve exatamente o que ouviste'

  renderFeedback(estado.fraseAtual?.texto ?? '', estado.inputAtual)

  if (estado.status === 'acertou') {
    mensagemResultadoEl.hidden = false
    mensagemResultadoEl.className = 'mensagem-resultado mensagem-acerto'
    mensagemResultadoEl.textContent = 'Certo! ✅'
  } else if (estado.status === 'errou') {
    mensagemResultadoEl.hidden = false
    mensagemResultadoEl.className = 'mensagem-resultado mensagem-erro'
    mensagemResultadoEl.innerHTML = `Não foi desta vez. Era: <strong>${estado.fraseAtual?.texto ?? ''}</strong>`
  } else {
    mensagemResultadoEl.hidden = true
  }

  const inputDesabilitado = estado.status === 'acertou' || estado.status === 'errou' || estado.status === 'finalizado'
  inputEl.disabled = inputDesabilitado
  teclado?.definirDesabilitado(inputDesabilitado)

  const podeRepetir = estado.usosRepetirManualUsados < config.usosRepetirManual
  botaoRepetirEl.disabled = !podeRepetir || inputDesabilitado
  botaoRepetirEl.textContent = `🔁 Repetir áudio (${Math.max(config.usosRepetirManual - estado.usosRepetirManualUsados, 0)} restantes)`
  botaoDesistirEl.disabled = inputDesabilitado

  if (resultadoFinal && !resultadoTratado) {
    resultadoTratado = true
    finalizarJogo(resultadoFinal)
  }
}

// ---------------------------------------------------------------------
// Tela de resultado
// ---------------------------------------------------------------------

function finalizarJogo(resultado) {
  jogoAtual?.destruir()
  teclado?.destruir()
  jogoAtual = null
  teclado = null

  mostrarTela(telaResultado)
  tocarSomFimDeJogo()

  const precisao = resultado.totalFrases > 0 ? Math.round((resultado.acertos / resultado.totalFrases) * 100) : 0

  document.getElementById('resultado-titulo').textContent =
    precisao >= 80 ? 'Excelente trabalho! 🎉' : precisao >= 50 ? 'Bom progresso! 💪' : 'Continua a praticar! 📚'
  document.getElementById('resultado-acertos').textContent = resultado.acertos
  document.getElementById('resultado-erros').textContent = resultado.erros
  document.getElementById('resultado-precisao').textContent = `${precisao}%`
  document.getElementById('resultado-tempo-medio').textContent = `${(resultado.tempoMedioMs / 1000).toFixed(1)}s`
  document.getElementById('resultado-streak').textContent = `🔥 ${resultado.melhorStreak}`
  document.getElementById('resultado-pontos').textContent = `+${resultado.pontos} XP`

  const estadoEnvioEl = document.getElementById('resultado-estado-envio')
  estadoEnvioEl.textContent = 'A guardar a tua pontuação…'

  const params = montarParametrosPontuacao(perfil.organizationId, perfil.studentId, resultado)
  registrarPontuacaoJogo(params)
    .then(() => {
      estadoEnvioEl.textContent = '✅ Pontuação registada na tua conta Destrava+.'
    })
    .catch(() => {
      estadoEnvioEl.textContent = '⚠️ Não foi possível registar a pontuação agora.'
    })
}

document.getElementById('botao-jogar-novamente').addEventListener('click', () => {
  renderSelecao()
  mostrarTela(telaSelecao)
})
