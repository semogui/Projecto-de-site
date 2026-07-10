import './FeedbackCaracteres.css'

interface Props {
  esperado: string
  digitado: string
}

/**
 * Mostra apenas o que o aluno já escreveu, comparado carácter a carácter
 * com a frase ouvida. Nunca revela a frase esperada com antecedência —
 * o exercício é de audição e escrita, não de leitura.
 */
export function FeedbackCaracteres({ esperado, digitado }: Props) {
  if (digitado.length === 0) {
    return (
      <div className="feedback-caracteres feedback-vazio" aria-label="Ainda não escreveste nada">
        A aguardar a tua escrita…
      </div>
    )
  }

  return (
    <div className="feedback-caracteres" aria-label="A tua escrita, comparada com o que ouviste">
      {digitado.split('').map((caractere, indice) => {
        const classe = caractere === esperado[indice] ? 'char-certo' : 'char-errado'
        return (
          <span key={indice} className={`char ${classe}`}>
            {caractere === ' ' ? ' ' : caractere}
          </span>
        )
      })}
      <span className="char-cursor" />
    </div>
  )
}
