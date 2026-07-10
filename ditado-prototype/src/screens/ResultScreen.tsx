import { useEffect, useRef, useState } from 'react'
import type { PerfilAluno, ResultadoFinal } from '../types'
import { registrarPontuacaoJogo, montarParametrosPontuacao } from '../integration/pontuacao'
import { tocarSomFimDeJogo } from '../integration/sons'
import './ResultScreen.css'

interface Props {
  perfil: PerfilAluno
  resultado: ResultadoFinal
  onJogarNovamente: () => void
}

export function ResultScreen({ perfil, resultado, onJogarNovamente }: Props) {
  const [estadoEnvio, setEstadoEnvio] = useState<'enviando' | 'enviado' | 'erro'>('enviando')
  const jaEnviouRef = useRef(false)

  useEffect(() => {
    if (jaEnviouRef.current) return
    jaEnviouRef.current = true
    tocarSomFimDeJogo()
    const params = montarParametrosPontuacao(perfil.organizationId, perfil.studentId, resultado)
    registrarPontuacaoJogo(params)
      .then(() => setEstadoEnvio('enviado'))
      .catch(() => setEstadoEnvio('erro'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const precisao = resultado.totalFrases > 0 ? Math.round((resultado.acertos / resultado.totalFrases) * 100) : 0

  return (
    <div className="tela-resultado">
      <div className="cartao-resultado">
        <p className="rotulo-menu">Ditado concluído</p>
        <h1>{precisao >= 80 ? 'Excelente trabalho! 🎉' : precisao >= 50 ? 'Bom progresso! 💪' : 'Continua a praticar! 📚'}</h1>

        <div className="grelha-estatisticas">
          <div className="estatistica">
            <span className="estatistica-valor estatistica-sucesso">{resultado.acertos}</span>
            <span className="estatistica-rotulo">Acertos</span>
          </div>
          <div className="estatistica">
            <span className="estatistica-valor estatistica-erro">{resultado.erros}</span>
            <span className="estatistica-rotulo">Erros</span>
          </div>
          <div className="estatistica">
            <span className="estatistica-valor">{precisao}%</span>
            <span className="estatistica-rotulo">Precisão</span>
          </div>
          <div className="estatistica">
            <span className="estatistica-valor">{(resultado.tempoMedioMs / 1000).toFixed(1)}s</span>
            <span className="estatistica-rotulo">Tempo médio/frase</span>
          </div>
          <div className="estatistica">
            <span className="estatistica-valor">🔥 {resultado.melhorStreak}</span>
            <span className="estatistica-rotulo">Melhor streak</span>
          </div>
          <div className="estatistica">
            <span className="estatistica-valor estatistica-xp">+{resultado.pontos} XP</span>
            <span className="estatistica-rotulo">Pontos ganhos</span>
          </div>
        </div>

        <p className="estado-envio">
          {estadoEnvio === 'enviando' && 'A guardar a tua pontuação…'}
          {estadoEnvio === 'enviado' && '✅ Pontuação registada na tua conta Destrava+.'}
          {estadoEnvio === 'erro' && '⚠️ Não foi possível registar a pontuação agora.'}
        </p>

        <button type="button" className="botao-iniciar" onClick={onJogarNovamente}>
          Jogar novamente
        </button>
      </div>
    </div>
  )
}
