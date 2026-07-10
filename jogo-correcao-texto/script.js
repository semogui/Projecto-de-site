(function () {
    'use strict';

    const STORAGE_KEY = 'text-correction-game-progress';

    const levelBar = document.getElementById('levelBar');
    const wordBank = document.getElementById('wordBank');
    const textPassage = document.getElementById('textPassage');
    const candleWax = document.getElementById('candleWax');
    const flame = document.getElementById('flame');
    const flameGlow = document.getElementById('flameGlow');
    const windLines = document.getElementById('windLines');
    const smoke = document.getElementById('smoke');
    const attemptsValue = document.getElementById('attemptsValue');
    const progressValue = document.getElementById('progressValue');
    const restartBtn = document.getElementById('restartBtn');
    const modalOverlay = document.getElementById('modalOverlay');
    const modalIcon = document.getElementById('modalIcon');
    const modalTitle = document.getElementById('modalTitle');
    const modalMessage = document.getElementById('modalMessage');
    const modalActions = document.getElementById('modalActions');
    const dragGhost = document.getElementById('dragGhost');

    const CANDLE_MAX_HEIGHT = 78;
    const CANDLE_MIN_HEIGHT = 14;

    let currentLevelIndex = 0;
    let attemptsLeft = 0;
    let totalAttempts = 0;
    let totalBlanks = 0;
    let blanksSolved = 0;
    let gameOver = false;
    let dragState = null; // { chip, blanks[] }
    let gustTimeout = null;

    function loadProgress() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
        } catch (e) {
            return {};
        }
    }

    function saveProgress(levelId) {
        const progress = loadProgress();
        progress[levelId] = true;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    }

    function shuffle(array) {
        const result = array.slice();
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }

    function renderLevelBar() {
        const progress = loadProgress();
        levelBar.innerHTML = '';
        LEVELS.forEach((level, index) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'level-btn' + (index === currentLevelIndex ? ' active' : '');
            btn.innerHTML = level.id + (progress[level.id] ? ' <span class="check">✓</span>' : '');
            btn.title = level.name + ' — ' + level.description;
            btn.addEventListener('click', () => loadLevel(index));
            levelBar.appendChild(btn);
        });
    }

    function loadLevel(index) {
        currentLevelIndex = index;
        gameOver = false;
        blanksSolved = 0;
        closeModal();
        renderLevelBar();
        buildLevel(LEVELS[index]);
    }

    function resetCandle() {
        clearTimeout(gustTimeout);
        flame.classList.remove('gust', 'out');
        flameGlow.classList.remove('out');
        smoke.classList.remove('rising');
        windLines.classList.remove('gusting');
    }

    function buildLevel(level) {
        resetCandle();
        textPassage.innerHTML = '';
        wordBank.innerHTML = '';

        const parts = level.text.split(/(\*\*[^*]+\*\*)/g);
        const answers = [];
        let blankIndex = 0;

        parts.forEach((part) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                const answer = part.slice(2, -2);
                const blank = document.createElement('span');
                blank.className = 'blank';
                blank.dataset.answer = answer;
                blank.dataset.blankId = 'b' + blankIndex;
                blank.textContent = answer; // reserves correct width, hidden via color:transparent
                textPassage.appendChild(blank);
                answers.push(answer);
                blankIndex += 1;
            } else {
                textPassage.appendChild(document.createTextNode(part));
            }
        });

        totalBlanks = answers.length;
        totalAttempts = totalBlanks * 2;
        attemptsLeft = totalAttempts;

        const shuffled = shuffle(answers);
        shuffled.forEach((word, i) => {
            const chip = document.createElement('div');
            chip.className = 'word-chip';
            chip.dataset.word = word;
            chip.dataset.chipId = 'chip' + i;
            chip.textContent = word;
            chip.addEventListener('pointerdown', onChipPointerDown);
            wordBank.appendChild(chip);
        });

        updateStats();
    }

    function updateStats() {
        attemptsValue.textContent = attemptsLeft + ' / ' + totalAttempts;
        progressValue.textContent = blanksSolved + ' / ' + totalBlanks;

        const ratio = totalAttempts > 0 ? attemptsLeft / totalAttempts : 0;
        const height = CANDLE_MIN_HEIGHT + ratio * (CANDLE_MAX_HEIGHT - CANDLE_MIN_HEIGHT);
        candleWax.style.height = height + 'px';
    }

    function triggerGust() {
        clearTimeout(gustTimeout);
        windLines.classList.remove('gusting');
        flame.classList.remove('gust');
        void windLines.offsetWidth; // restart CSS animations
        windLines.classList.add('gusting');
        flame.classList.add('gust');
        gustTimeout = setTimeout(() => {
            windLines.classList.remove('gusting');
            flame.classList.remove('gust');
        }, 650);
    }

    function extinguishFlame() {
        clearTimeout(gustTimeout);
        windLines.classList.remove('gusting');
        flame.classList.remove('gust');
        flame.classList.add('out');
        flameGlow.classList.add('out');
        smoke.classList.remove('rising');
        void smoke.offsetWidth; // restart CSS animation
        smoke.classList.add('rising');
    }

    function onChipPointerDown(event) {
        if (gameOver) return;
        const chip = event.currentTarget;
        event.preventDefault();

        dragState = { chip };
        chip.classList.add('dragging-source');

        dragGhost.textContent = chip.dataset.word;
        dragGhost.hidden = false;
        moveGhost(event.clientX, event.clientY);

        document.addEventListener('pointermove', onPointerMove);
        document.addEventListener('pointerup', onPointerUp);
    }

    function moveGhost(x, y) {
        dragGhost.style.left = x + 'px';
        dragGhost.style.top = y + 'px';
    }

    function currentBlankUnder(x, y) {
        dragGhost.hidden = true;
        const el = document.elementFromPoint(x, y);
        dragGhost.hidden = false;
        if (!el) return null;
        const blank = el.closest('.blank');
        if (blank && !blank.classList.contains('correct')) return blank;
        return null;
    }

    function onPointerMove(event) {
        if (!dragState) return;
        moveGhost(event.clientX, event.clientY);

        document.querySelectorAll('.blank.drop-hover').forEach((b) => b.classList.remove('drop-hover'));
        const blank = currentBlankUnder(event.clientX, event.clientY);
        if (blank) blank.classList.add('drop-hover');
    }

    function onPointerUp(event) {
        document.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerup', onPointerUp);
        if (!dragState) return;

        const { chip } = dragState;
        document.querySelectorAll('.blank.drop-hover').forEach((b) => b.classList.remove('drop-hover'));
        const blank = currentBlankUnder(event.clientX, event.clientY);

        dragGhost.hidden = true;
        chip.classList.remove('dragging-source');
        dragState = null;

        if (!blank) return; // dropped outside a blank: free retry, no attempt used

        handleDrop(chip, blank);
    }

    function handleDrop(chip, blank) {
        attemptsLeft -= 1;

        const isCorrect = chip.dataset.word.trim().toLowerCase() === blank.dataset.answer.trim().toLowerCase();

        if (isCorrect) {
            blank.classList.add('correct');
            chip.classList.add('used');
            blanksSolved += 1;
        } else {
            blank.classList.add('shake');
            setTimeout(() => blank.classList.remove('shake'), 350);
            triggerGust();
        }

        updateStats();

        if (blanksSolved === totalBlanks) {
            handleWin();
        } else if (attemptsLeft <= 0) {
            gameOver = true;
            extinguishFlame();
            setTimeout(handleLose, 700);
        }
    }

    function handleWin() {
        gameOver = true;
        const level = LEVELS[currentLevelIndex];
        saveProgress(level.id);
        renderLevelBar();

        const used = totalAttempts - attemptsLeft;
        const errors = used - totalBlanks;

        modalIcon.textContent = '🎉';
        modalTitle.textContent = 'Texto corrigido!';
        modalMessage.textContent = 'Completaste o nível ' + level.id + ' com a vela ainda acesa'
            + (errors > 0 ? ', apesar de ' + errors + ' rajada(s) de vento pelo caminho.' : ' e sem nenhuma rajada de vento!');

        modalActions.innerHTML = '';
        modalActions.appendChild(makeButton('Jogar novamente', 'btn-ghost', () => loadLevel(currentLevelIndex)));
        if (currentLevelIndex < LEVELS.length - 1) {
            modalActions.appendChild(makeButton('Próximo nível →', 'btn-primary', () => loadLevel(currentLevelIndex + 1)));
        }
        openModal();
    }

    function handleLose() {
        gameOver = true;
        document.querySelectorAll('.blank').forEach((blank) => {
            if (!blank.classList.contains('correct')) {
                blank.classList.add('revealed');
            }
        });

        modalIcon.textContent = '🕯️';
        modalTitle.textContent = 'A vela apagou-se!';
        modalMessage.textContent = 'Corrigiste ' + blanksSolved + ' de ' + totalBlanks + ' palavras antes de o vento apagar a chama. As respostas corretas estão marcadas a vermelho no texto.';

        modalActions.innerHTML = '';
        modalActions.appendChild(makeButton('Tentar novamente', 'btn-primary', () => loadLevel(currentLevelIndex)));
        openModal();
    }

    function makeButton(label, className, onClick) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn ' + className;
        btn.textContent = label;
        btn.addEventListener('click', onClick);
        return btn;
    }

    function openModal() {
        modalOverlay.classList.add('open');
    }

    function closeModal() {
        modalOverlay.classList.remove('open');
    }

    restartBtn.addEventListener('click', () => loadLevel(currentLevelIndex));

    loadLevel(0);
})();
