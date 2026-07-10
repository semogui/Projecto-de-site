(function () {
    'use strict';

    /* =========================================================
     * Configuração do "superadmin" — único ponto para ajustar as
     * regras de progressão e a dificuldade do jogo. Só quem edita
     * este ficheiro pode alterar estes valores.
     * ========================================================= */
    const SUPERADMIN_CONFIG = {
        exercisesToAdvance: 30,     // exercícios (níveis completados) para desbloquear o nível seguinte
        timedFromLevelIndex: 2,     // a partir daqui (0=A1,1=A2,2=B1,...) a vela arde em tempo real
        graceSeconds: 60,           // segundos de espera antes de a vela começar a derreter
        secondsPerBlank: [null, null, 9, 8, 7, 6], // "combustível" em segundos por palavra, por nível (A1/A2 não usam)
        comboWindowMs: 3000,        // janela para dois acertos seguidos contarem como combo
        comboBoostRatio: 0.12       // fração do tempo total devolvida à vela por combo
    };

    const STORAGE_KEY = 'text-correction-game-progress-v2';

    const levelBar = document.getElementById('levelBar');
    const wordBank = document.getElementById('wordBank');
    const textPassage = document.getElementById('textPassage');
    const candleWax = document.getElementById('candleWax');
    const flame = document.getElementById('flame');
    const flameGlow = document.getElementById('flameGlow');
    const windLines = document.getElementById('windLines');
    const smoke = document.getElementById('smoke');
    const comboBadge = document.getElementById('comboBadge');
    const candlePhase = document.getElementById('candlePhase');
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
    let comboTimeout = null;

    let isTimedLevel = false;
    let levelStartTime = 0;
    let totalBurnSeconds = 0;
    let bonusSeconds = 0;
    let lastCorrectAt = 0;
    let timerHandle = null;

    function loadProgress() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
        } catch (e) {
            return {};
        }
    }

    function getLevelCount(levelId) {
        return loadProgress()[levelId] || 0;
    }

    function saveLevelCompletion(levelId) {
        const progress = loadProgress();
        progress[levelId] = (progress[levelId] || 0) + 1;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
        return progress[levelId];
    }

    function isLevelUnlocked(index) {
        if (index === 0) return true;
        return getLevelCount(LEVELS[index - 1].id) >= SUPERADMIN_CONFIG.exercisesToAdvance;
    }

    function shuffle(array) {
        const result = array.slice();
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }

    // Sattolo's algorithm: produces a full-cycle permutation, so every
    // position ends up with a different value than it started with. Used to
    // fill each blank with a wrong word (borrowed from another blank's
    // answer) instead of leaving it empty.
    function sattoloShuffle(array) {
        const result = array.slice();
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * i);
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }

    function renderLevelBar() {
        levelBar.innerHTML = '';
        LEVELS.forEach((level, index) => {
            const unlocked = isLevelUnlocked(index);
            const count = getLevelCount(level.id);
            const mastered = count >= SUPERADMIN_CONFIG.exercisesToAdvance;

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'level-btn'
                + (index === currentLevelIndex ? ' active' : '')
                + (unlocked ? '' : ' locked');
            btn.disabled = !unlocked;

            const badge = mastered ? ' <span class="check">✓</span>' : (!unlocked ? ' <span class="check">🔒</span>' : '');
            const progressLabel = unlocked
                ? Math.min(count, SUPERADMIN_CONFIG.exercisesToAdvance) + '/' + SUPERADMIN_CONFIG.exercisesToAdvance
                : 'bloqueado';
            btn.innerHTML = level.id + badge + '<small class="level-progress">' + progressLabel + '</small>';

            btn.title = unlocked
                ? level.name + ' — ' + level.description
                : 'Completa ' + SUPERADMIN_CONFIG.exercisesToAdvance + ' exercícios em ' + LEVELS[index - 1].id + ' para desbloquear.';

            if (unlocked) {
                btn.addEventListener('click', () => loadLevel(index));
            }
            levelBar.appendChild(btn);
        });
    }

    function loadLevel(index) {
        if (!isLevelUnlocked(index)) return;
        currentLevelIndex = index;
        gameOver = false;
        blanksSolved = 0;
        closeModal();
        renderLevelBar();
        buildLevel(LEVELS[index], index);
    }

    function clearTimer() {
        if (timerHandle) {
            clearInterval(timerHandle);
            timerHandle = null;
        }
    }

    function resetCandle() {
        clearTimeout(gustTimeout);
        clearTimeout(comboTimeout);
        flame.classList.remove('gust', 'out', 'boost');
        flameGlow.classList.remove('out');
        smoke.classList.remove('rising');
        windLines.classList.remove('gusting');
        comboBadge.classList.remove('show');
        candlePhase.textContent = '';
    }

    function buildLevel(level, index) {
        resetCandle();
        clearTimer();
        textPassage.innerHTML = '';
        wordBank.innerHTML = '';

        const parts = level.text.split(/(\*\*[^*]+\*\*)/g);
        const answers = parts
            .filter((part) => part.startsWith('**') && part.endsWith('**'))
            .map((part) => part.slice(2, -2));

        // Every blank starts pre-filled with another blank's correct word
        // (never its own), so the text reads as "wrong words waiting to be
        // swapped" instead of empty gaps.
        const wrongWords = sattoloShuffle(answers);

        let blankIndex = 0;
        parts.forEach((part) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                const answer = part.slice(2, -2);
                const wrongWord = wrongWords[blankIndex];
                const blank = document.createElement('span');
                blank.className = 'blank';
                blank.dataset.answer = answer;
                blank.dataset.wrongWord = wrongWord;
                blank.dataset.blankId = 'b' + blankIndex;
                blank.textContent = wrongWord;
                textPassage.appendChild(blank);
                blankIndex += 1;
            } else {
                textPassage.appendChild(document.createTextNode(part));
            }
        });

        totalBlanks = answers.length;
        totalAttempts = totalBlanks * 2;
        attemptsLeft = totalAttempts;
        blanksSolved = 0;

        isTimedLevel = index >= SUPERADMIN_CONFIG.timedFromLevelIndex;
        bonusSeconds = 0;
        lastCorrectAt = 0;

        if (isTimedLevel) {
            const perBlank = SUPERADMIN_CONFIG.secondsPerBlank[index] || 6;
            totalBurnSeconds = totalBlanks * perBlank;
            levelStartTime = Date.now();
            candleWax.style.height = CANDLE_MAX_HEIGHT + 'px';
            timerHandle = setInterval(tickTimer, 150);
            tickTimer();
        } else {
            totalBurnSeconds = 0;
        }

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

    function tickTimer() {
        if (gameOver) return;
        const elapsed = (Date.now() - levelStartTime) / 1000;

        if (elapsed < SUPERADMIN_CONFIG.graceSeconds) {
            candleWax.style.height = CANDLE_MAX_HEIGHT + 'px';
            const remainingGrace = Math.ceil(SUPERADMIN_CONFIG.graceSeconds - elapsed);
            candlePhase.textContent = '🕒 ' + remainingGrace + 's para pensar';
            attemptsValue.textContent = 'Tempo de espera: ' + remainingGrace + 's';
            return;
        }

        const burnElapsed = elapsed - SUPERADMIN_CONFIG.graceSeconds;
        const effectiveTotal = totalBurnSeconds + bonusSeconds;
        const ratio = effectiveTotal > 0 ? Math.max(0, 1 - burnElapsed / effectiveTotal) : 0;
        const height = CANDLE_MIN_HEIGHT + ratio * (CANDLE_MAX_HEIGHT - CANDLE_MIN_HEIGHT);
        candleWax.style.height = height + 'px';

        const secondsLeft = Math.max(0, Math.ceil(effectiveTotal - burnElapsed));
        candlePhase.textContent = ratio > 0 ? '🔥 a vela está a arder!' : '';
        attemptsValue.textContent = 'Tempo restante: ' + secondsLeft + 's';

        if (ratio <= 0) {
            gameOver = true;
            clearTimer();
            extinguishFlame();
            setTimeout(handleLose, 700);
        }
    }

    function updateStats() {
        progressValue.textContent = blanksSolved + ' / ' + totalBlanks;

        if (!isTimedLevel) {
            attemptsValue.textContent = attemptsLeft + ' / ' + totalAttempts;
            const ratio = totalAttempts > 0 ? attemptsLeft / totalAttempts : 0;
            const height = CANDLE_MIN_HEIGHT + ratio * (CANDLE_MAX_HEIGHT - CANDLE_MIN_HEIGHT);
            candleWax.style.height = height + 'px';
        }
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

    function triggerComboBoost() {
        bonusSeconds += totalBurnSeconds * SUPERADMIN_CONFIG.comboBoostRatio;

        flame.classList.remove('boost');
        void flame.offsetWidth; // restart CSS animation
        flame.classList.add('boost');
        comboBadge.classList.remove('show');
        void comboBadge.offsetWidth; // restart CSS animation
        comboBadge.classList.add('show');

        clearTimeout(comboTimeout);
        comboTimeout = setTimeout(() => flame.classList.remove('boost'), 650);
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
        candlePhase.textContent = '';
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
        if (!isTimedLevel) {
            attemptsLeft -= 1;
        }

        const isCorrect = chip.dataset.word.trim().toLowerCase() === blank.dataset.answer.trim().toLowerCase();

        if (isCorrect) {
            blank.textContent = blank.dataset.answer;
            blank.classList.add('correct');
            chip.classList.add('used');
            blanksSolved += 1;

            if (isTimedLevel) {
                const now = Date.now();
                if (lastCorrectAt && (now - lastCorrectAt) <= SUPERADMIN_CONFIG.comboWindowMs) {
                    triggerComboBoost();
                }
                lastCorrectAt = now;
            }
        } else {
            blank.classList.add('shake');
            setTimeout(() => blank.classList.remove('shake'), 350);
            triggerGust();
            lastCorrectAt = 0; // uma tentativa errada quebra o combo
        }

        updateStats();

        if (blanksSolved === totalBlanks) {
            handleWin();
        } else if (!isTimedLevel && attemptsLeft <= 0) {
            gameOver = true;
            extinguishFlame();
            setTimeout(handleLose, 700);
        }
    }

    function handleWin() {
        gameOver = true;
        clearTimer();

        const level = LEVELS[currentLevelIndex];
        const countBefore = getLevelCount(level.id);
        const countAfter = saveLevelCompletion(level.id);
        renderLevelBar();

        const justUnlockedNext = countBefore < SUPERADMIN_CONFIG.exercisesToAdvance
            && countAfter >= SUPERADMIN_CONFIG.exercisesToAdvance
            && currentLevelIndex < LEVELS.length - 1;

        modalIcon.textContent = '🎉';
        modalTitle.textContent = 'Texto corrigido!';

        let message;
        if (isTimedLevel) {
            message = 'Completaste o nível ' + level.id + ' com a vela ainda acesa!';
        } else {
            const used = totalAttempts - attemptsLeft;
            const errors = used - totalBlanks;
            message = 'Completaste o nível ' + level.id + ' com a vela ainda acesa'
                + (errors > 0 ? ', apesar de ' + errors + ' rajada(s) de vento pelo caminho.' : ' e sem nenhuma rajada de vento!');
        }
        message += ' (' + Math.min(countAfter, SUPERADMIN_CONFIG.exercisesToAdvance) + '/' + SUPERADMIN_CONFIG.exercisesToAdvance + ' exercícios neste nível)';
        if (justUnlockedNext) {
            message += ' 🔓 Desbloqueaste o nível ' + LEVELS[currentLevelIndex + 1].id + '!';
        }
        modalMessage.textContent = message;

        modalActions.innerHTML = '';
        modalActions.appendChild(makeButton('Jogar novamente', 'btn-ghost', () => loadLevel(currentLevelIndex)));
        if (currentLevelIndex < LEVELS.length - 1 && isLevelUnlocked(currentLevelIndex + 1)) {
            modalActions.appendChild(makeButton('Próximo nível →', 'btn-primary', () => loadLevel(currentLevelIndex + 1)));
        }
        openModal();
    }

    function handleLose() {
        gameOver = true;
        clearTimer();
        document.querySelectorAll('.blank').forEach((blank) => {
            if (!blank.classList.contains('correct')) {
                blank.classList.add('revealed');
                blank.innerHTML = '<span class="wrong-word">' + blank.dataset.wrongWord + '</span>'
                    + '<span class="right-word">' + blank.dataset.answer + '</span>';
            }
        });

        modalIcon.textContent = '🕯️';
        modalTitle.textContent = 'A vela apagou-se!';
        modalMessage.textContent = isTimedLevel
            ? 'Corrigiste ' + blanksSolved + ' de ' + totalBlanks + ' palavras antes de o tempo se esgotar. As respostas corretas estão marcadas a vermelho no texto.'
            : 'Corrigiste ' + blanksSolved + ' de ' + totalBlanks + ' palavras antes de o vento apagar a chama. As respostas corretas estão marcadas a vermelho no texto.';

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
