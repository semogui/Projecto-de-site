const SENTENCE_QUESTION_TIME = 10;
const DUEL_QUESTION_TIME = 4;

const LEVEL_INFO = {
    facil: {
        label: "Fácil",
        phrase: "Preparado para o desafio?"
    },
    intermediario: {
        label: "Intermediário",
        phrase: "Vamos testar seus limites!"
    },
    avancado: {
        label: "Avançado",
        phrase: "Só os melhores chegam até aqui. Encare!"
    }
};

const DUEL_PHRASE = "Duelo Rápido! Prepare os reflexos, o tempo é curtíssimo!";

const QUESTIONS = {
    facil: [
        { sentence: "My name ___ John.", options: ["is", "am", "are", "be"], answer: "is" },
        { sentence: "I ___ from Brazil.", options: ["is", "am", "are", "be"], answer: "am" },
        { sentence: "She ___ two brothers.", options: ["have", "has", "having", "had"], answer: "has" },
        { sentence: "They ___ students.", options: ["is", "am", "are", "be"], answer: "are" },
        { sentence: "He ___ to the gym every morning.", options: ["go", "goes", "going", "gone"], answer: "goes" },
        { sentence: "We ___ watching a movie right now.", options: ["is", "am", "are", "be"], answer: "are" },
        { sentence: "There ___ a book on the table.", options: ["is", "are", "am", "be"], answer: "is" },
        { sentence: "I don't like ___ vegetables.", options: ["eat", "eating", "eats", "ate"], answer: "eating" },
        { sentence: "Can you ___ me a favor?", options: ["do", "does", "doing", "did"], answer: "do" },
        { sentence: "This is ___ apple.", options: ["a", "an", "the", "some"], answer: "an" }
    ],
    intermediario: [
        { sentence: "Yesterday, I ___ to the market.", options: ["go", "went", "goes", "going"], answer: "went" },
        { sentence: "She is ___ than her sister.", options: ["tall", "taller", "tallest", "more tall"], answer: "taller" },
        { sentence: "If it rains, we ___ stay home.", options: ["will", "would", "can", "must"], answer: "will" },
        { sentence: "He ___ finished his homework before dinner.", options: ["have", "has", "had", "having"], answer: "had" },
        { sentence: "You ___ study harder to pass the exam.", options: ["should", "would", "could", "might"], answer: "should" },
        { sentence: "I have ___ seen that movie.", options: ["already", "yet", "still", "ever"], answer: "already" },
        { sentence: "While I ___ cooking, the phone rang.", options: ["am", "was", "is", "were"], answer: "was" },
        { sentence: "This is the ___ book I have ever read.", options: ["good", "better", "best", "well"], answer: "best" },
        { sentence: "She asked me ___ I was coming to the party.", options: ["if", "that", "what", "when"], answer: "if" },
        { sentence: "By the time we arrived, the movie ___ already started.", options: ["has", "have", "had", "was"], answer: "had" }
    ],
    avancado: [
        { sentence: "If I ___ known about the meeting, I would have attended.", options: ["have", "had", "has", "having"], answer: "had" },
        { sentence: "The report ___ by the manager tomorrow.", options: ["will review", "will be reviewed", "reviews", "is reviewing"], answer: "will be reviewed" },
        { sentence: "She's been working here ___ five years.", options: ["since", "for", "during", "while"], answer: "for" },
        { sentence: "He suggested that she ___ the doctor immediately.", options: ["see", "sees", "saw", "seeing"], answer: "see" },
        { sentence: "Despite ___ tired, she finished the race.", options: ["be", "being", "been", "is"], answer: "being" },
        { sentence: "It's high time we ___ a decision.", options: ["make", "made", "making", "makes"], answer: "made" },
        { sentence: "The company's profits have ___ significantly this year.", options: ["raised", "risen", "rose", "raise"], answer: "risen" },
        { sentence: "Had I known the truth, I ___ have acted differently.", options: ["would", "will", "can", "must"], answer: "would" },
        { sentence: "He gave up smoking ___ good.", options: ["for", "at", "on", "to"], answer: "for" },
        { sentence: "Not only ___ she late, but she also forgot the documents.", options: ["was", "did", "is", "does"], answer: "was" }
    ]
};

