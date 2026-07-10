import { useEffect, useRef } from 'react'
import type { Idioma, Nivel, ResultadoFinal } from '../types'
import { NIVEL_CONFIGS } from '../data/niveis'
import { useJogoDitado } from '../game/useJogoDitado'
import { VirtualKeyboard } from '../components/VirtualKeyboard'
import { FeedbackCaracteres } from '../components/FeedbackCaracteres'
import { BarraTempo } from '../components/BarraTempo'
import { StreakCounter } from '../components/StreakCounter'
import './GameScreen.css'

interface Props {
  idioma: Idioma
  nivelInicial: Nivel
  totalFrases: number
  onFinalizar: (resultado: ResultadoFinal) => void
}

export function GameScreen({ idioma, nivelInicial, totalFrases, onFinalizar }: Props) {
  const { estado, config, tempoRestanteMs, reproduzindoAudio, resultadoFinal, onInputChange, onRepetirManual, onDesistirFrase } =
    useJogoDitado(idioma, nivelInicial, totalFrases)

  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [estado.indiceAtual])

  useEffect(() => {
    if (resultadoFinal) onFinalizar(resultadoFinal)
  }, [resultadoFinal, onFinalizar])

  const podeRepetir = estado.usosRepetirManualUsados < config.usosRepetirManual
  const inputDesabilitado = estado.status === 'acertou' || estado.status === 'errou' || estado.status === 'finalizado'
  const progresso = ((estado.indiceAtual + (estado.status === 'acertou' || estado.status === 'errou' ? 1 : 0)) / totalFrases) * 100

  return (
    <div className="tela-jogo">
      <header className="cabecalho-jogo">
        <div className="progresso-jogo">
          <span>
            Frase {Math.min(estado.indiceAtual + 1, totalFrases)} de {totalFrases}
          </span>
          <div className="barra-progresso">
            <div className="barra-progresso-preenchimento" style={{ width: `${progresso}%` }} />
          </div>
        </div>
        <div className="badges-jogo">
          <span className="badge-nivel">{NIVEL_CONFIGS[estado.nivelAtual].label}</span>
          <StreakCounter streak={estado.streak} />
        </div>
      </header>

      <BarraTempo tempoRestanteMs={tempoRestanteMs} tempoTotalMs={config.tempoPorFrase ? config.tempoPorFrase * 1000 : null} />

      <main className="area-jogo">
        <div className={`indicador-audio ${reproduzindoAudio ? 'indicador-audio-ativo' : ''}`}>
          {reproduzindoAudio ? '🔊 A tocar o áudio…' : '🎧 Ouve a frase e escreve exatamente o que ouviste'}
        </div>

        <FeedbackCaracteres esperado={estado.fraseAtual?.texto ?? ''} digitado={estado.inputAtual} />

        {estado.status === 'acertou' && <p className="mensagem-resultado mensagem-acerto">Certo! ✅</p>}
        {estado.status === 'errou' && (
          <p className="mensagem-resultado mensagem-erro">
            Não foi desta vez. Era: <strong>{estado.fraseAtual?.texto}</strong>
          </p>
        )}

        <input
          ref={inputRef}
          type="text"
          className="input-ditado"
          value={estado.inputAtual}
          onChange={(evento) => onInputChange(evento.target.value)}
          disabled={inputDesabilitado}
          placeholder="Escreve aqui o que ouviste…"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
        />

        <div className="acoes-jogo">
          <button type="button" className="botao-secundario" onClick={onRepetirManual} disabled={!podeRepetir || inputDesabilitado}>
            🔁 Repetir áudio ({Math.max(config.usosRepetirManual - estado.usosRepetirManualUsados, 0)} restantes)
          </button>
          <button type="button" className="botao-secundario" onClick={onDesistirFrase} disabled={inputDesabilitado}>
            Confirmar / pular frase
          </button>
        </div>

        <VirtualKeyboard
          idioma={idioma}
          desabilitado={inputDesabilitado}
          onInserirCaractere={(caractere) => onInputChange(estado.inputAtual + caractere)}
          onBackspace={() => onInputChange(estado.inputAtual.slice(0, -1))}
        />
      </main>
    </div>
  )
}
