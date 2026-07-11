# Jogo de Correção de Texto

Jogo interativo de arrastar-e-largar para praticar inglês (níveis CEFR A1–C2).
O texto aparece com palavras erradas sublinhadas; o jogador arrasta a palavra
certa do banco de palavras até à posição errada para a corrigir. É um site
estático (HTML + CSS + JS puro, sem build, sem dependências, sem backend).

## Ficheiros

| Ficheiro     | Responsabilidade |
|--------------|-------------------|
| `index.html` | Estrutura da página: cabeçalho, barra de níveis, cartão do jogo (vela/estatísticas, banco de palavras, texto), modal de vitória/derrota. |
| `style.css`  | Todo o visual: tema, animações da vela/chama/vento/fumo, e o layout responsivo (a página nunca faz scroll; só o texto/banco de palavras podem, em telemóveis muito pequenos, no nível mais difícil). |
| `data.js`    | Os 6 textos do jogo (A1 a C2). As palavras a corrigir estão marcadas com `**palavra**`. |
| `script.js`  | Toda a lógica: parsing do texto, drag-and-drop, vela/cronómetro, progressão de níveis, vitória/derrota. |

## Como funciona (lógica principal)

### 1. Configuração central (`SUPERADMIN_CONFIG` no topo de `script.js`)

Único sítio a editar para ajustar as regras do jogo:

```js
const SUPERADMIN_CONFIG = {
    exercisesToAdvance: 30,   // exercícios completados num nível para desbloquear o seguinte
    timedFromLevelIndex: 2,   // a partir daqui (0=A1,1=A2,2=B1,...) a vela é cronometrada
    graceSeconds: 60,         // segundos de espera antes de a vela começar a derreter
    secondsPerBlank: [null, null, 9, 8, 7, 6], // "combustível" por palavra, por nível
    comboWindowMs: 3000,      // janela para dois acertos seguidos contarem como combo
    comboBoostRatio: 0.12     // fração do tempo total devolvida à vela por combo
};
```

### 2. Texto com palavras erradas (não lacunas vazias)

`buildLevel()` lê o texto de `data.js`, extrai as palavras marcadas em
`answers`, e usa `sattoloShuffle()` — uma implementação do algoritmo de
Sattolo — para gerar uma permutação **sem pontos fixos**: cada lacuna mostra
a palavra certa de *outra* lacuna, nunca a sua própria. Por isso o texto
aparece logo com palavras erradas visíveis e sublinhadas, sem precisar de
conteúdo extra por nível.

### 3. Arrastar e largar

Implementado com **Pointer Events** (não a Drag and Drop API nativa do
HTML5), para funcionar de forma consistente em rato e ecrã tátil:

`onChipPointerDown` → `onPointerMove` (segue o dedo/cursor, destaca a lacuna
por baixo) → `onPointerUp` → `handleDrop()` (compara a palavra arrastada com
a resposta certa da lacuna).

### 4. A vela (indicador de tempo/tentativas)

- **A1 e A2**: a vela encolhe conforme as tentativas (`attemptsLeft`) se
  gastam — tentativas totais = nº de palavras × 2.
- **B1 em diante** (`isTimedLevel`): a vela passa a ser cronometrada em
  tempo real via `setInterval(tickTimer, 150)`. Fica acesa e cheia durante
  `graceSeconds` (60s), depois derrete a um ritmo proporcional ao número de
  palavras do texto e ao nível (`secondsPerBlank`).
- Cada tentativa errada dispara `triggerGust()` (a chama treme/inclina).
- Duas respostas certas seguidas em menos de `comboWindowMs` disparam
  `triggerComboBoost()`, que devolve tempo à vela (chama brilha, aparece um
  selo "+tempo!").
- Quando as tentativas ou o tempo se esgotam, `extinguishFlame()` apaga a
  chama (com fumo) antes de mostrar o modal de derrota.

### 5. Progressão de níveis

Guardada em `localStorage` (`text-correction-game-progress-v2`), como
`{ A1: 12, A2: 0, ... }` — o número de exercícios completados por nível.
`isLevelUnlocked(index)` bloqueia um nível até o anterior atingir
`exercisesToAdvance`. A barra de níveis mostra 🔒 e "bloqueado" nos níveis
por desbloquear.

### 6. Vitória / derrota

- `handleWin()`: guarda o progresso, mostra o modal com estatísticas, e
  oferece "Próximo nível →" só se já estiver desbloqueado.
- `handleLose()`: revela todas as lacunas por resolver, mostrando a palavra
  errada riscada → a palavra certa (`<span class="wrong-word">` →
  `<span class="right-word">`).

### 7. Layout responsivo (sem scroll da página)

`style.css` usa uma coluna flex com altura fixa ao ecrã (`100dvh`,
`overflow: hidden` no `body`), onde cada secção (cabeçalho, barra de níveis,
cartão do jogo) ocupa só o espaço que precisa. Tamanhos de fonte, espaços e
o tamanho da vela usam `clamp()` e media queries por altura/largura
(`max-height: 780px`, `640px`, `700px`, `560px`) para se adaptarem a
telemóvel, tablet e PC. Só o texto e o banco de palavras têm scroll
*interno* como último recurso — nunca a página em si — e isso só acontece
no nível mais difícil (C2) em ecrãs muito pequenos.

## Testar localmente

Não precisa de build nem de servidor: basta abrir `index.html` num browser,
ou correr um servidor estático simples, por exemplo:

```
python3 -m http.server 8000
```

e visitar `http://localhost:8000/`.

## Possíveis próximos passos

- Autenticação/perfis de utilizador para guardar progresso fora do
  `localStorage` (atualmente é só local ao browser/dispositivo).
- Mais textos por nível (atualmente há só 1 texto por nível; cada
  "exercício" é uma repetição desse mesmo texto, com o banco de palavras
  reembaralhado).
- Painel de administração para editar `SUPERADMIN_CONFIG` sem tocar no
  código (foi decidido não fazer isto nesta fase, ficou como constantes no
  código).
