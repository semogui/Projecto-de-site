import { useEffect, useState } from 'react'
import type { Idioma } from '../types'
import './VirtualKeyboard.css'

interface Props {
  idioma: Idioma
  desabilitado: boolean
  onInserirCaractere: (caractere: string) => void
  onBackspace: () => void
}

const LINHA_1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p']
const LINHA_2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l']
const LINHA_3 = ['z', 'x', 'c', 'v', 'b', 'n', 'm']
const EXTRA_ES = ['ñ', '¿', '¡']
const PONTUACAO = [',', '.', '?', '!']

export function VirtualKeyboard({ idioma, desabilitado, onInserirCaractere, onBackspace }: Props) {
  const [shiftAtivo, setShiftAtivo] = useState(true)
  const [teclaFisicaAtiva, setTeclaFisicaAtiva] = useState<string | null>(null)

  useEffect(() => {
    function aoPressionar(evento: KeyboardEvent) {
      const tecla = evento.key.toLowerCase()
      setTeclaFisicaAtiva(tecla)
    }
    function aoSoltar() {
      setTeclaFisicaAtiva(null)
    }
    window.addEventListener('keydown', aoPressionar)
    window.addEventListener('keyup', aoSoltar)
    return () => {
      window.removeEventListener('keydown', aoPressionar)
      window.removeEventListener('keyup', aoSoltar)
    }
  }, [])

  function aplicarCaso(letra: string): string {
    return shiftAtivo ? letra.toUpperCase() : letra
  }

  function handleLetra(letra: string) {
    if (desabilitado) return
    onInserirCaractere(aplicarCaso(letra))
    setShiftAtivo(false)
  }

  function handleSimbolo(simbolo: string) {
    if (desabilitado) return
    onInserirCaractere(simbolo)
  }

  function renderTecla(letra: string) {
    const ativa = teclaFisicaAtiva === letra
    return (
      <button
        key={letra}
        type="button"
        data-tecla={letra}
        className={`tecla ${ativa ? 'tecla-ativa' : ''}`}
        onClick={() => handleLetra(letra)}
        disabled={desabilitado}
      >
        {aplicarCaso(letra)}
      </button>
    )
  }

  return (
    <div className={`teclado-virtual ${desabilitado ? 'teclado-desabilitado' : ''}`}>
      <div className="linha-teclado">{LINHA_1.map(renderTecla)}</div>
      <div className="linha-teclado">
        <div className="espacador-meia" />
        {LINHA_2.map(renderTecla)}
        <div className="espacador-meia" />
      </div>
      <div className="linha-teclado">
        <button
          type="button"
          className={`tecla tecla-especial ${shiftAtivo ? 'tecla-shift-ativa' : ''}`}
          onClick={() => setShiftAtivo((v) => !v)}
          disabled={desabilitado}
        >
          ⇧
        </button>
        {LINHA_3.map(renderTecla)}
        <button
          type="button"
          data-tecla="backspace"
          className={`tecla tecla-especial ${teclaFisicaAtiva === 'backspace' ? 'tecla-ativa' : ''}`}
          onClick={() => !desabilitado && onBackspace()}
          disabled={desabilitado}
        >
          ⌫
        </button>
      </div>
      <div className="linha-teclado">
        {idioma === 'es' && EXTRA_ES.map((simbolo) => (
          <button
            key={simbolo}
            type="button"
            className="tecla tecla-simbolo"
            onClick={() => handleSimbolo(simbolo)}
            disabled={desabilitado}
          >
            {simbolo}
          </button>
        ))}
        <button
          type="button"
          data-tecla=" "
          className={`tecla tecla-espaco ${teclaFisicaAtiva === ' ' ? 'tecla-ativa' : ''}`}
          onClick={() => handleSimbolo(' ')}
          disabled={desabilitado}
        >
          espaço
        </button>
        {PONTUACAO.map((simbolo) => (
          <button
            key={simbolo}
            type="button"
            className="tecla tecla-simbolo"
            onClick={() => handleSimbolo(simbolo)}
            disabled={desabilitado}
          >
            {simbolo}
          </button>
        ))}
      </div>
    </div>
  )
}
