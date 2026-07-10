(function () {
    'use strict';

    const STORAGE_KEY = 'text-correction-game-progress';

    const levelBar = document.getElementById('levelBar');
    const wordBank = document.getElementById('wordBank');
    const textPassage = document.getElementById('textPassage');
    const attemptsDots = document.getElementById('attemptsDots');
    const attemptsValue = document.getElementById('attemptsValue');
    const progressValue = document.getElementById('progressValue');
    const restartBtn = document.getElementById('restartBtn');
    const modalOverlay = document.getElementById('modalOverlay');
    const modalIcon = document.getElementById('modalIcon');
    const modalTitle = document.getElementById('modalTitle');
    const modalMessage = document.getElementById('modalMessage');
    const modalActions = document.getElementById('modalActions');
    const dragGhost = document.getElementById('dragGhost');

    let currentLevelIndex = 0;
    let attemptsLeft = 0;
    let totalAttempts = 0;
    let totalBlanks = 0;
    let blanksSolved = 0;
    let gameOver = false;
    let dragState = null; // { chip, blanks[] }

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

    function buildLevel(level) {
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

        attemptsDots.innerHTML = '';
        for (let i = 0; i < totalAttempts; i++) {
            const dot = document.createElement('span');
            dot.className = 'dot' + (i < attemptsLeft ? '' : ' used');
            attemptsDots.appendChild(dot);
        }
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
        }

        updateStats();

        if (blanksSolved === totalBlanks) {
            handleWin();
        } else if (attemptsLeft <= 0) {
            handleLose();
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
        modalMessage.textContent = 'Completaste o nível ' + level.id + ' com ' + attemptsLeft + ' tentativa(s) sobrando'
            + (errors > 0 ? ' e ' + errors + ' erro(s) pelo caminho.' : ', sem erros!');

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

        modalIcon.textContent = '💡';
        modalTitle.textContent = 'Sem mais tentativas';
        modalMessage.textContent = 'Corrigiste ' + blanksSolved + ' de ' + totalBlanks + ' palavras. As respostas corretas estão marcadas a vermelho no texto.';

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
