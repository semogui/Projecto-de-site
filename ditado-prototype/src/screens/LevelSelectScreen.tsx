import { useState } from 'react'
import type { Idioma, Nivel, PerfilAluno } from '../types'
import { IDIOMAS } from '../data/conteudoDitado'
import { NIVEL_CONFIGS, ORDEM_NIVEIS } from '../data/niveis'
import './LevelSelectScreen.css'

interface Props {
  perfil: PerfilAluno
  idiomasDisponiveis: Idioma[]
  onIniciar: (idioma: Idioma, nivel: Nivel) => void
}

export function LevelSelectScreen({ perfil, idiomasDisponiveis, onIniciar }: Props) {
  const opcoesIdioma = IDIOMAS.filter((opcao) => idiomasDisponiveis.includes(opcao.valor))
  const [idioma, setIdioma] = useState<Idioma>(idiomasDisponiveis[0])
  const [nivel, setNivel] = useState<Nivel>(perfil.nivelAluno)

  return (
    <div className="tela-selecao">
      <div className="cartao-selecao">
        <p className="rotulo-menu">Menu · Ditado</p>
        <h1>Escolhe o teu nível</h1>
        <p className="subtitulo">
          Olá, {perfil.nome}. O teu nível atual na plataforma é{' '}
          <strong>{NIVEL_CONFIGS[perfil.nivelAluno].label}</strong>, mas podes ajustar antes de começar.
        </p>

        <section className="grupo-selecao">
          <h2>Idioma</h2>
          {opcoesIdioma.length > 1 ? (
            <div className="opcoes">
              {opcoesIdioma.map((opcao) => (
                <button
                  key={opcao.valor}
                  type="button"
                  className={`opcao ${idioma === opcao.valor ? 'opcao-ativa' : ''}`}
                  onClick={() => setIdioma(opcao.valor)}
                >
                  {opcao.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="idioma-fixo">
              <span className="idioma-fixo-nome">{opcoesIdioma[0]?.label}</span>
              <span className="idioma-fixo-nota">definido pela tua organização</span>
            </div>
          )}
        </section>

        <section className="grupo-selecao">
          <h2>Nível</h2>
          <div className="opcoes">
            {ORDEM_NIVEIS.map((n) => {
              const cfg = NIVEL_CONFIGS[n]
              return (
                <button
                  key={n}
                  type="button"
                  className={`opcao opcao-nivel ${nivel === n ? 'opcao-ativa' : ''}`}
                  onClick={() => setNivel(n)}
                >
                  <span className="opcao-nivel-titulo">{cfg.label}</span>
                  <span className="opcao-nivel-detalhe">
                    {cfg.velocidadeTTS}x · {cfg.repeticoesAutomaticas}x áudio ·{' '}
                    {cfg.tempoPorFrase ? `${cfg.tempoPorFrase}s` : 'sem cronómetro'}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <button type="button" className="botao-iniciar" onClick={() => onIniciar(idioma, nivel)}>
          Começar ditado
        </button>

        <p className="nota-adaptativo">
          O nível ajusta-se automaticamente durante o jogo: 3 acertos seguidos sobem de nível, 2 erros seguidos
          descem.
        </p>
      </div>
    </div>
  )
}