const DUEL_QUESTIONS = [
    { sentence: "“House” significa:", options: ["Casa", "Carro"], answer: "Casa" },
    { sentence: "Sinônimo de “Happy”:", options: ["Glad", "Sad"], answer: "Glad" },
    { sentence: "“Correr” em inglês é:", options: ["Run", "Walk"], answer: "Run" },
    { sentence: "“Book” significa:", options: ["Livro", "Mesa"], answer: "Livro" },
    { sentence: "Sinônimo de “Big”:", options: ["Large", "Small"], answer: "Large" },
    { sentence: "“Comer” em inglês é:", options: ["Eat", "Drink"], answer: "Eat" },
    { sentence: "“Water” significa:", options: ["Água", "Fogo"], answer: "Água" },
    { sentence: "“How are you?” significa:", options: ["Como você está?", "Onde você está?"], answer: "Como você está?" },
    { sentence: "Sinônimo de “Fast”:", options: ["Quick", "Slow"], answer: "Quick" },
    { sentence: "“Dog” significa:", options: ["Cachorro", "Gato"], answer: "Cachorro" },
    { sentence: "“Dormir” em inglês é:", options: ["Sleep", "Wake"], answer: "Sleep" },
    { sentence: "“Friend” significa:", options: ["Amigo", "Inimigo"], answer: "Amigo" },
    { sentence: "Sinônimo de “Smart”:", options: ["Clever", "Dull"], answer: "Clever" },
    { sentence: "“Thank you” significa:", options: ["Obrigado", "Desculpa"], answer: "Obrigado" },
    { sentence: "“Trabalhar” em inglês é:", options: ["Work", "Play"], answer: "Work" }
];

const screens = {
    mode: document.getElementById("screen-mode"),
    level: document.getElementById("screen-level"),
    transition: document.getElementById("screen-transition"),
    game: document.getElementById("screen-game"),
    end: document.getElementById("screen-end")
};

const transitionPhraseEl = document.getElementById("transition-phrase");
const btnBegin = document.getElementById("btn-begin");
const questionCounterEl = document.getElementById("question-counter");
const scoreDisplayEl = document.getElementById("score-display");
const timerEl = document.getElementById("timer");
const sentenceEl = document.getElementById("sentence");
const optionsEl = document.getElementById("options");
const feedbackEl = document.getElementById("feedback");
const endTitleEl = document.getElementById("end-title");
const finalScoreEl = document.getElementById("final-score");
const finalMessageEl = document.getElementById("final-message");
const btnReplay = document.getElementById("btn-replay");
const btnChangeLevel = document.getElementById("btn-change-level");

let currentMode = null;
let currentLevel = null;
let currentQuestions = [];
let currentIndex = 0;
let score = 0;
let questionTime = SENTENCE_QUESTION_TIME;
let timeLeft = questionTime;
let timerInterval = null;
let answered = false;

function showScreen(name) {
    Object.values(screens).forEach(s => s.classList.remove("active"));
    screens[name].classList.add("active");
}

function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function selectMode(mode) {
    currentMode = mode;
    if (mode === "sentence") {
        showScreen("level");
    } else {
        currentLevel = null;
        transitionPhraseEl.textContent = DUEL_PHRASE;
        showScreen("transition");
    }
}

function startLevelSelection(level) {
    currentLevel = level;
    transitionPhraseEl.textContent = LEVEL_INFO[level].phrase;
    showScreen("transition");
}

function beginGame() {
    if (currentMode === "sentence") {
        currentQuestions = shuffle(QUESTIONS[currentLevel]);
        questionTime = SENTENCE_QUESTION_TIME;
        optionsEl.classList.remove("duel-options");
        sentenceEl.classList.remove("duel-prompt");
    } else {
        currentQuestions = shuffle(DUEL_QUESTIONS);
        questionTime = DUEL_QUESTION_TIME;
        optionsEl.classList.add("duel-options");
        sentenceEl.classList.add("duel-prompt");
    }
    currentIndex = 0;
    score = 0;
    showScreen("game");
    loadQuestion();
}

