import './FeedbackCaracteres.css'

interface Props {
  esperado: string
  digitado: string
}

export function FeedbackCaracteres({ esperado, digitado }: Props) {
  const caracteresEsperados = esperado.split('')

  return (
    <div className="feedback-caracteres" aria-label="Comparação da digitação com a frase ouvida">
      {caracteresEsperados.map((caractere, indice) => {
        const digitadoNaPosicao = digitado[indice]
        let classe = 'char-pendente'
        if (digitadoNaPosicao !== undefined) {
          classe = digitadoNaPosicao === caractere ? 'char-certo' : 'char-errado'
        }
        const cursorAqui = indice === digitado.length
        return (
          <span key={indice} className={`char ${classe} ${cursorAqui ? 'char-cursor' : ''}`}>
            {caractere === ' ' ? ' ' : caractere}
          </span>
        )
      })}
      {digitado.length > caracteresEsperados.length && (
        <span className="char char-excedente">{digitado.slice(caracteresEsperados.length)}</span>
      )}
    </div>
  )
}
