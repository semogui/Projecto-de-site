# Word Blocks — Protótipo de Jogo Educativo

Jogo de arrastar/tocar blocos de palavras para construir frases em inglês, organizado por **nível CEFR** (A1, A2, B1/B2) e por **temas** dentro de cada nível. Construído em **HTML + CSS + JavaScript puro (vanilla)**, sem frameworks nem build tools — corre diretamente no navegador.

Este documento descreve a lógica técnica do protótipo para que outra pessoa/equipa possa continuar o desenvolvimento (ex: ligar a um backend real, adicionar autenticação, etc.).

---

## 1. Estrutura de ficheiros

```
word-blocks/
├── index.html      # Estrutura da página (todos os ecrãs e modais)
├── style.css        # Estilos (design responsivo, mobile-first)
├── sentences.js      # Banco de dados de frases (built-in), por nível/tema
├── script.js         # Toda a lógica do jogo (motor, estado, admin, etc.)
└── README.md          # Este documento
```

Não há dependências externas, build step, nem package.json — basta abrir `index.html` num navegador (ou hospedar os 4 ficheiros num servidor estático).

---

## 2. Modelo de dados (`sentences.js`)

```js
const SENTENCE_BANK = {
  A1: {
    label: "A1 — Iniciante",
    color: "#4CAF50",
    themes: [
      {
        id: "a1-quotidiano",
        name: "Vida Quotidiana",
        active: true,
        sentences: [
          {
            id: "a1-q-1",
            words: ["I", "am", "a", "student."],   // ordem correta = blocos
            translation: "Eu sou um estudante.",     // tradução PT mostrada como objetivo
            grammar: "Verbo 'to be' no presente...",  // explicação gramatical no feedback
            tag: "to be",                             // etiqueta mostrada no feedback de sucesso
            acceptedOrders: [ [...], [...] ]           // opcional: outras ordens válidas
          },
          ...
        ]
      },
      { id: "a1-familia", name: "Família e Amigos", active: true, sentences: [...] }
    ]
  },
  A2: { ... },
  B1B2: { ... }
};

const LEVEL_ORDER = ["A1", "A2", "B1B2"];
```

- Cada **nível** tem um array de **temas**.
- Cada **tema** tem um array de **frases**.
- `acceptedOrders` permite mais do que uma ordem de palavras correta (ex: advérbio de tempo no início ou no fim da frase). A validação é feita por comparação **normalizada** (minúsculas, sem pontuação) — ver `normalize()` em `script.js`.

> **Nota:** os IDs de frases devem ser únicos em todo o ficheiro (são usados como chave para guardar estrelas/progresso).

---

## 3. Conteúdo gerado pelo admin (`script.js`)

Além do conteúdo "de fábrica" em `sentences.js`, existe um **painel de administração** (botão 🛠️ Admin) que permite, sem tocar em código:

- Criar novos **temas** dentro de um nível.
- Adicionar/remover **frases** a temas criados pelo admin.
- Ativar/desativar **qualquer tema** (incluindo os de fábrica) — só temas ativos aparecem aos estudantes.

Este conteúdo extra é guardado em `localStorage`, separado do ficheiro `sentences.js`, na chave:

```js
localStorage["wordBlocksAdminContent_v1"] = {
  A1: {
    customThemes: [ { id, name, active, sentences: [...], custom: true } ],
    overrides: { "a1-quotidiano": false }   // liga/desliga temas de fábrica
  },
  A2: { customThemes: [...], overrides: {...} },
  B1B2: { customThemes: [...], overrides: {...} }
}
```

A função `getAllThemes(lvl)` em `script.js` faz o **merge** entre os temas de fábrica (com os `overrides` aplicados) e os `customThemes` do admin, e `getActiveThemes(lvl)` filtra só os ativos — é isto que o ecrã de seleção de tema usa.

**Limitação atual (protótipo):** não há autenticação — qualquer pessoa que abra o botão "Admin" pode editar o conteúdo local desse navegador. Para produção, isto precisa de:
1. Mover o conteúdo para uma base de dados / API.
2. Proteger o painel de admin com login e permissões (ex: só professores).
3. Sincronizar entre dispositivos (atualmente cada navegador tem a sua própria cópia em `localStorage`).

---

## 4. Fluxo de navegação (ecrãs)

```
#level-select  →  #theme-select  →  #game-screen
   (nível)          (tema)            (jogar frase a frase)
```

- `showLevelSelect()` — mostra os cartões de nível (A1/A2/B1B2), com progresso agregado.
- `showThemeSelect(lvl)` — mostra os temas ativos desse nível.
- `startTheme(lvl, theme)` — inicia a sequência de frases desse tema (`state.order`), chama `loadPhase()`.
- `loadPhase()` — carrega a frase atual (`state.sentence`), embaralha as palavras em blocos (`renderBlocks()`).
- No fim do tema → `themeComplete()` → modal de conclusão → repetir tema ou escolher outro tema.

O botão "🔀 Nível" no cabeçalho chama `showLevelSelect()` a qualquer momento (exceto durante o **Modo Mestre**, ver secção 6).

---

## 5. Mecânica de arrastar/tocar (Pointer Events)

Implementado sem bibliotecas, usando a API nativa **Pointer Events** (funciona com rato e touch):