function loadQuestion() {
    answered = false;
    feedbackEl.textContent = "";
    feedbackEl.className = "feedback";

    const question = currentQuestions[currentIndex];
    questionCounterEl.textContent = `Pergunta ${currentIndex + 1}/${currentQuestions.length}`;
    scoreDisplayEl.textContent = `Pontuação: ${score}`;

    if (currentMode === "sentence") {
        sentenceEl.innerHTML = question.sentence.replace("___", '<span class="blank">___</span>');
    } else {
        sentenceEl.textContent = question.sentence;
    }

    optionsEl.innerHTML = "";
    shuffle(question.options).forEach(optionText => {
        const btn = document.createElement("button");
        btn.className = "option-btn";
        btn.textContent = optionText;
        btn.addEventListener("click", () => selectAnswer(optionText, btn));
        optionsEl.appendChild(btn);
    });

    startTimer();
}

function startTimer() {
    clearInterval(timerInterval);
    timeLeft = questionTime;
    updateTimerDisplay();
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            if (!answered) {
                selectAnswer(null, null);
            }
        }
    }, 1000);
}

function updateTimerDisplay() {
    timerEl.textContent = timeLeft;
    timerEl.classList.remove("warning", "danger");
    const ratio = timeLeft / questionTime;
    if (ratio <= 0.3) {
        timerEl.classList.add("danger");
    } else if (ratio <= 0.6) {
        timerEl.classList.add("warning");
    }
}

function selectAnswer(selectedText, btnEl) {
    if (answered) return;
    answered = true;
    clearInterval(timerInterval);

    const question = currentQuestions[currentIndex];
    const isCorrect = selectedText === question.answer;

    document.querySelectorAll(".option-btn").forEach(btn => {
        btn.disabled = true;
        if (btn.textContent === question.answer) {
            btn.classList.add("correct");
        } else if (btn === btnEl && !isCorrect) {
            btn.classList.add("wrong");
        }
    });

    if (isCorrect) {
        score++;
        feedbackEl.textContent = "✅ Correto!";
        feedbackEl.classList.add("correct-text");
    } else if (selectedText === null) {
        feedbackEl.textContent = `⏰ Tempo esgotado! A resposta certa era "${question.answer}".`;
        feedbackEl.classList.add("wrong-text");
    } else {
        feedbackEl.textContent = `❌ Errado! A resposta certa era "${question.answer}".`;
        feedbackEl.classList.add("wrong-text");
    }

    scoreDisplayEl.textContent = `Pontuação: ${score}`;

    setTimeout(() => {
        currentIndex++;
        if (currentIndex < currentQuestions.length) {
            loadQuestion();
        } else {
            endGame();
        }
    }, currentMode === "duel" ? 900 : 1500);
}

function endGame() {
    showScreen("end");
    const total = currentQuestions.length;
    endTitleEl.textContent = "Fim de Jogo!";

    if (currentMode === "sentence") {
        finalScoreEl.textContent = `Você acertou ${score} de ${total} perguntas (nível ${LEVEL_INFO[currentLevel].label})`;
        btnChangeLevel.textContent = "Escolher Outro Nível";
    } else {
        finalScoreEl.textContent = `Você acertou ${score} de ${total} rodadas no Duelo Rápido!`;
        btnChangeLevel.textContent = "Voltar aos Modos";
    }

    let message;
    const ratio = score / total;
    if (ratio === 1) {
        message = "Perfeito! Você domina o inglês neste nível! 🏆";
    } else if (ratio >= 0.7) {
        message = "Muito bom! Você manda bem no inglês! 🎉";
    } else if (ratio >= 0.4) {
        message = "Nada mal! Continue praticando! 💪";
    } else {
        message = "Não desanime, a prática leva à perfeição! 📚";
    }
    finalMessageEl.textContent = message;
}

document.querySelectorAll("#screen-mode .level-buttons .btn").forEach(btn => {
    btn.addEventListener("click", () => selectMode(btn.dataset.mode));
});

document.querySelectorAll("#screen-level .level-buttons .btn").forEach(btn => {
    btn.addEventListener("click", () => startLevelSelection(btn.dataset.level));
});

btnBegin.addEventListener("click", beginGame);

btnReplay.addEventListener("click", beginGame);

btnChangeLevel.addEventListener("click", () => {
    clearInterval(timerInterval);
    showScreen(currentMode === "sentence" ? "level" : "mode");
});
