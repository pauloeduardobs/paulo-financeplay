(function () {
  'use strict';

  const DATA = window.FINANCEPLAY_DATA;
  const STORAGE_KEY = 'financeplay_state_v1';

  const DEFAULT_CALC = {
    principal: 1000,
    monthly: 200,
    rate: 0.8,
    years: 10,
    rateMode: 'monthly',
    compareSimple: true
  };

  const DEFAULT_CHAT = [
    {
      user: false,
      text: 'Olá! Sou o tutor educativo do FinancePlay. Pergunte sobre inflação, renda fixa, Tesouro Direto, juros compostos, reserva de emergência ou outros conceitos.'
    }
  ];

  function createDefaultState() {
    return {
      completedLessons: [],
      quizBestScores: {},
      activeChallengeId: DATA.challenges[0].id,
      calc: { ...DEFAULT_CALC },
      chatHistory: [...DEFAULT_CHAT]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      return {
        completedLessons: Array.isArray(parsed.completedLessons)
          ? parsed.completedLessons.filter((id) => DATA.lessons.some((l) => l.id === id))
          : base.completedLessons,
        quizBestScores:
          parsed.quizBestScores && typeof parsed.quizBestScores === 'object'
            ? parsed.quizBestScores
            : base.quizBestScores,
        activeChallengeId: DATA.challenges.some((c) => c.id === parsed.activeChallengeId)
          ? parsed.activeChallengeId
          : base.activeChallengeId,
        calc: {
          ...DEFAULT_CALC,
          ...(parsed.calc && typeof parsed.calc === 'object' ? parsed.calc : {})
        },
        chatHistory:
          Array.isArray(parsed.chatHistory) && parsed.chatHistory.length > 0
            ? parsed.chatHistory.slice(-40)
            : base.chatHistory
      };
    } catch (_err) {
      return createDefaultState();
    }
  }

  let state = loadState();
  let lessonFilter = 'all';
  let lastChartData = null;

  // Quiz session state
  let quizSession = {
    index: 0,
    score: 0,
    chosen: false,
    finished: false,
    answers: []
  };

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore quota/storage errors in restricted contexts
    }
  }

  // Formatting helpers
  const money = (n) =>
    n.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 2
    });

  function formatCompactMoney(n) {
    if (n >= 1e9) return `R$ ${(n / 1e9).toFixed(1).replace('.', ',')} bi`;
    if (n >= 1e6) return `R$ ${(n / 1e6).toFixed(1).replace('.', ',')} mi`;
    if (n >= 1e3) return `R$ ${(n / 1e3).toFixed(1).replace('.', ',')} mil`;
    return `R$ ${Math.round(n)}`;
  }

  function normalizeText(str) {
    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  // Navigation
  function go(id, options = {}) {
    if (!DATA.titles[id]) return;

    document.querySelectorAll('.page').forEach((page) => {
      page.classList.toggle('active', page.id === id);
    });

    let activeNavBtn = null;
    document.querySelectorAll('#mainNav button').forEach((btn) => {
      const isMatch = btn.dataset.page === id;
      btn.classList.toggle('active', isMatch);
      if (isMatch) {
        btn.setAttribute('aria-current', 'page');
        activeNavBtn = btn;
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    if (activeNavBtn && typeof activeNavBtn.scrollIntoView === 'function') {
      activeNavBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }

    document.getElementById('pagetitle').textContent = DATA.titles[id][0];
    document.getElementById('pagesub').textContent = DATA.titles[id][1];
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (id === 'juros') calculate();

    if (id === 'aprender' && options.lessonId) {
      lessonFilter = 'all';
      renderLessons(options.lessonId);
    }
  }

  // Dashboard & Profile
  function getTotalQuizStats() {
    const totalQuestions = DATA.challenges.reduce((acc, c) => acc + c.questions.length, 0);
    const maxPoints = totalQuestions * 10;
    let earnedPoints = 0;
    let completedChallenges = 0;

    DATA.challenges.forEach((c) => {
      if (Object.prototype.hasOwnProperty.call(state.quizBestScores, c.id)) {
        completedChallenges += 1;
        earnedPoints += Math.min(c.questions.length * 10, Number(state.quizBestScores[c.id]) || 0);
      }
    });

    return { maxPoints, earnedPoints, completedChallenges, totalChallenges: DATA.challenges.length };
  }

  function computeLevel(lessonsCount, earnedPoints) {
    const score = lessonsCount * 15 + earnedPoints;
    if (score >= 170) return ['Estrategista', 'Base sólida construída'];
    if (score >= 100) return ['Praticante', 'Evoluindo com consistência'];
    if (score >= 30) return ['Explorador', 'Ótimo começo de trilha'];
    return ['Iniciante', 'Sua jornada começou'];
  }

  function updateDashboard() {
    const totalLessons = DATA.lessons.length;
    const completedCount = state.completedLessons.length;
    const pct = Math.round((completedCount / totalLessons) * 100);
    const quizStats = getTotalQuizStats();
    const [levelName, levelNote] = computeLevel(completedCount, quizStats.earnedPoints);

    document.getElementById('statLessons').textContent = `${completedCount} / ${totalLessons}`;
    document.getElementById('statLessonsNote').textContent =
      completedCount === totalLessons ? 'Todas as aulas concluídas!' : 'Continue evoluindo';
    document.getElementById('statPoints').textContent = `${quizStats.earnedPoints} / ${quizStats.maxPoints}`;
    document.getElementById('statChallenges').textContent = `${quizStats.completedChallenges} / ${quizStats.totalChallenges}`;
    document.getElementById('statLevel').textContent = levelName;
    document.getElementById('statLevelNote').textContent = levelNote;

    document.getElementById('dashProgressLabel').textContent = `${pct}% da trilha inicial concluída`;
    document.getElementById('dashProgressBar').style.width = `${pct}%`;

    document.getElementById('profileSummaryText').textContent =
      `${completedCount} ${completedCount === 1 ? 'aula' : 'aulas'} · ${quizStats.earnedPoints} pts · ${levelName}`;

    // Recommend next incomplete challenge
    const nextChallenge =
      DATA.challenges.find((c) => !Object.prototype.hasOwnProperty.call(state.quizBestScores, c.id)) ||
      DATA.challenges[0];
    document.getElementById('dashChallengeTitle').textContent = nextChallenge.title;
    document.getElementById('dashChallengeDesc').textContent = nextChallenge.description;
    document.getElementById('dashChallengeBtn').dataset.challengeId = nextChallenge.id;
  }

  // Lessons (Aprender)
  function renderLessons(highlightId = null) {
    const total = DATA.lessons.length;
    const completedCount = state.completedLessons.length;
    const pct = Math.round((completedCount / total) * 100);

    document.getElementById('lessonsSummary').textContent =
      `${completedCount} de ${total} aulas concluídas · Conteúdos curtos para construir sua base financeira.`;
    document.getElementById('lessonsBadge').textContent = `${pct}% CONCLUÍDO`;
    document.getElementById('lessonsProgressBar').style.width = `${pct}%`;

    document.querySelectorAll('.filter-chip').forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.filter === lessonFilter);
    });

    const container = document.getElementById('lessonsList');
    container.replaceChildren();

    const filtered = DATA.lessons.filter((lesson) => {
      const isDone = state.completedLessons.includes(lesson.id);
      if (lessonFilter === 'done') return isDone;
      if (lessonFilter === 'pending') return !isDone;
      return true;
    });

    if (filtered.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'muted';
      empty.textContent =
        lessonFilter === 'done'
          ? 'Você ainda não concluiu nenhuma aula.'
          : 'Parabéns! Todas as aulas foram concluídas.';
      container.appendChild(empty);
      return;
    }

    filtered.forEach((lesson) => {
      const isDone = state.completedLessons.includes(lesson.id);
      const card = document.createElement('div');
      card.className = 'lesson' + (isDone ? ' done' : '') + (highlightId === lesson.id ? ' highlighted' : '');
      card.id = `lesson-${lesson.id}`;

      const head = document.createElement('div');
      head.className = 'lesson-head';

      const title = document.createElement('h3');
      title.textContent = lesson.title;

      const tag = document.createElement('span');
      tag.className = 'lesson-tag';
      tag.textContent = lesson.tag;

      head.append(title, tag);

      const body = document.createElement('p');
      body.textContent = lesson.body;

      const actions = document.createElement('div');
      actions.className = 'lesson-actions';

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = isDone ? 'btn secondary small' : 'btn ghost small';
      toggleBtn.textContent = isDone ? '✓ Concluída (desmarcar)' : 'Marcar como concluída';
      toggleBtn.addEventListener('click', () => toggleLesson(lesson.id));

      const extraBtn = document.createElement('button');
      extraBtn.type = 'button';
      extraBtn.className = 'btn secondary small';
      extraBtn.textContent = lesson.actionLabel;
      extraBtn.addEventListener('click', () => {
        go(lesson.actionPage);
        if (lesson.actionAsk) {
          ask(lesson.actionAsk);
        }
      });

      actions.append(toggleBtn, extraBtn);
      card.append(head, body, actions);
      container.appendChild(card);

      if (highlightId === lesson.id) {
        setTimeout(() => {
          card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 120);
      }
    });
  }

  function toggleLesson(lessonId) {
    const idx = state.completedLessons.indexOf(lessonId);
    if (idx >= 0) {
      state.completedLessons.splice(idx, 1);
    } else {
      state.completedLessons.push(lessonId);
    }
    saveState();
    renderLessons();
    updateDashboard();
  }

  // Compound Interest Calculator
  function syncCalcInputsFromState() {
    document.getElementById('principal').value = state.calc.principal;
    document.getElementById('monthly').value = state.calc.monthly;
    document.getElementById('rate').value = state.calc.rate;
    document.getElementById('years').value = state.calc.years;
    document.getElementById('compareSimple').checked = Boolean(state.calc.compareSimple);

    const isAnnual = state.calc.rateMode === 'annual';
    document.getElementById('rateLabel').textContent = isAnnual ? 'Taxa anual (%)' : 'Taxa mensal (%)';
    document.getElementById('rate').max = isAnnual ? '500' : '50';

    document.querySelectorAll('.seg-btn[data-rate-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.rateMode === state.calc.rateMode);
    });
  }

  function readAndClampCalc(enforceInputSync = false) {
    const principalEl = document.getElementById('principal');
    const monthlyEl = document.getElementById('monthly');
    const rateEl = document.getElementById('rate');
    const yearsEl = document.getElementById('years');
    const warningEl = document.getElementById('calcWarning');

    const warnings = [];
    const maxRate = state.calc.rateMode === 'annual' ? 500 : 50;

    let p = Number(principalEl.value);
    if (!Number.isFinite(p) || p < 0) {
      if (principalEl.value !== '') warnings.push('Valor inicial ajustado para mínimo de R$ 0.');
      p = 0;
    } else if (p > 100000000) {
      warnings.push('Valor inicial limitado a R$ 100.000.000.');
      p = 100000000;
    }

    let m = Number(monthlyEl.value);
    if (!Number.isFinite(m) || m < 0) {
      if (monthlyEl.value !== '') warnings.push('Aporte mensal ajustado para mínimo de R$ 0.');
      m = 0;
    } else if (m > 10000000) {
      warnings.push('Aporte mensal limitado a R$ 10.000.000.');
      m = 10000000;
    }

    let rawRate = Number(rateEl.value);
    if (!Number.isFinite(rawRate) || rawRate < 0) {
      if (rateEl.value !== '') warnings.push('Taxa ajustada para mínimo de 0%.');
      rawRate = 0;
    } else if (rawRate > maxRate) {
      warnings.push(`Taxa limitada a ${maxRate}% para evitar distorção numérica.`);
      rawRate = maxRate;
    }

    let y = Math.round(Number(yearsEl.value));
    if (!Number.isFinite(y) || y < 1) {
      if (yearsEl.value !== '') warnings.push('Período ajustado para mínimo de 1 ano.');
      y = 1;
    } else if (y > 50) {
      warnings.push('Período limitado a 50 anos.');
      y = 50;
    }

    if (enforceInputSync) {
      principalEl.value = p;
      monthlyEl.value = m;
      rateEl.value = rawRate;
      yearsEl.value = y;
    }

    if (warnings.length > 0) {
      warningEl.textContent = warnings[0];
      warningEl.hidden = false;
    } else {
      warningEl.hidden = true;
    }

    state.calc.principal = p;
    state.calc.monthly = m;
    state.calc.rate = rawRate;
    state.calc.years = y;
    saveState();

    return { p, m, rawRate, y };
  }

  function calculate(enforceInputSync = false) {
    const { p, m, rawRate, y } = readAndClampCalc(enforceInputSync);
    const r =
      state.calc.rateMode === 'annual'
        ? Math.pow(1 + rawRate / 100, 1 / 12) - 1
        : rawRate / 100;

    const totalMonths = y * 12;
    const step = Math.max(1, Math.floor(totalMonths / 60));

    let compound = p;
    const points = [{ month: 0, invested: p, compound: p, simple: p }];

    for (let i = 1; i <= totalMonths; i++) {
      compound = compound * (1 + r) + m;
      const invested = p + m * i;
      const simple = p * (1 + r * i) + invested - p + m * r * ((i * (i - 1)) / 2);

      if (i % step === 0 || i === totalMonths) {
        points.push({
          month: i,
          invested,
          compound: Number.isFinite(compound) ? compound : Number.MAX_SAFE_INTEGER,
          simple: Number.isFinite(simple) ? simple : Number.MAX_SAFE_INTEGER
        });
      }
    }

    const last = points[points.length - 1];
    document.getElementById('invested').textContent = money(last.invested);
    document.getElementById('earnings').textContent = money(last.compound - last.invested);
    document.getElementById('final').textContent = money(last.compound);

    const diff = last.compound - last.simple;
    const diffNote = document.getElementById('simpleDiffNote');
    if (diff > 0.01) {
      diffNote.textContent = `Neste cenário, os juros compostos geram ${money(diff)} a mais que os juros simples (${money(last.simple)} no total).`;
    } else {
      diffNote.textContent = 'Com taxa 0% ou prazo curto, a diferença entre juros simples e compostos é nula ou mínima.';
    }

    document.getElementById('legendSimple').style.display = state.calc.compareSimple ? 'inline' : 'none';
    drawChart(points, totalMonths);
  }

  function drawChart(points, totalMonths) {
    const svg = document.getElementById('chart');
    const width = 700;
    const height = 240;
    const padLeft = 72;
    const padRight = 14;
    const padTop = 16;
    const padBottom = 28;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;

    const showSimple = Boolean(state.calc.compareSimple);
    const maxVal = Math.max(
      ...points.map((pt) => Math.max(pt.compound, showSimple ? pt.simple : 0, pt.invested)),
      100
    );

    const getX = (month) => padLeft + (month / totalMonths) * plotW;
    const getY = (val) => padTop + plotH - (val / maxVal) * plotH;

    const buildPath = (key) =>
      points
        .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(pt.month).toFixed(2)} ${getY(pt[key]).toFixed(2)}`)
        .join(' ');

    const ns = 'http://www.w3.org/2000/svg';
    svg.replaceChildren();

    // Gradient
    const defs = document.createElementNS(ns, 'defs');
    const grad = document.createElementNS(ns, 'linearGradient');
    grad.setAttribute('id', 'areaGrad');
    grad.setAttribute('x1', '0');
    grad.setAttribute('x2', '0');
    grad.setAttribute('y1', '0');
    grad.setAttribute('y2', '1');
    const s1 = document.createElementNS(ns, 'stop');
    s1.setAttribute('offset', '0%');
    s1.setAttribute('stop-color', '#35d39a');
    s1.setAttribute('stop-opacity', '0.25');
    const s2 = document.createElementNS(ns, 'stop');
    s2.setAttribute('offset', '100%');
    s2.setAttribute('stop-color', '#35d39a');
    s2.setAttribute('stop-opacity', '0');
    grad.append(s1, s2);
    defs.appendChild(grad);
    svg.appendChild(defs);

    // Y grid & labels
    [0, 0.33, 0.66, 1].forEach((ratio) => {
      const val = maxVal * ratio;
      const y = getY(val);
      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', padLeft);
      line.setAttribute('x2', width - padRight);
      line.setAttribute('y1', y);
      line.setAttribute('y2', y);
      line.setAttribute('class', 'chart-grid-line');
      svg.appendChild(line);

      const label = document.createElementNS(ns, 'text');
      label.setAttribute('x', padLeft - 8);
      label.setAttribute('y', y + 4);
      label.setAttribute('text-anchor', 'end');
      label.setAttribute('class', 'chart-axis-text');
      label.textContent = formatCompactMoney(val);
      svg.appendChild(label);
    });

    // X axis labels
    const years = Math.round(totalMonths / 12);
    const xTicks = years >= 2 ? [0, Math.round(years / 2), years] : [0, years];
    xTicks.forEach((yr, idx) => {
      const x = getX(yr * 12);
      const label = document.createElementNS(ns, 'text');
      label.setAttribute('x', x);
      label.setAttribute('y', height - 6);
      label.setAttribute(
        'text-anchor',
        idx === 0 ? 'start' : idx === xTicks.length - 1 ? 'end' : 'middle'
      );
      label.setAttribute('class', 'chart-axis-text');
      label.textContent = `Ano ${yr}`;
      svg.appendChild(label);
    });

    // Area fill
    const compoundPathD = buildPath('compound');
    const areaPath = document.createElementNS(ns, 'path');
    areaPath.setAttribute(
      'd',
      `${compoundPathD} L ${getX(totalMonths).toFixed(2)} ${(padTop + plotH).toFixed(2)} L ${padLeft} ${(padTop + plotH).toFixed(2)} Z`
    );
    areaPath.setAttribute('fill', 'url(#areaGrad)');
    svg.appendChild(areaPath);

    // Invested line
    const investedPath = document.createElementNS(ns, 'path');
    investedPath.setAttribute('d', buildPath('invested'));
    investedPath.setAttribute('fill', 'none');
    investedPath.setAttribute('stroke', '#6da8ff');
    investedPath.setAttribute('stroke-width', '2.5');
    investedPath.setAttribute('stroke-dasharray', '6 5');
    investedPath.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.appendChild(investedPath);

    // Simple interest line
    if (showSimple) {
      const simplePath = document.createElementNS(ns, 'path');
      simplePath.setAttribute('d', buildPath('simple'));
      simplePath.setAttribute('fill', 'none');
      simplePath.setAttribute('stroke', '#f5c76b');
      simplePath.setAttribute('stroke-width', '2.5');
      simplePath.setAttribute('stroke-dasharray', '3 4');
      simplePath.setAttribute('vector-effect', 'non-scaling-stroke');
      svg.appendChild(simplePath);
    }

    // Compound line
    const compoundPath = document.createElementNS(ns, 'path');
    compoundPath.setAttribute('d', compoundPathD);
    compoundPath.setAttribute('fill', 'none');
    compoundPath.setAttribute('stroke', '#35d39a');
    compoundPath.setAttribute('stroke-width', '3.5');
    compoundPath.setAttribute('stroke-linecap', 'round');
    compoundPath.setAttribute('stroke-linejoin', 'round');
    compoundPath.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.appendChild(compoundPath);

    // Crosshair group for hover/touch
    const guide = document.createElementNS(ns, 'line');
    guide.setAttribute('y1', padTop);
    guide.setAttribute('y2', padTop + plotH);
    guide.setAttribute('stroke', '#4d6b8d');
    guide.setAttribute('stroke-dasharray', '3 3');
    guide.setAttribute('visibility', 'hidden');
    svg.appendChild(guide);

    const dotCompound = document.createElementNS(ns, 'circle');
    dotCompound.setAttribute('r', '5');
    dotCompound.setAttribute('fill', '#35d39a');
    dotCompound.setAttribute('stroke', '#08111f');
    dotCompound.setAttribute('stroke-width', '2');
    dotCompound.setAttribute('visibility', 'hidden');
    svg.appendChild(dotCompound);

    lastChartData = {
      points,
      totalMonths,
      padLeft,
      plotW,
      getX,
      getY,
      guide,
      dotCompound
    };
  }

  function handleChartPointer(clientX) {
    if (!lastChartData) return;
    const container = document.getElementById('chartContainer');
    const tooltip = document.getElementById('chartTooltip');
    const rect = container.getBoundingClientRect();
    if (!rect.width) return;

    const svgX = ((clientX - rect.left) / rect.width) * 700;
    const { points, totalMonths, padLeft, plotW, getX, getY, guide, dotCompound } = lastChartData;
    const clampedX = Math.max(padLeft, Math.min(padLeft + plotW, svgX));
    const targetMonth = ((clampedX - padLeft) / plotW) * totalMonths;

    let nearest = points[0];
    let minDiff = Infinity;
    for (const pt of points) {
      const diff = Math.abs(pt.month - targetMonth);
      if (diff < minDiff) {
        minDiff = diff;
        nearest = pt;
      }
    }

    const x = getX(nearest.month);
    const y = getY(nearest.compound);
    guide.setAttribute('x1', x);
    guide.setAttribute('x2', x);
    guide.setAttribute('visibility', 'visible');
    dotCompound.setAttribute('cx', x);
    dotCompound.setAttribute('cy', y);
    dotCompound.setAttribute('visibility', 'visible');

    const yr = Math.floor(nearest.month / 12);
    const mo = nearest.month % 12;
    const periodLabel = nearest.month === 0 ? 'Início (Mês 0)' : `Ano ${yr}${mo ? ` · Mês ${mo}` : ''}`;

    tooltip.replaceChildren();
    const title = document.createElement('strong');
    title.textContent = periodLabel;
    tooltip.appendChild(title);

    const lines = [
      `Compostos: ${money(nearest.compound)}`,
      state.calc.compareSimple ? `Simples: ${money(nearest.simple)}` : null,
      `Aportado: ${money(nearest.invested)}`
    ].filter(Boolean);

    lines.forEach((lineText) => {
      const div = document.createElement('div');
      div.textContent = lineText;
      tooltip.appendChild(div);
    });

    const pctLeft = (x / 700) * 100;
    tooltip.style.left = pctLeft > 58 ? 'auto' : `${Math.max(8, (x / 700) * rect.width + 10)}px`;
    tooltip.style.right = pctLeft > 58 ? `${Math.max(8, rect.width - (x / 700) * rect.width + 10)}px` : 'auto';
    tooltip.hidden = false;
  }

  function hideChartTooltip() {
    document.getElementById('chartTooltip').hidden = true;
    if (lastChartData) {
      lastChartData.guide.setAttribute('visibility', 'hidden');
      lastChartData.dotCompound.setAttribute('visibility', 'hidden');
    }
  }

  function resetCalc() {
    state.calc = { ...DEFAULT_CALC };
    saveState();
    syncCalcInputsFromState();
    calculate(true);
  }

  // FinancePlay IA (Tutor Demo)
  function replyFor(question) {
    const normalized = normalizeText(question);
    const matches = DATA.knowledgeBase.filter((entry) =>
      entry.keywords.some((kw) => normalized.includes(kw))
    );

    if (matches.length === 1) {
      return matches[0].text;
    }

    if (matches.length > 1) {
      return matches
        .slice(0, 2)
        .map((m) => `${m.title}: ${m.text}`)
        .join('\n\n');
    }

    return 'Boa pergunta! Nesta versão demonstrativa offline, reconheço temas como inflação, IPCA, renda fixa, Selic, CDI, CDB, FGC, Tesouro Direto, ações, diversificação, juros compostos e reserva de emergência. Tente perguntar sobre um desses assuntos!';
  }

  function appendChatBubble(text, isUser = false) {
    const box = document.getElementById('chatbox');
    const bubble = document.createElement('div');
    bubble.className = 'bubble' + (isUser ? ' user' : '');

    const sender = document.createElement('small');
    sender.textContent = isUser ? 'VOCÊ' : 'FINANCEPLAY';

    const msg = document.createElement('span');
    msg.textContent = text;

    bubble.append(sender, msg);
    box.appendChild(bubble);
    box.scrollTop = box.scrollHeight;
  }

  function renderChatHistory() {
    const box = document.getElementById('chatbox');
    box.replaceChildren();
    state.chatHistory.forEach((item) => appendChatBubble(item.text, item.user));
  }

  function sendChat() {
    const input = document.getElementById('chatinput');
    const question = input.value.trim();
    if (!question) return;

    state.chatHistory.push({ user: true, text: question });
    appendChatBubble(question, true);
    input.value = '';
    saveState();

    setTimeout(() => {
      const answer = replyFor(question);
      state.chatHistory.push({ user: false, text: answer });
      state.chatHistory = state.chatHistory.slice(-40);
      saveState();
      appendChatBubble(answer, false);
    }, 220);
  }

  function ask(question) {
    document.getElementById('chatinput').value = question;
    sendChat();
  }

  function clearChat() {
    state.chatHistory = [...DEFAULT_CHAT];
    saveState();
    renderChatHistory();
  }

  // Quizzes (3 Desafios)
  function getActiveChallenge() {
    return DATA.challenges.find((c) => c.id === state.activeChallengeId) || DATA.challenges[0];
  }

  function renderChallengeTabs() {
    const tabsEl = document.getElementById('challengeTabs');
    tabsEl.replaceChildren();

    DATA.challenges.forEach((challenge) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      const isActive = challenge.id === state.activeChallengeId;
      btn.className = 'challenge-tab' + (isActive ? ' active' : '');
      btn.setAttribute('aria-selected', String(isActive));

      const best = state.quizBestScores[challenge.id];
      const maxPts = challenge.questions.length * 10;
      btn.textContent =
        typeof best === 'number'
          ? `${challenge.shortTitle} (${best}/${maxPts})`
          : challenge.shortTitle;

      btn.addEventListener('click', () => selectChallenge(challenge.id));
      tabsEl.appendChild(btn);
    });
  }

  function selectChallenge(challengeId) {
    state.activeChallengeId = challengeId;
    saveState();
    quizSession = { index: 0, score: 0, chosen: false, finished: false, answers: [] };
    renderChallengeTabs();
    renderQuiz();
  }

  function renderQuiz() {
    const challenge = getActiveChallenge();
    const total = challenge.questions.length;

    document.getElementById('quizTitle').textContent = challenge.title;
    document.getElementById('quizSubtitle').textContent = challenge.description;

    const optionsEl = document.getElementById('options');
    const feedbackEl = document.getElementById('feedback');
    const nextBtn = document.getElementById('nextbtn');

    optionsEl.replaceChildren();
    feedbackEl.replaceChildren();

    if (quizSession.finished) {
      const maxPts = total * 10;
      const bestPts = state.quizBestScores[challenge.id] || quizSession.score;
      document.getElementById('quizcount').textContent = 'CONCLUÍDO';
      document.getElementById('quizprogress').style.width = '100%';
      document.getElementById('question').textContent =
        `Você concluiu o desafio! Pontuação: ${quizSession.score} de ${maxPts} pontos (recorde: ${bestPts}).`;

      const reviewWrap = document.createElement('div');
      reviewWrap.className = 'quiz-review';

      quizSession.answers.forEach((entry, idx) => {
        const item = document.createElement('div');
        item.className = 'quiz-review-item ' + (entry.correct ? 'ok' : 'fail');

        const header = document.createElement('strong');
        header.textContent = `${idx + 1}. ${entry.correct ? 'Acertou' : 'Errou'} — ${entry.question}`;
        const detail = document.createElement('div');
        detail.className = 'muted';
        detail.textContent = entry.explanation;

        item.append(header, detail);
        reviewWrap.appendChild(item);
      });

      optionsEl.appendChild(reviewWrap);
      nextBtn.disabled = true;
      nextBtn.textContent = 'Desafio concluído';
      return;
    }

    const q = challenge.questions[quizSession.index];
    document.getElementById('quizcount').textContent = `PERGUNTA ${quizSession.index + 1} DE ${total}`;
    document.getElementById('quizprogress').style.width = `${((quizSession.index + 1) / total) * 100}%`;
    document.getElementById('question').textContent = q.q;

    nextBtn.disabled = true;
    nextBtn.textContent =
      quizSession.index === total - 1 ? 'Ver resultado' : 'Próxima pergunta →';
    quizSession.chosen = false;

    q.o.forEach((optionText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option';
      btn.textContent = `${String.fromCharCode(65 + idx)}.  ${optionText}`;
      btn.addEventListener('click', () => answerQuestion(idx, btn));
      optionsEl.appendChild(btn);
    });
  }

  function answerQuestion(selectedIdx, selectedBtn) {
    if (quizSession.chosen) return;
    quizSession.chosen = true;

    const challenge = getActiveChallenge();
    const q = challenge.questions[quizSession.index];
    const buttons = Array.from(document.querySelectorAll('#options .option'));

    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.a) btn.classList.add('correct');
    });

    const isCorrect = selectedIdx === q.a;
    if (isCorrect) {
      quizSession.score += 10;
    } else {
      selectedBtn.classList.add('wrong');
    }

    quizSession.answers.push({
      question: q.q,
      correct: isCorrect,
      explanation: q.e
    });

    const feedbackBox = document.createElement('div');
    feedbackBox.className = 'feedback';
    const title = document.createElement('strong');
    title.textContent = isCorrect ? 'Muito bem! Resposta correta.' : 'Quase! Vamos aprender.';
    const br = document.createElement('br');
    const expl = document.createElement('span');
    expl.textContent = q.e;

    feedbackBox.append(title, br, expl);
    const feedbackEl = document.getElementById('feedback');
    feedbackEl.replaceChildren(feedbackBox);

    document.getElementById('nextbtn').disabled = false;
  }

  function nextQuestion() {
    if (!quizSession.chosen) return;
    const challenge = getActiveChallenge();
    if (quizSession.index < challenge.questions.length - 1) {
      quizSession.index += 1;
      renderQuiz();
    } else {
      quizSession.finished = true;
      const prevBest = state.quizBestScores[challenge.id] || 0;
      state.quizBestScores[challenge.id] = Math.max(prevBest, quizSession.score);
      saveState();
      renderChallengeTabs();
      updateDashboard();
      renderQuiz();
    }
  }

  function restartQuiz() {
    quizSession = { index: 0, score: 0, chosen: false, finished: false, answers: [] };
    renderQuiz();
  }

  // Event Binding
  function bindEvents() {
    // Sidebar nav
    document.querySelectorAll('#mainNav button').forEach((btn) => {
      btn.addEventListener('click', () => go(btn.dataset.page));
    });

    // Dashboard shortcuts
    document.querySelectorAll('[data-go]').forEach((el) => {
      el.addEventListener('click', () => {
        go(el.dataset.go, { lessonId: el.dataset.lessonTarget || null });
      });
    });

    document.getElementById('dashChallengeBtn').addEventListener('click', (e) => {
      const targetId = e.currentTarget.dataset.challengeId || DATA.challenges[0].id;
      selectChallenge(targetId);
      go('quiz');
    });

    // Profile menu
    const profileBtn = document.getElementById('profileBtn');
    const profileMenu = document.getElementById('profileMenu');
    profileBtn.addEventListener('click', () => {
      const willOpen = profileMenu.hidden;
      profileMenu.hidden = !willOpen;
      profileBtn.setAttribute('aria-expanded', String(willOpen));
    });

    document.addEventListener('click', (e) => {
      if (!profileMenu.hidden && !e.target.closest('.profile-wrap')) {
        profileMenu.hidden = true;
        profileBtn.setAttribute('aria-expanded', 'false');
      }
    });

    document.getElementById('resetProgressBtn').addEventListener('click', () => {
      if (!window.confirm('Deseja apagar suas aulas concluídas, pontuação dos quizzes e histórico do chat?')) {
        return;
      }
      state = createDefaultState();
      saveState();
      profileMenu.hidden = true;
      profileBtn.setAttribute('aria-expanded', 'false');
      syncCalcInputsFromState();
      calculate(true);
      renderLessons();
      renderChatHistory();
      renderChallengeTabs();
      restartQuiz();
      updateDashboard();
    });

    // Lesson filters
    document.querySelectorAll('.filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        lessonFilter = chip.dataset.filter;
        renderLessons();
      });
    });

    // Calculator
    ['principal', 'monthly', 'rate', 'years'].forEach((id) => {
      const input = document.getElementById(id);
      input.addEventListener('input', () => calculate(false));
      input.addEventListener('blur', () => calculate(true));
    });

    document.querySelectorAll('.seg-btn[data-rate-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.rateMode;
        if (nextMode === state.calc.rateMode) return;
        const current = state.calc.rate;
        // Convert displayed rate nicely when switching mode
        if (nextMode === 'annual') {
          state.calc.rate = Number(((Math.pow(1 + current / 100, 12) - 1) * 100).toFixed(2));
        } else {
          state.calc.rate = Number(((Math.pow(1 + current / 100, 1 / 12) - 1) * 100).toFixed(2));
        }
        state.calc.rateMode = nextMode;
        syncCalcInputsFromState();
        calculate(true);
      });
    });

    document.getElementById('compareSimple').addEventListener('change', (e) => {
      state.calc.compareSimple = e.target.checked;
      saveState();
      calculate(false);
    });

    document.getElementById('calcBtn').addEventListener('click', () => calculate(true));
    document.getElementById('resetCalcBtn').addEventListener('click', resetCalc);

    // Chart hover / touch
    const chartContainer = document.getElementById('chartContainer');
    chartContainer.addEventListener('mousemove', (e) => handleChartPointer(e.clientX));
    chartContainer.addEventListener('mouseleave', hideChartTooltip);
    chartContainer.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches && e.touches[0]) handleChartPointer(e.touches[0].clientX);
      },
      { passive: true }
    );
    chartContainer.addEventListener('touchend', hideChartTooltip);

    // Chat IA
    document.getElementById('sendChatBtn').addEventListener('click', sendChat);
    document.getElementById('clearChatBtn').addEventListener('click', clearChat);
    document.getElementById('chatinput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') sendChat();
    });
    document.querySelectorAll('#chatSuggestions button[data-ask]').forEach((btn) => {
      btn.addEventListener('click', () => ask(btn.dataset.ask));
    });

    // Quiz
    document.getElementById('nextbtn').addEventListener('click', nextQuestion);
    document.getElementById('restartQuizBtn').addEventListener('click', restartQuiz);
  }

  // Initialize
  function init() {
    bindEvents();
    syncCalcInputsFromState();
    calculate(true);
    renderLessons();
    renderChatHistory();
    renderChallengeTabs();
    renderQuiz();
    updateDashboard();
  }

  init();
})();
