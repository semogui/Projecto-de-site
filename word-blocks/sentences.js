/* Word Blocks — banco de frases por nível CEFR
 * Cada frase: id, words (ordem correta, tal como devem aparecer nos blocos),
 * translation (PT), grammar (explicação breve da estrutura),
 * acceptedOrders (opcional, outras ordens válidas), tag (assunto gramatical).
 */
const SENTENCE_BANK = {
  A1: {
    label: "A1 — Iniciante",
    color: "#4CAF50",
    sentences: [
      { id: "a1-1", words: ["I", "am", "a", "student."], translation: "Eu sou um estudante.", grammar: "Verbo 'to be' no presente: sujeito + am/is/are + complemento.", tag: "to be" },
      { id: "a1-2", words: ["She", "likes", "music."], translation: "Ela gosta de música.", grammar: "Presente simples: na 3ª pessoa do singular (she/he/it) o verbo recebe -s.", tag: "presente simples" },
      { id: "a1-3", words: ["They", "live", "in", "Angola."], translation: "Eles vivem em Angola.", grammar: "Ordem básica: sujeito + verbo + complemento de lugar (in + país).", tag: "presente simples" },
      { id: "a1-4", words: ["He", "is", "happy."], translation: "Ele está feliz.", grammar: "Verbo 'to be' + adjetivo para descrever um estado.", tag: "to be" },
      { id: "a1-5", words: ["We", "have", "a", "car."], translation: "Nós temos um carro.", grammar: "Verbo 'have' (ter) + artigo + substantivo.", tag: "presente simples" },
      { id: "a1-6", words: ["The", "cat", "is", "small."], translation: "O gato é pequeno.", grammar: "Artigo + substantivo + 'to be' + adjetivo.", tag: "to be" },
      { id: "a1-7", words: ["My", "name", "is", "Ana."], translation: "O meu nome é Ana.", grammar: "Pronome possessivo + substantivo + 'to be' + nome próprio.", tag: "to be" },
      { id: "a1-8", words: ["You", "are", "my", "friend."], translation: "Tu és meu amigo/a.", grammar: "Sujeito 'you' usa sempre 'are'.", tag: "to be" },
      { id: "a1-9", words: ["It", "is", "a", "book."], translation: "É um livro.", grammar: "'It' refere-se a objetos/animais e usa 'is'.", tag: "to be" },
      { id: "a1-10", words: ["I", "like", "pizza."], translation: "Eu gosto de pizza.", grammar: "Presente simples: sujeito + verbo + objeto.", tag: "presente simples" }
    ]
  },
  A2: {
    label: "A2 — Elementar",
    color: "#2196F3",
    sentences: [
      { id: "a2-1", words: ["Did", "you", "watch", "the", "movie?"], translation: "Viste o filme?", grammar: "Pergunta no passado: Did + sujeito + verbo no infinitivo?", tag: "pergunta / passado" },
      {
        id: "a2-2", words: ["I", "played", "football", "yesterday."],
        acceptedOrders: [["I", "played", "football", "yesterday."], ["Yesterday", "I", "played", "football."]],
        translation: "Eu joguei futebol ontem.", grammar: "Passado simples: verbo regular + -ed. O advérbio de tempo pode ir no fim ou no início da frase.", tag: "passado simples"
      },
      { id: "a2-3", words: ["She", "will", "travel", "tomorrow."], translation: "Ela vai viajar amanhã.", grammar: "Futuro com 'will': sujeito + will + verbo no infinitivo.", tag: "futuro" },
      { id: "a2-4", words: ["We", "are", "going", "to", "visit", "Paris."], translation: "Nós vamos visitar Paris.", grammar: "Futuro com 'going to': to be + going to + verbo, para planos.", tag: "futuro" },
      { id: "a2-5", words: ["He", "didn't", "finish", "his", "homework."], translation: "Ele não terminou o trabalho de casa.", grammar: "Negativa no passado: didn't + verbo no infinitivo.", tag: "passado simples" },
      { id: "a2-6", words: ["Where", "did", "you", "go", "last", "night?"], translation: "Onde foste ontem à noite?", grammar: "Pergunta com wh-word: Where + did + sujeito + verbo?", tag: "pergunta / passado" },
      { id: "a2-7", words: ["I", "will", "call", "you", "later."], translation: "Eu vou ligar-te mais tarde.", grammar: "Futuro com 'will' para decisões espontâneas.", tag: "futuro" },
      {
        id: "a2-8", words: ["They", "visited", "their", "grandparents", "last", "week."],
        translation: "Eles visitaram os avós na semana passada.", grammar: "Passado simples com expressão de tempo 'last week'.", tag: "passado simples"
      },
      { id: "a2-9", words: ["Did", "she", "finish", "her", "homework?"], translation: "Ela terminou o trabalho de casa?", grammar: "Pergunta no passado simples com 'did'.", tag: "pergunta / passado" },
      {
        id: "a2-10", words: ["We", "were", "at", "the", "beach", "yesterday."],
        acceptedOrders: [["We", "were", "at", "the", "beach", "yesterday."], ["Yesterday", "we", "were", "at", "the", "beach."]],
        translation: "Nós estávamos na praia ontem.", grammar: "Passado do verbo 'to be': were (we/you/they) / was (I/he/she/it).", tag: "passado simples"
      }
    ]
  },
  B1B2: {
    label: "B1/B2 — Intermédio",
    color: "#9C27B0",
    sentences: [
      {
        id: "b1-1", words: ["Although", "it", "was", "raining,", "we", "went", "for", "a", "walk."],
        acceptedOrders: [["Although", "it", "was", "raining,", "we", "went", "for", "a", "walk."], ["We", "went", "for", "a", "walk", "although", "it", "was", "raining."]],
        translation: "Embora estivesse a chover, fomos dar um passeio.", grammar: "Frase composta com 'although' (embora), ligando duas ideias opostas.", tag: "frase composta"
      },
      { id: "b1-2", words: ["She", "gave", "up", "smoking", "last", "year."], translation: "Ela deixou de fumar no ano passado.", grammar: "Phrasal verb 'give up' = desistir/deixar de fazer algo.", tag: "phrasal verb" },
      { id: "b1-3", words: ["He", "is", "used", "to", "working", "under", "pressure."], translation: "Ele está habituado a trabalhar sob pressão.", grammar: "Expressão 'be used to' + verbo com -ing = estar habituado a.", tag: "contexto profissional" },
      {
        id: "b1-4", words: ["If", "I", "have", "time,", "I", "will", "help", "you."],
        acceptedOrders: [["If", "I", "have", "time,", "I", "will", "help", "you."], ["I", "will", "help", "you", "if", "I", "have", "time."]],
        translation: "Se eu tiver tempo, vou ajudar-te.", grammar: "Condicional tipo 1: If + presente, ... will + infinitivo.", tag: "condicional"
      },
      { id: "b1-5", words: ["I", "look", "forward", "to", "meeting", "you."], translation: "Aguardo com expectativa conhecer-te.", grammar: "Expressão formal usada em e-mails profissionais: 'look forward to' + -ing.", tag: "contexto profissional" },
      { id: "b1-6", words: ["She", "broke", "the", "ice", "at", "the", "meeting."], translation: "Ela quebrou o gelo na reunião.", grammar: "Expressão idiomática 'break the ice' = descontrair um ambiente tenso.", tag: "expressão idiomática" },
      { id: "b1-7", words: ["They", "ran", "out", "of", "time", "during", "the", "presentation."], translation: "Eles ficaram sem tempo durante a apresentação.", grammar: "Phrasal verb 'run out of' = esgotar-se/acabar algo.", tag: "phrasal verb" },
      {
        id: "b1-8", words: ["Despite", "the", "difficulties,", "the", "team", "succeeded."],
        acceptedOrders: [["Despite", "the", "difficulties,", "the", "team", "succeeded."], ["The", "team", "succeeded", "despite", "the", "difficulties."]],
        translation: "Apesar das dificuldades, a equipa teve sucesso.", grammar: "'Despite' + substantivo, para contrastar ideias (mais formal que 'although').", tag: "frase composta"
      },
      { id: "b1-9", words: ["He", "has", "been", "working", "here", "for", "five", "years."], translation: "Ele trabalha aqui há cinco anos.", grammar: "Present perfect continuous: has/have been + verbo -ing + for/since.", tag: "present perfect" },
      { id: "b1-10", words: ["Once", "you", "finish", "the", "report,", "send", "it", "to", "me."], translation: "Assim que terminares o relatório, envia-mo.", grammar: "'Once' (assim que) introduz uma condição de tempo, comum em contexto profissional.", tag: "contexto profissional" }
    ]
  }
};

const LEVEL_ORDER = ["A1", "A2", "B1B2"];