- `pointerdown` num bloco → guarda a posição inicial, mas **não** inicia logo o arrasto.
- `pointermove` → só ao ultrapassar um limiar de `TAP_THRESHOLD = 8px` é que o bloco "descola" e passa a seguir o dedo/cursor (`beginDrag()`), com um placeholder a indicar onde vai encaixar.
- `pointerup`:
  - Se chegou a arrastar → solta o bloco na posição do placeholder (zona de construção ou de blocos disponíveis).
  - Se **não** ultrapassou o limiar (foi um toque/clique simples) → `tapMoveBlock()`: move o bloco para a outra zona (bank → build, ou build → bank), sem precisar de arrastar.

Isto dá duas formas de jogar equivalentes: arrastar (drag-and-drop clássico) ou tocar/clicar (mais fácil em ecrãs pequenos).

---

## 6. Pontuação, combo e "Modo Mestre"

- **Estrelas por frase:** 3 estrelas se acertar à primeira tentativa, 2 se acertar em até 3 tentativas, 1 caso contrário.
- **Combo:** conta sequências de acertos **à primeira tentativa**; quebra-se com qualquer erro. O multiplicador de pontos cresce com o combo (até um teto).
- **Pontuação base por nível:** A1 = 10, A2 = 15, B1/B2 = 20 pontos, multiplicado pelo combo.

### Modo Mestre (cronómetro)

Ao ativar a caixa "⏱ Modo Mestre":
1. Aparece um **modal de confirmação próprio** (`showConfirm()`, não `window.confirm()` — ver nota abaixo) a avisar que não será possível desativar até terminar o tema.
2. Se confirmado: a caixa fica marcada e **desativada** (`disabled = true`), o cronómetro (45s por frase) arranca, e o botão "🔀 Nível" também fica desativado — não é possível abandonar o tema.
3. Ao terminar o tema (`themeComplete()`), tudo é destravado automaticamente (`endMasterMode()`) e é atribuída a medalha "🔒 Modo Mestre".

> **Nota técnica importante:** o protótipo usa um **modal HTML próprio** (`#modal-confirm`) em vez de `window.confirm()`/`window.alert()`. Isto porque, quando a página corre dentro de um `<iframe>` restrito (como acontece nas pré-visualizações "Artifact" do Claude), os diálogos nativos do browser costumam ser bloqueados pela sandbox do iframe, e o clique parecia "não fazer nada". Ao reimplementar num projeto novo (ex: React/Vue), recomenda-se manter este padrão (modal próprio) em vez de `confirm()`/`alert()` nativos, por ser mais fiável em qualquer contexto de embed.

---

## 7. Persistência (localStorage)

| Chave | Conteúdo |
|---|---|
| `wordBlocksProgress_v1` | Progresso do estudante: pontuação, melhor combo, estrelas por frase (`{ [sentenceId]: 0-3 }`), conquistas desbloqueadas, histórico das últimas 30 frases respondidas. |
| `wordBlocksAdminContent_v1` | Temas/frases criados pelo admin + overrides de ativação dos temas de fábrica (ver secção 3). |

Ambas são objetos JSON simples. Não há backend — tudo fica no navegador do utilizador. Para uma versão multi-dispositivo/multi-utilizador, estas duas estruturas são o ponto de partida óbvio para desenhar o schema de uma API/base de dados (ex.: tabela `student_progress`, tabela `themes`, tabela `sentences`).

---

## 8. Conquistas (achievements)

Definidas em `ACHIEVEMENTS` (`script.js`), verificadas em `checkAchievements()` após cada resposta correta e em `checkLevelMastery()` no fim de um tema. Exemplos: primeira frase completa, 3 estrelas numa frase, combos de 5/10, "mestre" de um nível (todas as frases de todos os temas ativos desse nível respondidas pelo menos uma vez), e a medalha de Modo Mestre.

---

## 9. Ranking

O painel "🏆 Ranking" mostra uma lista **de demonstração** (nomes fictícios + a pontuação real do jogador atual), claramente identificada como dados de exemplo. Não há ranking real entre estudantes porque não há backend — isto é o ponto de extensão mais óbvio para uma versão ligada a uma plataforma (ex: endpoint `GET /ranking?turma=X`).

---

## 10. Limitações conhecidas / próximos passos sugeridos

Este é um **protótipo funcional**, pensado para validar a mecânica e a experiência antes de investir num backend. Pontos a considerar numa próxima fase:

1. **Backend real** para guardar progresso, conteúdo e ranking de forma partilhada (hoje é só `localStorage`, por navegador).
2. **Autenticação** de estudante/professor/admin (hoje qualquer pessoa acede ao painel Admin).
3. **Painel do professor** para acompanhar progresso, dificuldades e desempenho de uma turma (mencionado no pedido original, ainda não implementado — precisa de backend).
4. **Validação/geração de frases mais avançada** (hoje a "aceitação de estruturas alternativas" é manual via `acceptedOrders`; podia evoluir para deteção automática de reordenações válidas).
5. **Nível C1** e outros temas adicionais (a estrutura já suporta isto — basta adicionar mais temas/frases).
6. **Testes automatizados** (o protótipo foi validado manualmente com Playwright durante o desenvolvimento, mas não há suite de testes no repositório).

---

## 11. Como correr localmente

Não precisa de instalação:

```bash
# a partir da pasta word-blocks/
python3 -m http.server 8000
# abrir http://localhost:8000/index.html
```

Ou simplesmente abrir `index.html` diretamente no navegador (funciona em `file://` também, incluindo o `localStorage`).
