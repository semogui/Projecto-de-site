import './BarraTempo.css'

interface Props {
  tempoRestanteMs: number | null
  tempoTotalMs: number | null
}

export function BarraTempo({ tempoRestanteMs, tempoTotalMs }: Props) {
  if (tempoRestanteMs === null || tempoTotalMs === null) {
    return (
      <div className="barra-tempo barra-tempo-livre">
        <span>Sem cronómetro — escreve com calma</span>
      </div>
    )
  }

  const percentagem = Math.max(0, Math.min(100, (tempoRestanteMs / tempoTotalMs) * 100))
  const critico = percentagem < 25

  return (
    <div className="barra-tempo">
      <div
        className={`barra-tempo-preenchimento ${critico ? 'barra-tempo-critica' : ''}`}
        style={{ width: `${percentagem}%` }}
      />
      <span className="barra-tempo-rotulo">{(tempoRestanteMs / 1000).toFixed(1)}s</span>
    </div>
  )
}
