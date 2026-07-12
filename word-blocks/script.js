/* Word Blocks — motor do jogo (vanilla JS, sem dependências) */
(function () {
  "use strict";

  const STORAGE_KEY = "wordBlocksProgress_v1";
  const LEVEL_BASE_SCORE = { A1: 10, A2: 15, B1B2: 20 };
  const TIMER_SECONDS = 45;

  const ACHIEVEMENTS = [
    { id: "first-phase", icon: "🎯", name: "Primeiro Bloco", desc: "Completa a tua primeira frase." },
    { id: "three-stars", icon: "🌟", name: "Perfeição", desc: "Consegue 3 estrelas numa fase." },
    { id: "combo-5", icon: "🔥", name: "Combo x5", desc: "Alcança um combo de 5 acertos seguidos." },
    { id: "combo-10", icon: "🚀", name: "Combo x10", desc: "Alcança um combo de 10 acertos seguidos." },
    { id: "master-A1", icon: "🥉", name: "Mestre A1", desc: "Completa todas as frases do nível A1." },
    { id: "master-A2", icon: "🥈", name: "Mestre A2", desc: "Completa todas as frases do nível A2." },
    { id: "master-B1B2", icon: "🥇", name: "Mestre B1/B2", desc: "Completa todas as frases do nível B1/B2." },
    { id: "no-mistakes-5", icon: "🎓", name: "Sem Erros", desc: "Completa 5 fases seguidas à primeira tentativa." }
  ];

  /* ---------------- Estado ---------------- */
  let progress = loadProgress();

  let state = {
    level: LEVEL_ORDER[0],
    order: [],          // ids de frases do nível, ordem de jogo
    index: 0,
    sentence: null,
    attempts: 0,
    flawlessStreak: progress.flawlessStreak || 0,
    timerEnabled: false,
    timeLeft: TIMER_SECONDS,
    timerHandle: null,
    locked: false
  };

  /* ---------------- Elementos ---------------- */
  const el = {
    levelSelect: document.getElementById("level-select"),
    levelCards: document.getElementById("level-cards"),
    gameScreen: document.getElementById("game-screen"),
    btnChangeLevel: document.getElementById("btn-change-level"),
    siteFooter: document.getElementById("site-footer"),
    levelBadge: document.getElementById("level-badge"),
    phaseCounter: document.getElementById("phase-counter"),
    timerToggle: document.getElementById("timer-toggle"),
    timerBarWrap: document.getElementById("timer-bar-wrap"),
    timerBar: document.getElementById("timer-bar"),
    goalTranslation: document.getElementById("goal-translation"),
    buildZone: document.getElementById("build-zone"),
    bankZone: document.getElementById("bank-zone"),
    feedback: document.getElementById("feedback-panel"),
    btnListen: document.getElementById("btn-listen"),
    btnReset: document.getElementById("btn-reset"),
    btnCheck: document.getElementById("btn-check"),
    btnNext: document.getElementById("btn-next"),
    statScore: document.getElementById("stat-score"),
    statCombo: document.getElementById("stat-combo"),
    btnProgress: document.getElementById("btn-progress"),
    btnRanking: document.getElementById("btn-ranking"),
    modalProgress: document.getElementById("modal-progress"),
    modalRanking: document.getElementById("modal-ranking"),
    modalLevelComplete: document.getElementById("modal-level-complete"),
    levelCompleteText: document.getElementById("level-complete-text"),
    btnReplayLevel: document.getElementById("btn-replay-level"),
    btnNextLevel: document.getElementById("btn-next-level"),
    btnResetProgress: document.getElementById("btn-reset-progress"),
    toastContainer: document.getElementById("toast-container")
  };

  /* ---------------- Persistência ---------------- */
  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignora dados corrompidos */ }
    return { score: 0, bestCombo: 0, flawlessStreak: 0, stars: {}, achievements: [], history: [] };
  }

  function saveProgress() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }

  /* ---------------- Utilidades ---------------- */
  function normalize(words) {
    return words.join(" ").toLowerCase().replace(/[.,!?]/g, "").trim().replace(/\s+/g, " ");
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function speak(text) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.92;
    window.speechSynthesis.speak(u);
  }

  function showToast(msg) {
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    el.toastContainer.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }

  /* ---------------- Ecrã de seleção de nível ---------------- */
  function renderLevelCards() {
    el.levelCards.innerHTML = "";
    LEVEL_ORDER.forEach((lvl) => {
      const bank = SENTENCE_BANK[lvl];
      const earned = bank.sentences.reduce((sum, s) => sum + (progress.stars[s.id] || 0), 0);
      const max = bank.sentences.length * 3;
      const card = document.createElement("button");
      card.className = "level-card";
      card.style.setProperty("--card-color", bank.color);
      card.innerHTML = `<h3>${bank.label}</h3><p>${bank.sentences.length} frases para organizar</p><span class="level-card-progress">${earned}/${max} ⭐</span>`;
      card.addEventListener("click", () => startLevel(lvl));
      el.levelCards.appendChild(card);
    });
  }

  function showLevelSelect() {
    stopTimer();
    renderLevelCards();
    el.levelSelect.classList.remove("hidden");
    el.gameScreen.classList.add("hidden");
    el.btnChangeLevel.classList.add("hidden");
    el.siteFooter.classList.remove("hidden");
  }

  function startLevel(lvl) {
    state.level = lvl;
    state.order = SENTENCE_BANK[lvl].sentences.map((s) => s.id);
    state.index = 0;
    el.levelSelect.classList.add("hidden");
    el.gameScreen.classList.remove("hidden");
    el.btnChangeLevel.classList.remove("hidden");
    el.siteFooter.classList.add("hidden");
    loadPhase();
  }

  el.btnChangeLevel.addEventListener("click", showLevelSelect);

  /* ---------------- Carregar fase ---------------- */
  function loadPhase() {
    stopTimer();
    state.attempts = 0;
    state.locked = false;
    const bank = SENTENCE_BANK[state.level];
    const id = state.order[state.index];
    state.sentence = bank.sentences.find((s) => s.id === id);

    el.levelBadge.textContent = bank.label;
    el.levelBadge.style.background = bank.color + "22";
    el.levelBadge.style.color = bank.color;
    el.phaseCounter.textContent = `Frase ${state.index + 1} de ${bank.sentences.length}`;
    el.goalTranslation.textContent = state.sentence.translation;

    el.feedback.className = "feedback-panel hidden";
    el.feedback.innerHTML = "";
    el.btnNext.disabled = true;

    renderBlocks();

    if (state.timerEnabled) startTimer();
    else {
      el.timerBarWrap.classList.add("hidden");
    }
  }

  function renderBlocks() {
    el.buildZone.innerHTML = "";
    el.bankZone.innerHTML = "";
    const words = shuffle(state.sentence.words);
    words.forEach((word, i) => {
      const block = document.createElement("div");
      block.className = "block bcol-" + (i % 8);
      block.textContent = word;
      block.dataset.word = word;
      block.dataset.id = "blk-" + Math.random().toString(36).slice(2, 9);
      el.bankZone.appendChild(block);
      makeDraggable(block);
    });
  }

  /* ---------------- Drag & Drop (Pointer Events) ---------------- */
  let dragging = null;
  let placeholder = null;
  let dragOffsetX = 0, dragOffsetY = 0;

  function makeDraggable(block) {
    block.addEventListener("pointerdown", onPointerDown);
  }

  function onPointerDown(e) {
    if (state.locked) return;
    const block = e.currentTarget;
    e.preventDefault();
    try { block.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }

    const rect = block.getBoundingClientRect();
    dragOffsetX = e.clientX - rect.left;
    dragOffsetY = e.clientY - rect.top;
    dragging = block;

    placeholder = document.createElement("div");
    placeholder.className = "block placeholder";
    placeholder.style.width = rect.width + "px";
    placeholder.style.height = rect.height + "px";
    block.parentNode.insertBefore(placeholder, block);

    document.body.appendChild(block);
    block.classList.add("dragging");
    block.style.position = "fixed";
    block.style.left = rect.left + "px";
    block.style.top = rect.top + "px";
    block.style.width = rect.width + "px";
    block.style.zIndex = 1000;

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  }

  function onPointerMove(e) {
    if (!dragging) return;
    dragging.style.left = (e.clientX - dragOffsetX) + "px";
    dragging.style.top = (e.clientY - dragOffsetY) + "px";

    dragging.style.pointerEvents = "none";
    const target = document.elementFromPoint(e.clientX, e.clientY);
    dragging.style.pointerEvents = "";

    const zoneEl = target && target.closest(".zone");
    if (zoneEl) {
      const after = getDragAfterElement(zoneEl, e.clientX, e.clientY);
      if (after == null) zoneEl.appendChild(placeholder);
      else zoneEl.insertBefore(placeholder, after);
      zoneEl.classList.add("drag-over");
    }
    document.querySelectorAll(".zone").forEach((z) => {
      if (z !== zoneEl) z.classList.remove("drag-over");
    });
  }

  function onPointerUp() {
    if (!dragging) return;
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);

    dragging.style.position = "";
    dragging.style.left = "";
    dragging.style.top = "";
    dragging.style.width = "";
    dragging.style.zIndex = "";
    dragging.classList.remove("dragging");

    placeholder.parentNode.insertBefore(dragging, placeholder);
    placeholder.remove();
    document.querySelectorAll(".zone").forEach((z) => z.classList.remove("drag-over"));

    dragging = null;
    placeholder = null;
    clearFeedback();
  }

  function getDragAfterElement(container, x, y) {
    const blocks = [...container.querySelectorAll(".block")].filter(
      (b) => b !== dragging && b !== placeholder
    );
    let best = { offset: -Infinity, element: null };
    for (const child of blocks) {
      const box = child.getBoundingClientRect();
      const sameRow = y >= box.top - 6 && y <= box.bottom + 6;
      if (sameRow) {
        const offset = x - (box.left + box.width / 2);
        if (offset < 0 && offset > best.offset) best = { offset, element: child };
      }
    }
    if (best.element) return best.element;
    for (const child of blocks) {
      const box = child.getBoundingClientRect();
      if (box.top + box.height / 2 > y) return child;
    }
    return null;
  }

  /* ---------------- Timer ---------------- */
  function startTimer() {
    el.timerBarWrap.classList.remove("hidden");
    state.timeLeft = TIMER_SECONDS;
    updateTimerBar();
    state.timerHandle = setInterval(() => {
      state.timeLeft--;
      updateTimerBar();
      if (state.timeLeft <= 0) {
        stopTimer();
        onTimeout();
      }
    }, 1000);
  }

  function stopTimer() {
    if (state.timerHandle) clearInterval(state.timerHandle);
    state.timerHandle = null;
  }

  function updateTimerBar() {
    const pct = Math.max(0, (state.timeLeft / TIMER_SECONDS) * 100);
    el.timerBar.style.width = pct + "%";
  }

  el.timerToggle.addEventListener("change", (e) => {
    state.timerEnabled = e.target.checked;
    if (!state.timerEnabled) {
      stopTimer();
      el.timerBarWrap.classList.add("hidden");
    } else {
      startTimer();
    }
  });

  function onTimeout() {
    state.locked = true;
    state.flawlessStreak = 0;
    revealAnswer();
    renderFeedback("timeout", "⏰ Tempo esgotado!", `A frase correta era: <strong>${state.sentence.words.join(" ")}</strong>`, true);
    el.btnNext.disabled = false;
  }

  function revealAnswer() {
    el.buildZone.innerHTML = "";
    el.bankZone.innerHTML = "";
    state.sentence.words.forEach((word, i) => {
      const block = document.createElement("div");
      block.className = "block locked bcol-" + (i % 8);
      block.textContent = word;
      el.buildZone.appendChild(block);
    });
  }

  /* ---------------- Verificação ---------------- */
  el.btnCheck.addEventListener("click", checkAnswer);
  el.btnListen.addEventListener("click", () => speak(state.sentence.words.join(" ")));
  el.btnReset.addEventListener("click", renderBlocks);
  el.btnNext.addEventListener("click", nextPhase);

  function checkAnswer() {
    if (state.locked) return;
    const buildBlocks = [...el.buildZone.querySelectorAll(".block")];
    const userWords = buildBlocks.map((b) => b.dataset.word);

    if (userWords.length !== state.sentence.words.length) {
      renderFeedback("error", "❌ Frase incompleta", "Usa todos os blocos disponíveis para formar a frase.", false);
      return;
    }

    const accepted = state.sentence.acceptedOrders || [state.sentence.words];
    const userNorm = normalize(userWords);
    const isCorrect = accepted.some((order) => normalize(order) === userNorm);

    state.attempts++;

    if (isCorrect) {
      onCorrect(buildBlocks);
    } else {
      onWrong(buildBlocks, userWords);
    }
  }

  function onCorrect(buildBlocks) {
    state.locked = true;
    stopTimer();
    buildBlocks.forEach((b) => { b.classList.add("locked", "correct-pop"); });

    const firstTry = state.attempts === 1;
    const stars = firstTry ? 3 : state.attempts <= 3 ? 2 : 1;

    if (firstTry) {
      state.flawlessStreak++;
    } else {
      state.flawlessStreak = 0;
    }

    const combo = firstTry ? state.flawlessStreak : 0;
    const multiplier = 1 + Math.min(combo, 10) * 0.1;
    const base = LEVEL_BASE_SCORE[state.level];
    const gained = Math.round(base * multiplier);

    progress.score += gained;
    progress.bestCombo = Math.max(progress.bestCombo || 0, combo);
    progress.flawlessStreak = state.flawlessStreak;
    progress.stars[state.sentence.id] = Math.max(progress.stars[state.sentence.id] || 0, stars);
    progress.history.unshift({
      id: state.sentence.id,
      text: state.sentence.words.join(" "),
      level: state.level,
      stars,
      score: gained,
      date: new Date().toLocaleDateString("pt-PT")
    });
    progress.history = progress.history.slice(0, 30);

    saveProgress();
    updateHeaderStats();
    checkAchievements();

    speak(state.sentence.words.join(" "));

    const starText = "⭐".repeat(stars) + "☆".repeat(3 - stars);
    renderFeedback(
      "success",
      `✅ Muito bem! ${starText}`,
      `<p><strong>Tradução:</strong> ${state.sentence.translation}</p>
       <p><strong>Gramática:</strong> ${state.sentence.grammar}</p>
       <p>+${gained} pontos ${combo > 1 ? `· combo x${combo}` : ""}</p>`,
      true
    );

    el.btnNext.disabled = false;
  }

  function onWrong(buildBlocks, userWords) {
    state.flawlessStreak = 0;
    updateHeaderStats();

    const target = normalize(state.sentence.words).split(" ");
    const userNorm = normalize(userWords).split(" ");
    let mismatchIndex = -1;
    for (let i = 0; i < Math.max(target.length, userNorm.length); i++) {
      if (target[i] !== userNorm[i]) { mismatchIndex = i; break; }
    }

    if (buildBlocks[mismatchIndex]) {
      const badBlock = buildBlocks[mismatchIndex];
      badBlock.classList.add("error-flash");
      setTimeout(() => badBlock.classList.remove("error-flash"), 450);
    }

    renderFeedback(
      "error",
      "❌ Ainda não é isso...",
      `<p>Repara na ordem a partir da posição ${mismatchIndex + 1}.</p>
       <p><strong>Dica de gramática:</strong> ${state.sentence.grammar}</p>`,
      false
    );
  }

  function renderFeedback(type, title, bodyHtml, showTag) {
    el.feedback.className = "feedback-panel " + type;
    el.feedback.innerHTML = `<p class="feedback-title">${title}</p>${bodyHtml}${
      showTag ? `<span class="feedback-tag">${state.sentence.tag}</span>` : ""
    }`;
  }

  function clearFeedback() {
    if (!state.locked) {
      el.feedback.className = "feedback-panel hidden";
      el.feedback.innerHTML = "";
    }
  }

  /* ---------------- Progressão ---------------- */
  function nextPhase() {
    document.getElementById("modal-level-complete").classList.add("hidden");
    if (state.index + 1 < state.order.length) {
      state.index++;
      loadPhase();
    } else {
      levelComplete();
    }
  }

  function levelComplete() {
    const bank = SENTENCE_BANK[state.level];
    const total = bank.sentences.reduce((sum, s) => sum + (progress.stars[s.id] || 0), 0);
    const achId = "master-" + state.level;
    unlockAchievement(achId);

    el.levelCompleteText.textContent =
      `Completaste o nível ${bank.label} com ${total}/${bank.sentences.length * 3} estrelas!`;

    const levelIdx = LEVEL_ORDER.indexOf(state.level);
    el.btnNextLevel.style.display = levelIdx + 1 < LEVEL_ORDER.length ? "inline-block" : "none";

    el.modalLevelComplete.classList.remove("hidden");
  }

  el.btnReplayLevel.addEventListener("click", () => {
    el.modalLevelComplete.classList.add("hidden");
    startLevel(state.level);
  });

  el.btnNextLevel.addEventListener("click", () => {
    el.modalLevelComplete.classList.add("hidden");
    const idx = LEVEL_ORDER.indexOf(state.level);
    if (idx + 1 < LEVEL_ORDER.length) startLevel(LEVEL_ORDER[idx + 1]);
  });

  /* ---------------- Conquistas ---------------- */
  function unlockAchievement(id) {
    if (!progress.achievements.includes(id)) {
      progress.achievements.push(id);
      saveProgress();
      const ach = ACHIEVEMENTS.find((a) => a.id === id);
      if (ach) showToast(`🏅 Nova medalha: ${ach.name}`);
    }
  }

  function checkAchievements() {
    const totalStars = Object.values(progress.stars);
    if (totalStars.length >= 1) unlockAchievement("first-phase");
    if (totalStars.some((s) => s === 3)) unlockAchievement("three-stars");
    if (state.flawlessStreak >= 5) unlockAchievement("combo-5");
    if (state.flawlessStreak >= 10) unlockAchievement("combo-10");
    if (state.flawlessStreak >= 5) unlockAchievement("no-mistakes-5");
  }

  /* ---------------- Header stats ---------------- */
  function updateHeaderStats() {
    el.statScore.textContent = progress.score;
    el.statCombo.textContent = state.flawlessStreak;
  }

  /* ---------------- Painel de progresso ---------------- */
  function renderProgressModal() {
    const totalStarsPossible = LEVEL_ORDER.reduce((sum, l) => sum + SENTENCE_BANK[l].sentences.length * 3, 0);
    const totalStarsEarned = Object.values(progress.stars).reduce((a, b) => a + b, 0);

    document.getElementById("progress-summary").innerHTML = `
      <div class="item"><b>${progress.score}</b>Pontos totais</div>
      <div class="item"><b>${progress.bestCombo || 0}</b>Melhor combo</div>
      <div class="item"><b>${totalStarsEarned}/${totalStarsPossible}</b>Estrelas</div>
      <div class="item"><b>${progress.history.length}</b>Frases no histórico</div>
    `;

    const levelsHtml = LEVEL_ORDER.map((lvl) => {
      const bank = SENTENCE_BANK[lvl];
      const earned = bank.sentences.reduce((sum, s) => sum + (progress.stars[s.id] || 0), 0);
      const max = bank.sentences.length * 3;
      const pct = Math.round((earned / max) * 100);
      return `<div class="level-progress-row">
        <div class="label"><span>${bank.label}</span><span>${earned}/${max} ⭐</span></div>
        <div class="level-progress-bar"><div class="level-progress-fill" style="width:${pct}%;background:${bank.color}"></div></div>
      </div>`;
    }).join("");
    document.getElementById("progress-levels").innerHTML = levelsHtml;

    document.getElementById("progress-achievements").innerHTML = ACHIEVEMENTS.map((a) => {
      const unlocked = progress.achievements.includes(a.id);
      return `<div class="achievement ${unlocked ? "unlocked" : ""}" title="${a.desc}">
        <span class="icon">${unlocked ? a.icon : "🔒"}</span>${a.name}
      </div>`;
    }).join("");

    document.getElementById("progress-history").innerHTML = progress.history.slice(0, 10).map((h) => `
      <tr><td>${h.text}</td><td>${h.level}</td><td>${"⭐".repeat(h.stars)}</td><td>+${h.score}</td><td>${h.date}</td></tr>
    `).join("") || `<tr><td colspan="5">Ainda sem histórico. Joga a primeira fase!</td></tr>`;
  }

  document.getElementById("btn-reset-progress").addEventListener("click", () => {
    if (confirm("Tens a certeza que queres apagar todo o teu progresso guardado?")) {
      progress = { score: 0, bestCombo: 0, flawlessStreak: 0, stars: {}, achievements: [], history: [] };
      state.flawlessStreak = 0;
      saveProgress();
      updateHeaderStats();
      renderProgressModal();
      showToast("Progresso reiniciado.");
    }
  });

  /* ---------------- Ranking (demo local) ---------------- */
  function renderRankingModal() {
    const demo = [
      { name: "Beatriz", score: 320 },
      { name: "Miguel", score: 275 },
      { name: "Sofia", score: 190 },
      { name: "João", score: 140 },
      { name: "Rafael", score: 95 }
    ];
    const all = [...demo, { name: "Tu", score: progress.score, me: true }]
      .sort((a, b) => b.score - a.score);

    document.getElementById("ranking-table").innerHTML =
      "<thead><tr><th>#</th><th>Estudante</th><th>Pontos</th></tr></thead><tbody>" +
      all.map((p, i) => `<tr class="${p.me ? "me" : ""}"><td>${i + 1}</td><td>${p.name}</td><td>${p.score}</td></tr>`).join("") +
      "</tbody>";
  }

  /* ---------------- Modais genéricos ---------------- */
  el.btnProgress.addEventListener("click", () => {
    renderProgressModal();
    el.modalProgress.classList.remove("hidden");
  });
  el.btnRanking.addEventListener("click", () => {
    renderRankingModal();
    el.modalRanking.classList.remove("hidden");
  });
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const which = e.target.getAttribute("data-close");
      document.getElementById("modal-" + which).classList.add("hidden");
    });
  });
  [el.modalProgress, el.modalRanking].forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.add("hidden");
    });
  });

  /* ---------------- Arranque ---------------- */
  updateHeaderStats();
  showLevelSelect();
})();
