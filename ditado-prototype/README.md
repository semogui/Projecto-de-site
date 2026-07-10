# Ditado (Destrava+) — protótipo

Protótipo standalone do jogo de ditado por áudio para o menu "Ditado" da Destrava+.

## Rodar localmente

```bash
npm install
npm run dev
```

## Fluxo

`Seleção de idioma/nível` → `Jogo` (áudio + teclado virtual + input + feedback letra-a-letra + cronómetro adaptativo) → `Resultado final` (acertos, precisão, tempo médio, streak, XP).

## Stack

React + TypeScript + Vite. TTS via Web Speech API (`src/integration/tts.ts`). Estado do jogo em `useReducer` (`src/game`).

## 🔧 Nomes fictícios a substituir antes de integrar com o Supabase real

| Ficheiro | Nome fictício | Substituir por |
|---|---|---|
| `src/data/perfilAluno.ts` | coluna `nivel_aluno` | coluna real de nível do aluno |
| `src/data/conteudoDitado.ts` | tabela `conteudo_ditado` | tabela real de frases/conteúdo |
| `src/integration/pontuacao.ts` | RPC `registrar_pontuacao_jogo` | RPC real de pontuação |
| `src/integration/pontuacao.ts` | `_organization_id`, `_student_id`, `_modulo`, `_pontos`, `_acertos`, `_erros` | parâmetros reais da RPC |

Todos os pontos de integração real estão isolados na pasta `src/integration/` e nos mocks de `src/data/`, para facilitar a troca por chamadas reais ao Supabase.
