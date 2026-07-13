/* Word Blocks — motor do jogo (vanilla JS, sem dependências) */
(function () {
  "use strict";

  const STORAGE_KEY = "wordBlocksProgress_v1";
  const ADMIN_KEY = "wordBlocksAdminContent_v1";
  const LEVEL_BASE_SCORE = { A1: 10, A2: 15, B1B2: 20 };
  const TIMER_SECONDS = 45;
  const MASTER_MODE_CONFIRM =
    "Será impossível desativar o cronómetro até que respondas a todas as frases deste tema.";

  const ACHIEVEMENTS = [
    { id: "first-phase", icon: "🎯", name: "Primeiro Bloco", desc: "Completa a tua primeira frase." },
    { id: "three-stars", icon: "🌟", name: "Perfeição", desc: "Consegue 3 estrelas numa fase." },
    { id: "combo-5", icon: "🔥", name: "Combo x5", desc: "Alcança um combo de 5 acertos seguidos." },
    { id: "combo-10", icon: "🚀", name: "Combo x10", desc: "Alcança um combo de 10 acertos seguidos." },
    { id: "master-A1", icon: "🥉", name: "Mestre A1", desc: "Completa todos os temas ativos do nível A1." },
    { id: "master-A2", icon: "🥈", name: "Mestre A2", desc: "Completa todos os temas ativos do nível A2." },
    { id: "master-B1B2", icon: "🥇", name: "Mestre B1/B2", desc: "Completa todos os temas ativos do nível B1/B2." },
    { id: "no-mistakes-5", icon: "🎓", name: "Sem Erros", desc: "Completa 5 fases seguidas à primeira tentativa." },
    { id: "master-mode", icon: "🔒", name: "Modo Mestre", desc: "Termina um tema inteiro em Modo Mestre." }
  ];

  let progress = loadProgress();
  let adminData = loadAdminData();

  let state = {
    level: null,
    theme: null,
    order: [],
    index: 0,
    sentence: null,
    attempts: 0,
    flawlessStreak: progress.flawlessStreak || 0,
    timerEnabled: false,
    masterMode: false,
    timeLeft: TIMER_SECONDS,
    timerHandle: null,
    locked: false,
    adminEditingLevel: null,
    adminEditingThemeId: null
  };

  /* ---------------- Elementos ---------------- */
  const el = {
    levelSelect: document.getElementById("level-select"),
    levelCards: document.getElementById("level-cards"),
    themeSelect: document.getElementById("theme-select"),
    themeCards: document.getElementById("theme-cards"),
    themeSelectIntro: document.getElementById("theme-select-intro"),
    btnBackToLevels: document.getElementById("btn-back-to-levels"),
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
    btnAdmin: document.getElementById("btn-admin"),
    modalProgress: document.getElementById("modal-progress"),
    modalRanking: document.getElementById("modal-ranking"),
    modalAdmin: document.getElementById("modal-admin"),
    modalConfirm: document.getElementById("modal-confirm"),
    confirmTitle: document.getElementById("confirm-title"),
    confirmMessage: document.getElementById("confirm-message"),
    confirmOkBtn: document.getElementById("confirm-ok-btn"),
    confirmCancelBtn: document.getElementById("confirm-cancel-btn"),
    modalLevelComplete: document.getElementById("modal-level-complete"),
    levelCompleteText: document.getElementById("level-complete-text"),
    btnReplayLevel: document.getElementById("btn-replay-level"),
    btnNextLevel: document.getElementById("btn-next-level"),
    btnResetProgress: document.getElementById("btn-reset-progress"),
    toastContainer: document.getElementById("toast-container"),
    adminLevelSelect: document.getElementById("admin-level-select"),
    adminThemeList: document.getElementById("admin-theme-list"),
    adminNewThemeForm: document.getElementById("admin-new-theme-form"),
    adminNewThemeName: document.getElementById("admin-new-theme-name"),
    adminThemeEditor: document.getElementById("admin-theme-editor"),
    adminEditingThemeName: document.getElementById("admin-editing-theme-name"),
    adminSentenceList: document.getElementById("admin-sentence-list"),
    adminNewSentenceForm: document.getElementById("admin-new-sentence-form"),
    adminSentenceEn: document.getElementById("admin-sentence-en"),
    adminSentencePt: document.getElementById("admin-sentence-pt"),
    adminSentenceGrammar: document.getElementById("admin-sentence-grammar"),
    adminSentenceTag: document.getElementById("admin-sentence-tag")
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

  function loadAdminData() {
    try {
      const raw = localStorage.getItem(ADMIN_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignora dados corrompidos */ }
    const data = {};
    LEVEL_ORDER.forEach((lvl) => { data[lvl] = { customThemes: [], overrides: {} }; });
    return data;
  }

  function saveAdminData() {
    localStorage.setItem(ADMIN_KEY, JSON.stringify(adminData));
  }

  function levelAdmin(lvl) {
    if (!adminData[lvl]) adminData[lvl] = { customThemes: [], overrides: {} };
    return adminData[lvl];
  }

  /* ---------------- Temas (built-in + admin) ---------------- */
  function getAllThemes(lvl) {
    const la = levelAdmin(lvl);
    const builtIn = SENTENCE_BANK[lvl].themes.map((t) => ({
      ...t,
      active: la.overrides[t.id] !== undefined ? la.overrides[t.id] : t.active,
      custom: false
    }));
    return builtIn.concat(la.customThemes);
  }

  function getActiveThemes(lvl) {
    return getAllThemes(lvl).filter((t) => t.active);
  }

  function findTheme(lvl, themeId) {
    return getAllThemes(lvl).find((t) => t.id === themeId) || null;
  }

  function getAllSentencesForLevel(lvl) {
    return getAllThemes(lvl).reduce((acc, t) => acc.concat(t.sentences), []);
  }

  function toggleThemeActive(lvl, theme) {
    const la = levelAdmin(lvl);
    if (theme.custom) {
      const custom = la.customThemes.find((t) => t.id === theme.id);
      if (custom) custom.active = !custom.active;
    } else {
      la.overrides[theme.id] = !theme.active;
    }
    saveAdminData();
  }

  function addCustomTheme(lvl, name) {
    const la = levelAdmin(lvl);
    const theme = { id: "custom-" + Date.now().toString(36), name, active: true, sentences: [], custom: true };
    la.customThemes.push(theme);
    saveAdminData();
    return theme;
  }

  function deleteCustomTheme(lvl, themeId) {
    const la = levelAdmin(lvl);
    la.customThemes = la.customThemes.filter((t) => t.id !== themeId);
    saveAdminData();
  }

  function addSentenceToCustomTheme(lvl, themeId, data) {
    const la = levelAdmin(lvl);
    const theme = la.customThemes.find((t) => t.id === themeId);
    if (!theme) return;
    const words = data.en.trim().split(/\s+/).filter(Boolean);
    theme.sentences.push({
      id: themeId + "-" + Date.now().toString(36),
      words,
      translation: data.pt,
      grammar: data.grammar,
      tag: data.tag
    });
    saveAdminData();
  }

  function deleteSentenceFromCustomTheme(lvl, themeId, sentenceId) {
    const la = levelAdmin(lvl);
    const theme = la.customThemes.find((t) => t.id === themeId);
    if (!theme) return;
    theme.sentences = theme.sentences.filter((s) => s.id !== sentenceId);
    saveAdminData();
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

  /* ---------------- Confirmação (modal próprio, em vez de window.confirm) ---------------- */
  let confirmResolve = null;

  function showConfirm(message, opts) {
    opts = opts || {};
    el.confirmTitle.textContent = opts.title || "Confirmar";
    el.confirmMessage.innerHTML = message;
    el.confirmOkBtn.textContent = opts.okLabel || "Confirmar";
    el.confirmCancelBtn.textContent = opts.cancelLabel || "Cancelar";
    el.confirmOkBtn.className = opts.danger ? "danger-btn" : "primary-btn";
    el.modalConfirm.classList.remove("hidden");
    return new Promise((resolve) => { confirmResolve = resolve; });
  }

  function resolveConfirm(result) {
    el.modalConfirm.classList.add("hidden");
    if (confirmResolve) {
      const resolve = confirmResolve;
      confirmResolve = null;
      resolve(result);
    }
  }

  el.confirmOkBtn.addEventListener("click", () => resolveConfirm(true));
  el.confirmCancelBtn.addEventListener("click", () => resolveConfirm(false));
  el.modalConfirm.addEventListener("click", (e) => {
    if (e.target === el.modalConfirm) resolveConfirm(false);
  });

  /* ---------------- Ecrã de seleção de nível ---------------- */
  function renderLevelCards() {
    el.levelCards.innerHTML = "";
    LEVEL_ORDER.forEach((lvl) => {
      const bank = SENTENCE_BANK[lvl];
      const sentences = getAllSentencesForLevel(lvl);
      const earned = sentences.reduce((sum, s) => sum + (progress.stars[s.id] || 0), 0);
      const max = sentences.length * 3;
      const themeCount = getActiveThemes(lvl).length;
      const card = document.createElement("button");
      card.className = "level-card";
      card.style.setProperty("--card-color", bank.color);
      card.innerHTML = `<h3>${bank.label}</h3><p>${themeCount} tema${themeCount === 1 ? "" : "s"} disponíve${themeCount === 1 ? "l" : "is"}</p><span class="level-card-progress">${earned}/${max} ⭐</span>`;
      card.addEventListener("click", () => showThemeSelect(lvl));
      el.levelCards.appendChild(card);
    });
  }

  function showLevelSelect() {
    stopTimer();
    renderLevelCards();
    el.levelSelect.classList.remove("hidden");
    el.themeSelect.classList.add("hidden");
    el.gameScreen.classList.add("hidden");
    el.btnChangeLevel.classList.add("hidden");
    el.siteFooter.classList.remove("hidden");
  }

  /* ---------------- Ecrã de seleção de tema ---------------- */
  function showThemeSelect(lvl) {
    stopTimer();
    state.level = lvl;
    const bank = SENTENCE_BANK[lvl];
    el.themeSelectIntro.textContent = `${bank.label} — escolhe um tema:`;
    el.themeCards.innerHTML = "";
    const themes = getActiveThemes(lvl);
    if (themes.length === 0) {
      el.themeCards.innerHTML = `<p class="level-select-intro">Ainda não há temas ativos neste nível. Pede a um administrador para ativar ou criar um tema.</p>`;
    }
    themes.forEach((theme) => {
      const earned = theme.sentences.reduce((sum, s) => sum + (progress.stars[s.id] || 0), 0);
      const max = theme.sentences.length * 3;
      const card = document.createElement("button");
      card.className = "level-card";
      card.style.setProperty("--card-color", bank.color);
      card.innerHTML = `<h3>${theme.name}</h3><p>${theme.sentences.length} frases para organizar</p><span class="level-card-progress">${earned}/${max} ⭐</span>`;
      card.disabled = theme.sentences.length === 0;
      card.addEventListener("click", () => startTheme(lvl, theme));
      el.themeCards.appendChild(card);
    });

    el.levelSelect.classList.add("hidden");
    el.themeSelect.classList.remove("hidden");
    el.gameScreen.classList.add("hidden");
    el.btnChangeLevel.classList.add("hidden");
    el.siteFooter.classList.remove("hidden");
  }

  el.btnBackToLevels.addEventListener("click", showLevelSelect);
  el.btnChangeLevel.addEventListener("click", showLevelSelect);

  /* ---------------- Iniciar tema ---------------- */
  function startTheme(lvl, theme) {
    state.level = lvl;
    state.theme = theme;
    state.order = theme.sentences.map((s) => s.id);
    state.index = 0;

    el.levelSelect.classList.add("hidden");
    el.themeSelect.classList.add("hidden");
    el.gameScreen.classList.remove("hidden");
    el.btnChangeLevel.classList.remove("hidden");
    el.siteFooter.classList.add("hidden");
    loadPhase();
  }

  /* ---------------- Carregar fase ---------------- */
  function loadPhase() {
    if (!state.masterMode) stopTimer();
    state.attempts = 0;
    state.locked = false;
    const bank = SENTENCE_BANK[state.level];
    const id = state.order[state.index];
    state.sentence = state.theme.sentences.find((s) => s.id === id);

    el.levelBadge.textContent = bank.label;
    el.levelBadge.style.background = bank.color + "22";
    el.levelBadge.style.color = bank.color;
    el.phaseCounter.textContent = `${state.theme.name} · Frase ${state.index + 1} de ${state.theme.sentences.length}`;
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

  /* ---------------- Drag & Drop (Pointer Events) + tap-to-move ---------------- */
  const TAP_THRESHOLD = 8; // px de tolerância antes de considerar "arrastar" em vez de "tocar"

  let dragging = null;
  let placeholder = null;
  let dragOffsetX = 0, dragOffsetY = 0;
  let pendingBlock = null;
  let pointerStartX = 0, pointerStartY = 0;

  function makeDraggable(block) {
    block.addEventListener("pointerdown", onPointerDown);
  }

  function onPointerDown(e) {
    if (state.locked) return;
    const block = e.currentTarget;
    e.preventDefault();
    try { block.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }

    pendingBlock = block;
    pointerStartX = e.clientX;
    pointerStartY = e.clientY;

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  }

  function beginDrag(block, e) {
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
  }

  function onPointerMove(e) {
    if (!pendingBlock) return;

    if (!dragging) {
      const moved = Math.hypot(e.clientX - pointerStartX, e.clientY - pointerStartY);
      if (moved < TAP_THRESHOLD) return;
      beginDrag(pendingBlock, e);
    }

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
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", onPointerUp);

    if (dragging) {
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
    } else if (pendingBlock) {
      tapMoveBlock(pendingBlock);
    }

    pendingBlock = null;
    clearFeedback();
  }

  function tapMoveBlock(block) {
    if (state.locked) return;
    if (block.parentNode === el.bankZone) {
      el.buildZone.appendChild(block);
    } else if (block.parentNode === el.buildZone) {
      el.bankZone.appendChild(block);
    }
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

  /* ---------------- Timer / Modo Mestre ---------------- */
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

  el.timerToggle.addEventListener("change", async (e) => {
    if (e.target.checked) {
      e.target.checked = false;
      const confirmed = await showConfirm(MASTER_MODE_CONFIRM, {
        title: "Ativar o modo Mestre?",
        okLabel: "🔒 Ativar",
        cancelLabel: "Cancelar"
      });
      if (!confirmed) return;
      state.masterMode = true;
      state.timerEnabled = true;
      e.target.checked = true;
      el.timerToggle.disabled = true;
      el.btnChangeLevel.disabled = true;
      showToast("🔒 Modo Mestre ativado até terminares o tema.");
      startTimer();
    } else {
      state.timerEnabled = false;
      stopTimer();
      el.timerBarWrap.classList.add("hidden");
    }
  });

  function endMasterMode() {
    if (!state.masterMode) return;
    state.masterMode = false;
    state.timerEnabled = false;
    el.timerToggle.checked = false;
    el.timerToggle.disabled = false;
    el.btnChangeLevel.disabled = false;
    el.timerBarWrap.classList.add("hidden");
    unlockAchievement("master-mode");
  }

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
    if (!state.masterMode) stopTimer();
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
      theme: state.theme.name,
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
      themeComplete();
    }
  }

  function themeComplete() {
    const total = state.theme.sentences.reduce((sum, s) => sum + (progress.stars[s.id] || 0), 0);
    const wasMasterMode = state.masterMode;
    endMasterMode();
    checkLevelMastery(state.level);

    el.levelCompleteText.textContent =
      `Completaste o tema "${state.theme.name}" com ${total}/${state.theme.sentences.length * 3} estrelas!` +
      (wasMasterMode ? " 🔒 Em Modo Mestre!" : "");

    el.modalLevelComplete.classList.remove("hidden");
  }

  function checkLevelMastery(lvl) {
    const sentences = getActiveThemes(lvl).reduce((acc, t) => acc.concat(t.sentences), []);
    if (sentences.length > 0 && sentences.every((s) => (progress.stars[s.id] || 0) > 0)) {
      unlockAchievement("master-" + lvl);
    }
  }

  el.btnReplayLevel.addEventListener("click", () => {
    el.modalLevelComplete.classList.add("hidden");
    startTheme(state.level, state.theme);
  });

  el.btnNextLevel.addEventListener("click", () => {
    el.modalLevelComplete.classList.add("hidden");
    showThemeSelect(state.level);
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
    const allSentences = LEVEL_ORDER.reduce((acc, lvl) => acc.concat(getAllSentencesForLevel(lvl)), []);
    const totalStarsPossible = allSentences.length * 3;
    const totalStarsEarned = Object.values(progress.stars).reduce((a, b) => a + b, 0);

    document.getElementById("progress-summary").innerHTML = `
      <div class="item"><b>${progress.score}</b>Pontos totais</div>
      <div class="item"><b>${progress.bestCombo || 0}</b>Melhor combo</div>
      <div class="item"><b>${totalStarsEarned}/${totalStarsPossible}</b>Estrelas</div>
      <div class="item"><b>${progress.history.length}</b>Frases no histórico</div>
    `;

    const levelsHtml = LEVEL_ORDER.map((lvl) => {
      const bank = SENTENCE_BANK[lvl];
      const sentences = getAllSentencesForLevel(lvl);
      const earned = sentences.reduce((sum, s) => sum + (progress.stars[s.id] || 0), 0);
      const max = sentences.length * 3;
      const pct = max ? Math.round((earned / max) * 100) : 0;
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
      <tr><td>${h.text}</td><td>${h.level}${h.theme ? " · " + h.theme : ""}</td><td>${"⭐".repeat(h.stars)}</td><td>+${h.score}</td><td>${h.date}</td></tr>
    `).join("") || `<tr><td colspan="5">Ainda sem histórico. Joga a primeira fase!</td></tr>`;
  }

  document.getElementById("btn-reset-progress").addEventListener("click", async () => {
    const confirmed = await showConfirm("Tens a certeza que queres apagar todo o teu progresso guardado?", {
      title: "Reiniciar progresso?", okLabel: "Apagar", danger: true
    });
    if (!confirmed) return;
    progress = { score: 0, bestCombo: 0, flawlessStreak: 0, stars: {}, achievements: [], history: [] };
    state.flawlessStreak = 0;
    saveProgress();
    updateHeaderStats();
    renderProgressModal();
    showToast("Progresso reiniciado.");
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

  /* ---------------- Admin ---------------- */
  function renderAdminLevelSelect() {
    el.adminLevelSelect.innerHTML = LEVEL_ORDER.map((lvl) =>
      `<option value="${lvl}">${SENTENCE_BANK[lvl].label}</option>`
    ).join("");
  }

  function renderAdminThemeList() {
    const lvl = el.adminLevelSelect.value;
    state.adminEditingLevel = lvl;
    const themes = getAllThemes(lvl);
    el.adminThemeList.innerHTML = themes.map((t) => `
      <div class="admin-theme-row" data-theme-id="${t.id}">
        <label class="admin-theme-toggle">
          <input type="checkbox" class="admin-toggle-active" data-theme-id="${t.id}" ${t.active ? "checked" : ""}>
          <span>${t.name}${t.custom ? "" : " <em>(base)</em>"}</span>
        </label>
        <span class="admin-theme-count">${t.sentences.length} frases</span>
        <button class="admin-edit-btn" data-theme-id="${t.id}">✏️ Frases</button>
        ${t.custom ? `<button class="admin-delete-btn" data-theme-id="${t.id}">🗑️</button>` : ""}
      </div>
    `).join("") || `<p class="modal-note">Sem temas neste nível ainda.</p>`;

    el.adminThemeList.querySelectorAll(".admin-toggle-active").forEach((cb) => {
      cb.addEventListener("change", () => {
        const theme = findTheme(lvl, cb.dataset.themeId);
        toggleThemeActive(lvl, theme);
        renderAdminThemeList();
      });
    });
    el.adminThemeList.querySelectorAll(".admin-edit-btn").forEach((btn) => {
      btn.addEventListener("click", () => openAdminThemeEditor(lvl, btn.dataset.themeId));
    });
    el.adminThemeList.querySelectorAll(".admin-delete-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const confirmed = await showConfirm("Apagar este tema e todas as suas frases?", {
          title: "Apagar tema?", okLabel: "Apagar", danger: true
        });
        if (!confirmed) return;
        deleteCustomTheme(lvl, btn.dataset.themeId);
        if (state.adminEditingThemeId === btn.dataset.themeId) el.adminThemeEditor.classList.add("hidden");
        renderAdminThemeList();
      });
    });
  }

  function openAdminThemeEditor(lvl, themeId) {
    const theme = findTheme(lvl, themeId);
    if (!theme) return;
    state.adminEditingThemeId = themeId;
    el.adminEditingThemeName.textContent = theme.name;
    el.adminSentenceList.innerHTML = theme.sentences.map((s) => `
      <div class="admin-sentence-row">
        <span>${s.words.join(" ")} <em>— ${s.translation}</em></span>
        ${theme.custom ? `<button class="admin-delete-btn" data-sentence-id="${s.id}">🗑️</button>` : ""}
      </div>
    `).join("") || `<p class="modal-note">Ainda sem frases neste tema.</p>`;

    el.adminSentenceList.querySelectorAll(".admin-delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        deleteSentenceFromCustomTheme(lvl, themeId, btn.dataset.sentenceId);
        openAdminThemeEditor(lvl, themeId);
        renderAdminThemeList();
      });
    });

    el.adminNewSentenceForm.classList.toggle("hidden", !theme.custom);
    el.adminThemeEditor.classList.remove("hidden");
  }

  el.btnAdmin.addEventListener("click", () => {
    renderAdminLevelSelect();
    renderAdminThemeList();
    el.adminThemeEditor.classList.add("hidden");
    el.modalAdmin.classList.remove("hidden");
  });

  el.adminLevelSelect.addEventListener("change", () => {
    renderAdminThemeList();
    el.adminThemeEditor.classList.add("hidden");
  });

  el.adminNewThemeForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = el.adminNewThemeName.value.trim();
    if (!name) return;
    addCustomTheme(state.adminEditingLevel, name);
    el.adminNewThemeName.value = "";
    renderAdminThemeList();
  });

  el.adminNewSentenceForm.addEventListener("submit", (e) => {
    e.preventDefault();
    addSentenceToCustomTheme(state.adminEditingLevel, state.adminEditingThemeId, {
      en: el.adminSentenceEn.value,
      pt: el.adminSentencePt.value,
      grammar: el.adminSentenceGrammar.value,
      tag: el.adminSentenceTag.value
    });
    el.adminNewSentenceForm.reset();
    openAdminThemeEditor(state.adminEditingLevel, state.adminEditingThemeId);
    renderAdminThemeList();
  });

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
  [el.modalProgress, el.modalRanking, el.modalAdmin].forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.add("hidden");
    });
  });

  /* ---------------- Arranque ---------------- */
  updateHeaderStats();
  showLevelSelect();
})();
