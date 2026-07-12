/* Word Blocks — banco de frases por nível CEFR, organizado em temas.
 * Cada nível pode ter vários temas (built-in ou criados pelo admin).
 * Tema: { id, name, active, sentences: [...] }
 * Frase: id, words (ordem correta), translation (PT), grammar (explicação breve),
 * acceptedOrders (opcional, outras ordens válidas), tag (assunto gramatical).
 */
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
          { id: "a1-q-1", words: ["I", "am", "a", "student."], translation: "Eu sou um estudante.", grammar: "Verbo 'to be' no presente: sujeito + am/is/are + complemento.", tag: "to be" },
          { id: "a1-q-2", words: ["She", "likes", "music."], translation: "Ela gosta de música.", grammar: "Presente simples: na 3ª pessoa do singular (she/he/it) o verbo recebe -s.", tag: "presente simples" },
          { id: "a1-q-3", words: ["They", "live", "in", "Angola."], translation: "Eles vivem em Angola.", grammar: "Ordem básica: sujeito + verbo + complemento de lugar (in + país).", tag: "presente simples" },
          { id: "a1-q-4", words: ["He", "is", "happy."], translation: "Ele está feliz.", grammar: "Verbo 'to be' + adjetivo para descrever um estado.", tag: "to be" },
          { id: "a1-q-5", words: ["We", "have", "a", "car."], translation: "Nós temos um carro.", grammar: "Verbo 'have' (ter) + artigo + substantivo.", tag: "presente simples" },
          { id: "a1-q-6", words: ["The", "cat", "is", "small."], translation: "O gato é pequeno.", grammar: "Artigo + substantivo + 'to be' + adjetivo.", tag: "to be" },
          { id: "a1-q-7", words: ["My", "name", "is", "Ana."], translation: "O meu nome é Ana.", grammar: "Pronome possessivo + substantivo + 'to be' + nome próprio.", tag: "to be" },
          { id: "a1-q-8", words: ["You", "are", "my", "friend."], translation: "Tu és meu amigo/a.", grammar: "Sujeito 'you' usa sempre 'are'.", tag: "to be" },
          { id: "a1-q-9", words: ["It", "is", "a", "book."], translation: "É um livro.", grammar: "'It' refere-se a objetos/animais e usa 'is'.", tag: "to be" },
          { id: "a1-q-10", words: ["I", "like", "pizza."], translation: "Eu gosto de pizza.", grammar: "Presente simples: sujeito + verbo + objeto.", tag: "presente simples" }
        ]
      },
      {
        id: "a1-familia",
        name: "Família e Amigos",
        active: true,
        sentences: [
          { id: "a1-f-1", words: ["This", "is", "my", "brother."], translation: "Este é o meu irmão.", grammar: "'This is' para apresentar alguém + pronome possessivo.", tag: "to be" },
          { id: "a1-f-2", words: ["My", "mother", "is", "a", "teacher."], translation: "A minha mãe é professora.", grammar: "Pronome possessivo + substantivo + 'to be' + profissão.", tag: "to be" },
          { id: "a1-f-3", words: ["We", "are", "a", "big", "family."], translation: "Somos uma família grande.", grammar: "Sujeito 'we' + 'are' + adjetivo antes do substantivo.", tag: "to be" },
          { id: "a1-f-4", words: ["He", "has", "two", "sisters."], translation: "Ele tem duas irmãs.", grammar: "Presente simples com 'has' (3ª pessoa de 'have').", tag: "presente simples" },
          { id: "a1-f-5", words: ["Our", "dog", "is", "friendly."], translation: "O nosso cão é amigável.", grammar: "Pronome possessivo 'our' + substantivo + 'to be' + adjetivo.", tag: "to be" },
          { id: "a1-f-6", words: ["They", "love", "pizza."], translation: "Eles adoram pizza.", grammar: "Presente simples: sujeito no plural + verbo sem -s.", tag: "presente simples" }
        ]
      }
    ]
  },
  A2: {
    label: "A2 — Elementar",
    color: "#2196F3",
    themes: [
      {
        id: "a2-rotina",
        name: "Rotina e Passado",
        active: true,
        sentences: [
          { id: "a2-r-1", words: ["Did", "you", "watch", "the", "movie?"], translation: "Viste o filme?", grammar: "Pergunta no passado: Did + sujeito + verbo no infinitivo?", tag: "pergunta / passado" },
          {
            id: "a2-r-2", words: ["I", "played", "football", "yesterday."],
            acceptedOrders: [["I", "played", "football", "yesterday."], ["Yesterday", "I", "played", "football."]],
            translation: "Eu joguei futebol ontem.", grammar: "Passado simples: verbo regular + -ed. O advérbio de tempo pode ir no fim ou no início da frase.", tag: "passado simples"
          },
          { id: "a2-r-3", words: ["She", "will", "travel", "tomorrow."], translation: "Ela vai viajar amanhã.", grammar: "Futuro com 'will': sujeito + will + verbo no infinitivo.", tag: "futuro" },
          { id: "a2-r-4", words: ["He", "didn't", "finish", "his", "homework."], translation: "Ele não terminou o trabalho de casa.", grammar: "Negativa no passado: didn't + verbo no infinitivo.", tag: "passado simples" },
          { id: "a2-r-5", words: ["Where", "did", "you", "go", "last", "night?"], translation: "Onde foste ontem à noite?", grammar: "Pergunta com wh-word: Where + did + sujeito + verbo?", tag: "pergunta / passado" },
          { id: "a2-r-6", words: ["I", "will", "call", "you", "later."], translation: "Eu vou ligar-te mais tarde.", grammar: "Futuro com 'will' para decisões espontâneas.", tag: "futuro" },
          {
            id: "a2-r-7", words: ["They", "visited", "their", "grandparents", "last", "week."],
            translation: "Eles visitaram os avós na semana passada.", grammar: "Passado simples com expressão de tempo 'last week'.", tag: "passado simples"
          },
          { id: "a2-r-8", words: ["Did", "she", "finish", "her", "homework?"], translation: "Ela terminou o trabalho de casa?", grammar: "Pergunta no passado simples com 'did'.", tag: "pergunta / passado" },
          {
            id: "a2-r-9", words: ["We", "were", "at", "the", "beach", "yesterday."],
            acceptedOrders: [["We", "were", "at", "the", "beach", "yesterday."], ["Yesterday", "we", "were", "at", "the", "beach."]],
            translation: "Nós estávamos na praia ontem.", grammar: "Passado do verbo 'to be': were (we/you/they) / was (I/he/she/it).", tag: "passado simples"
          }
        ]
      },
      {
        id: "a2-viagens",
        name: "Planos e Viagens",
        active: true,
        sentences: [
          { id: "a2-v-1", words: ["We", "are", "going", "to", "visit", "Paris."], translation: "Nós vamos visitar Paris.", grammar: "Futuro com 'going to': to be + going to + verbo, para planos.", tag: "futuro" },
          { id: "a2-v-2", words: ["We", "will", "visit", "London", "next", "year."], translation: "Nós vamos visitar Londres no próximo ano.", grammar: "Futuro com 'will' + expressão de tempo futuro.", tag: "futuro" },
          { id: "a2-v-3", words: ["She", "is", "packing", "her", "suitcase."], translation: "Ela está a fazer a mala.", grammar: "Presente contínuo: to be + verbo -ing, para ações a decorrer.", tag: "presente contínuo" },
          { id: "a2-v-4", words: ["Did", "you", "book", "the", "hotel?"], translation: "Reservaste o hotel?", grammar: "Pergunta no passado simples com 'did'.", tag: "pergunta / passado" },
          { id: "a2-v-5", words: ["They", "arrived", "at", "the", "airport", "early."], translation: "Eles chegaram cedo ao aeroporto.", grammar: "Passado simples: verbo regular + -ed + advérbio de tempo.", tag: "passado simples" },
          { id: "a2-v-6", words: ["He", "forgot", "his", "passport."], translation: "Ele esqueceu-se do passaporte.", grammar: "Passado simples de verbo irregular: forget → forgot.", tag: "passado simples" }
        ]
      }
    ]
  },
  B1B2: {
    label: "B1/B2 — Intermédio",
    color: "#9C27B0",
    themes: [
      {
        id: "b1-profissional",
        name: "Vida Profissional",
        active: true,
        sentences: [
          {
            id: "b1-p-1", words: ["Although", "it", "was", "raining,", "we", "went", "for", "a", "walk."],
            acceptedOrders: [["Although", "it", "was", "raining,", "we", "went", "for", "a", "walk."], ["We", "went", "for", "a", "walk", "although", "it", "was", "raining."]],
            translation: "Embora estivesse a chover, fomos dar um passeio.", grammar: "Frase composta com 'although' (embora), ligando duas ideias opostas.", tag: "frase composta"
          },
          { id: "b1-p-2", words: ["She", "gave", "up", "smoking", "last", "year."], translation: "Ela deixou de fumar no ano passado.", grammar: "Phrasal verb 'give up' = desistir/deixar de fazer algo.", tag: "phrasal verb" },
          { id: "b1-p-3", words: ["He", "is", "used", "to", "working", "under", "pressure."], translation: "Ele está habituado a trabalhar sob pressão.", grammar: "Expressão 'be used to' + verbo com -ing = estar habituado a.", tag: "contexto profissional" },
          {
            id: "b1-p-4", words: ["If", "I", "have", "time,", "I", "will", "help", "you."],
            acceptedOrders: [["If", "I", "have", "time,", "I", "will", "help", "you."], ["I", "will", "help", "you", "if", "I", "have", "time."]],
            translation: "Se eu tiver tempo, vou ajudar-te.", grammar: "Condicional tipo 1: If + presente, ... will + infinitivo.", tag: "condicional"
          },
          { id: "b1-p-5", words: ["I", "look", "forward", "to", "meeting", "you."], translation: "Aguardo com expectativa conhecer-te.", grammar: "Expressão formal usada em e-mails profissionais: 'look forward to' + -ing.", tag: "contexto profissional" },
          { id: "b1-p-6", words: ["She", "broke", "the", "ice", "at", "the", "meeting."], translation: "Ela quebrou o gelo na reunião.", grammar: "Expressão idiomática 'break the ice' = descontrair um ambiente tenso.", tag: "expressão idiomática" },
          { id: "b1-p-7", words: ["They", "ran", "out", "of", "time", "during", "the", "presentation."], translation: "Eles ficaram sem tempo durante a apresentação.", grammar: "Phrasal verb 'run out of' = esgotar-se/acabar algo.", tag: "phrasal verb" },
          {
            id: "b1-p-8", words: ["Despite", "the", "difficulties,", "the", "team", "succeeded."],
            acceptedOrders: [["Despite", "the", "difficulties,", "the", "team", "succeeded."], ["The", "team", "succeeded", "despite", "the", "difficulties."]],
            translation: "Apesar das dificuldades, a equipa teve sucesso.", grammar: "'Despite' + substantivo, para contrastar ideias (mais formal que 'although').", tag: "frase composta"
          },
          { id: "b1-p-9", words: ["He", "has", "been", "working", "here", "for", "five", "years."], translation: "Ele trabalha aqui há cinco anos.", grammar: "Present perfect continuous: has/have been + verbo -ing + for/since.", tag: "present perfect" },
          { id: "b1-p-10", words: ["Once", "you", "finish", "the", "report,", "send", "it", "to", "me."], translation: "Assim que terminares o relatório, envia-mo.", grammar: "'Once' (assim que) introduz uma condição de tempo, comum em contexto profissional.", tag: "contexto profissional" }
        ]
      },
      {
        id: "b1-viagens",
        name: "Viagens e Cultura",
        active: true,
        sentences: [
          { id: "b1-t-1", words: ["We", "ran", "into", "an", "old", "friend", "at", "the", "airport."], translation: "Encontrámos por acaso um velho amigo no aeroporto.", grammar: "Phrasal verb 'run into' = encontrar por acaso.", tag: "phrasal verb" },
          {
            id: "b1-t-2", words: ["Although", "the", "flight", "was", "delayed,", "we", "still", "made", "it", "on", "time."],
            acceptedOrders: [["Although", "the", "flight", "was", "delayed,", "we", "still", "made", "it", "on", "time."], ["We", "still", "made", "it", "on", "time", "although", "the", "flight", "was", "delayed."]],
            translation: "Embora o voo estivesse atrasado, ainda chegámos a tempo.", grammar: "Frase composta com 'although' + expressão idiomática 'make it' = conseguir chegar/ter sucesso.", tag: "frase composta"
          },
          { id: "b1-t-3", words: ["She", "is", "looking", "forward", "to", "exploring", "new", "cultures."], translation: "Ela está ansiosa por explorar novas culturas.", grammar: "'Look forward to' + verbo com -ing = aguardar com expectativa.", tag: "expressão idiomática" },
          {
            id: "b1-t-4", words: ["Despite", "the", "language", "barrier,", "they", "got", "along", "well."],
            acceptedOrders: [["Despite", "the", "language", "barrier,", "they", "got", "along", "well."], ["They", "got", "along", "well", "despite", "the", "language", "barrier."]],
            translation: "Apesar da barreira linguística, eles deram-se bem.", grammar: "Phrasal verb 'get along' = dar-se bem com alguém, após 'despite'.", tag: "phrasal verb"
          },
          { id: "b1-t-5", words: ["He", "picked", "up", "some", "Spanish", "during", "his", "trip."], translation: "Ele aprendeu um pouco de espanhol durante a viagem.", grammar: "Phrasal verb 'pick up' = aprender informalmente.", tag: "phrasal verb" },
          { id: "b1-t-6", words: ["Once", "we", "arrive,", "let's", "check", "into", "the", "hotel."], translation: "Assim que chegarmos, vamos fazer o check-in no hotel.", grammar: "'Once' (assim que) + phrasal verb 'check into' = registar-se num hotel.", tag: "contexto profissional" }
        ]
      }
    ]
  }
};

const LEVEL_ORDER = ["A1", "A2", "B1B2"];
