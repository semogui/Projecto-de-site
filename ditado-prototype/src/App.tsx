import { useState } from 'react'
import type { Idioma, Nivel, ResultadoFinal } from './types'
import { carregarPerfilAluno } from './data/perfilAluno'
import { carregarIdiomasDaOrganizacao } from './data/organizacao'
import { LevelSelectScreen } from './screens/LevelSelectScreen'
import { GameScreen } from './screens/GameScreen'
import { ResultScreen } from './screens/ResultScreen'

const TOTAL_FRASES_POR_SESSAO = 6

type Tela =
  | { nome: 'selecao' }
  | { nome: 'jogo'; idioma: Idioma; nivel: Nivel }
  | { nome: 'resultado'; resultado: ResultadoFinal }

function App() {
  const perfil = carregarPerfilAluno()
  const idiomasDisponiveis = carregarIdiomasDaOrganizacao(perfil.organizationId)
  const [tela, setTela] = useState<Tela>({ nome: 'selecao' })

  if (tela.nome === 'jogo') {
    return (
      <GameScreen
        idioma={tela.idioma}
        nivelInicial={tela.nivel}
        totalFrases={TOTAL_FRASES_POR_SESSAO}
        onFinalizar={(resultado) => setTela({ nome: 'resultado', resultado })}
      />
    )
  }

  if (tela.nome === 'resultado') {
    return (
      <ResultScreen
        perfil={perfil}
        resultado={tela.resultado}
        onJogarNovamente={() => setTela({ nome: 'selecao' })}
      />
    )
  }

  return (
    <LevelSelectScreen
      perfil={perfil}
      idiomasDisponiveis={idiomasDisponiveis}
      onIniciar={(idioma, nivel) => setTela({ nome: 'jogo', idioma, nivel })}
    />
  )
}

export default App
