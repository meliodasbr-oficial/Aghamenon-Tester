
(function () {
  "use strict";

  /* ---------- utilidades ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => Math.round(n).toLocaleString("pt-BR");
  const read = (k, f) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null || v === undefined ? f : v; } catch { return f; } };
  const dayKey = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const toast = (m, t) => { if (typeof window.showToast === "function") window.showToast(m, t || "success"); };
  const reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const KEY = "at_profile_data";
  const session = read("at_session", null);

  function rng(seed) {
    let a = 0;
    for (let i = 0; i < seed.length; i++) a = (a * 31 + seed.charCodeAt(i)) >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const GRADS = [["#7c3aed", "#22d3ee"], ["#f97316", "#facc15"], ["#22c55e", "#14b8a6"], ["#ec4899", "#8b5cf6"], ["#3b82f6", "#06b6d4"], ["#ef4444", "#f59e0b"]];
  const TITLES = ["Iniciante", "Aprendiz", "Estudioso", "Dedicado", "Avançado", "Especialista", "Mestre", "Elite", "Lenda", "Aghamenon Obsidian"];
  const MODES = { focus: { l: "Foco", m: 25 }, short: { l: "Pausa curta", m: 5 }, long: { l: "Pausa longa", m: 15 } };

  /* ---------- estado ---------- */
  function defaults() {
    const users = read("at_users", []);
    const u = session ? users.find((x) => x.id === session.id) : null;
    const now = Date.now();
    return {
      profile: {
        name: (session && session.name) || "Estudante",
        username: ((session && session.email) || "estudante").split("@")[0].toLowerCase().replace(/[^a-z0-9_.]/g, "") || "estudante",
        bio: "Construindo conhecimento todos os dias.",
        goal: "ENEM",
        color: 0,
        photo: null, frame: "ouro", userChangedAt: null,
        since: u && u.createdAt ? new Date(u.createdAt).getFullYear() : new Date().getFullYear(),
      },
      rank: 14, demoPlan: null,
      xp: 4600, minutes: 2520, streak: 5, best: 12,
      lastCheckin: dayKey(addDays(new Date(), -1)),
      pomos: 6, goalsDone: 3, unlocked: [],
      subjects: [
        { n: "Matemática", ic: "∑", c: "#7c3aed", q: 324, acc: 84, d: 7 },
        { n: "Português", ic: "A", c: "#22d3ee", q: 281, acc: 76, d: 4 },
        { n: "Geografia", ic: "🌎", c: "#f97316", q: 196, acc: 69, d: -2 },
        { n: "Química", ic: "⚗", c: "#22c55e", q: 172, acc: 81, d: 9 },
        { n: "História", ic: "H", c: "#eab308", q: 140, acc: 71, d: 3 },
        { n: "Física", ic: "Φ", c: "#ef4444", q: 135, acc: 58, d: -3 },
      ],
      goals: [
        { id: 1, t: "Resolver questões da semana", cur: 34, max: 50, u: "questões", paid: false },
        { id: 2, t: "Revisar apostilas", cur: 1, max: 3, u: "apostilas", paid: false },
        { id: 3, t: "Fazer simulados", cur: 2, max: 2, u: "simulados", paid: true },
      ],
      prefs: { effects: true, reminder: true, sound: false, publicRank: true },
      activity: [
        { i: "🎯", t: "Simulado de Matemática", s: "20 questões • 85% de acerto", x: 120, ts: now - 25 * 60e3 },
        { i: "📚", t: "Apostila de Português", s: "Capítulo 4 concluído", x: 80, ts: now - 3 * 3600e3 },
        { i: "🔥", t: "Sequência mantida", s: "5 dias consecutivos", x: 50, ts: now - 20 * 3600e3 },
        { i: "✅", t: "Missão diária", s: "3 de 3 objetivos concluídos", x: 100, ts: now - 26 * 3600e3 },
      ],
    };
  }

  function load() {
    const d = defaults(), s = read(KEY, null);
    if (!s) return d;
    return { ...d, ...s, profile: { ...d.profile, ...s.profile }, prefs: { ...d.prefs, ...s.prefs } };
  }
  let S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* sem espaço */ } }

  const questions = () => S.subjects.reduce((a, s) => a + s.q, 0);
  const acc = () => { const q = questions(); return q ? S.subjects.reduce((a, s) => a + s.acc * s.q, 0) / q : 0; };
  const lvl = () => Math.floor(S.xp / 1000) + 1;
  const title = () => TITLES[Math.min(lvl() - 1, TITLES.length - 1)];
  const checkedToday = () => S.lastCheckin === dayKey(new Date());

  function rel(ts) {
    const m = Math.floor((Date.now() - ts) / 60000);
    if (m < 1) return "agora";
    if (m < 60) return `há ${m} min`;
    const h = Math.floor(m / 60);
    if (h < 24) return `há ${h} h`;
    return `há ${Math.floor(h / 24)} d`;
  }

  /* ---------- count-up ---------- */
  function countUp(el, to, dur = 900) {
    const from = Number(el.dataset.cur || 0);
    el.dataset.cur = to;
    const suf = el.dataset.suf || "";
    if (reduced || !S.prefs.effects || from === to) { el.textContent = fmt(to) + suf; return; }
    const t0 = performance.now();
    (function step(t) {
      const p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e) + suf;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* =========================================================
     HERO
  ========================================================= */
  function renderHero() {
    const p = S.profile, g = GRADS[p.color] || GRADS[0], L = lvl(), into = S.xp % 1000;
    const root = $("#pfRoot");
    root.style.setProperty("--g1", g[0]); root.style.setProperty("--g2", g[1]);
    $("#pfName").textContent = p.name;
    $("#pfUser").textContent = "@" + p.username;
    $("#pfBio").textContent = p.bio;
    const face = $("#pfAvatarLetter");
    face.textContent = p.photo ? "" : (p.name || "U").trim().charAt(0).toUpperCase();
    face.style.backgroundImage = p.photo ? `url(${p.photo})` : "";
    $("#pfFrame").innerHTML = frameHTML(p.frame);
    $("#pfAvatarLvl").textContent = L;
    $("#pfTitle").textContent = title();
    const h = new Date().getHours();
    $("#pfGreeting").textContent = (h < 12 ? "☀️ Bom dia" : h < 18 ? "🌤️ Boa tarde" : "🌙 Boa noite") + ", " + p.name.split(" ")[0] + "!";
    $("#pfMeta").innerHTML =
      `<span>📅 Membro desde ${esc(p.since)}</span><span>🎯 ${esc(p.goal)}</span><span>🔥 ${S.streak} dias de sequência</span><span>🏆 Nível ${L}</span>`;
    const ring = $("#pfRing");
    requestAnimationFrame(() => requestAnimationFrame(() => { ring.style.strokeDashoffset = (339.29 * (1 - into / 1000)).toFixed(2); }));
  }

  /* =========================================================
     STATS
  ========================================================= */
  function renderStats() {
    const items = [
      { c: "purple", ic: "⚡", l: "XP total", v: S.xp, suf: "", sub: "↑ 18,4% este mês" },
      { c: "cyan", ic: "🎯", l: "Questões respondidas", v: questions(), suf: "", sub: "↑ 124 esta semana" },
      { c: "green", ic: "✓", l: "Taxa de acerto", v: Math.round(acc()), suf: "%", sub: "↑ 6,2 p.p. no período" },
      { c: "orange", ic: "⏱", l: "Tempo estudado", v: Math.floor(S.minutes / 60), suf: "h", sub: `+ ${S.minutes % 60} min` },
    ];
    $("#pfStats").innerHTML = items.map((i) => `
      <article class="pf-card pf-stat pf-tilt pf-reveal">
        <div class="pf-stat__ic ${i.c}">${i.ic}</div>
        <div><small>${i.l}</small><strong data-count="${i.v}" data-suf="${i.suf}">0</strong><em>${i.sub}</em></div>
      </article>`).join("");
    $$("#pfStats [data-count]").forEach((el) => countUp(el, Number(el.dataset.count)));
    observeReveal($("#pfStats"));
  }
  function updateStatNumbers() {
    const vals = [S.xp, questions(), Math.round(acc()), Math.floor(S.minutes / 60)];
    $$("#pfStats [data-count]").forEach((el, i) => { el.dataset.count = vals[i]; countUp(el, vals[i]); });
  }

  /* =========================================================
     LEVEL + CHECK-IN
  ========================================================= */
  function renderLevel() {
    const L = lvl(), into = S.xp % 1000, pct = into / 10;
    $("#pfLevel").innerHTML = `
      <div class="pf-level__top">
        <div><span class="pf-eyebrow">SEU PROGRESSO</span>
          <h2>Nível ${L} <span class="pf-chip">${esc(title())}</span></h2></div>
        <div class="pf-level__bolt">⚡</div>
      </div>
      <div class="pf-bar" style="margin-top:20px" role="progressbar" aria-valuenow="${into}" aria-valuemin="0" aria-valuemax="1000"><i data-w="${pct}"></i></div>
      <div class="pf-level__nums"><span>${fmt(into)} / 1.000 XP</span><b>${fmt(1000 - into)} XP para o nível ${L + 1}</b></div>
      <div class="pf-miles">
        ${[1, 2, 3, 4].map((k) => `<div class="pf-mile ${k === 1 ? "is-next" : ""}"><i>${L + k}</i><small>${fmt(k * 1000 - into)} XP</small></div>`).join("")}
      </div>
      <p style="margin:16px 0 0"><a class="pf-link" href="simulados.html">Ganhar XP em simulados →</a></p>`;
    const bar = $("#pfLevel .pf-bar > i");
    requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = bar.dataset.w + "%"; }));
  }

  function renderCheckin() {
    const done = checkedToday(), names = ["D", "S", "T", "Q", "Q", "S", "S"];
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = addDays(new Date(), -i), k = dayKey(d);
      let on = false;
      if (S.lastCheckin) {
        const last = new Date(S.lastCheckin + "T12:00:00");
        const diff = Math.round((new Date(k + "T12:00:00") - last) / 86400000);
        on = diff <= 0 && diff > -S.streak;
      }
      days.push(`<div class="${on ? "is-on" : ""} ${i === 0 ? "is-today" : ""}">${names[d.getDay()]}<i>${on ? "🔥" : ""}</i></div>`);
    }
    const bonus = 20 + S.streak * 2;
    $("#pfCheckin").innerHTML = `
      <div class="pf-card__top"><div><span class="pf-eyebrow">CONSTÂNCIA</span><h2>Sequência de estudo</h2></div></div>
      <div class="pf-streak">
        <span class="pf-flame ${done || S.streak > 0 ? "" : "is-off"}">🔥</span>
        <div><strong>${S.streak} ${S.streak === 1 ? "dia" : "dias"}</strong><small>Melhor sequência: ${S.best} dias</small></div>
      </div>
      <div class="pf-week">${days.join("")}</div>
      <button class="btn btn--primary pf-btn-full" id="pfCheckBtn" type="button" ${done ? "disabled" : ""}>
        ${done ? "✓ Check-in feito hoje" : `Fazer check-in (+${bonus} XP)`}
      </button>
      <p class="tiny muted" style="margin:10px 0 0">${done ? "Volte amanhã para manter a sequência." : "Faça o check-in todo dia para não perder a sequência."}</p>`;
  }

  function checkin() {
    if (checkedToday()) return;
    const yesterday = dayKey(addDays(new Date(), -1));
    S.streak = S.lastCheckin === yesterday ? S.streak + 1 : 1;
    S.best = Math.max(S.best, S.streak);
    S.lastCheckin = dayKey(new Date());
    addXp(20 + S.streak * 2, "🔥", "Check-in diário", `${S.streak} dias consecutivos`);
    renderCheckin(); renderHeat(); renderInsights(); renderHero();
    confetti(70);
  }

  /* =========================================================
     XP / LEVEL UP / BADGES
  ========================================================= */
  function logActivity(i, t, s, x) {
    S.activity.unshift({ i, t, s, x, ts: Date.now() });
    S.activity = S.activity.slice(0, 25);
  }

  function addXp(n, icon, t, sub) {
    const before = lvl();
    S.xp += n;
    logActivity(icon, t, sub, n);
    const after = lvl();
    save();
    updateStatNumbers(); renderLevel(); renderHero(); renderActivity();
    floatXp(n);
    checkBadges(false);
    if (after > before) {
      toast(`Subiu para o nível ${after}: ${title()}! 🎉`);
      confetti(160);
      const av = $("#pfAvatar"); av.classList.remove("is-pop"); void av.offsetWidth; av.classList.add("is-pop");
    }
  }

  function floatXp(n) {
    if (!S.prefs.effects || reduced) return;
    const el = document.createElement("div");
    el.className = "pf-float"; el.textContent = `+${n} XP`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1700);
  }

  const BADGES = [
    { id: "streak3", ic: "🔥", n: "Primeira sequência", d: "Estude 3 dias seguidos", p: () => [S.best, 3] },
    { id: "streak7", ic: "📅", n: "Semana perfeita", d: "Chegue a 7 dias seguidos", p: () => [S.best, 7] },
    { id: "streak30", ic: "🚀", n: "Maratonista", d: "Chegue a 30 dias seguidos", p: () => [S.best, 30] },
    { id: "xp1k", ic: "⚡", n: "Ritmo acelerado", d: "Ganhe 1.000 XP", p: () => [S.xp, 1000] },
    { id: "xp5k", ic: "💥", n: "Faísca", d: "Ganhe 5.000 XP", p: () => [S.xp, 5000] },
    { id: "xp10k", ic: "💎", n: "Diamante", d: "Ganhe 10.000 XP", p: () => [S.xp, 10000] },
    { id: "q100", ic: "🧠", n: "Cem questões", d: "Responda 100 questões", p: () => [questions(), 100] },
    { id: "q1000", ic: "🎯", n: "Mil questões", d: "Responda 1.000 questões", p: () => [questions(), 1000] },
    { id: "sharp", ic: "🎓", n: "Mente afiada", d: "Acerto geral acima de 80%", p: () => [Math.round(acc()), 80] },
    { id: "focus10", ic: "⏳", n: "Foco profundo", d: "Conclua 10 sessões de foco", p: () => [S.pomos, 10] },
    { id: "goals5", ic: "✅", n: "Cumpridor de metas", d: "Conclua 5 metas", p: () => [S.goalsDone, 5] },
    { id: "lvl10", ic: "🏆", n: "Elite", d: "Alcance o nível 10", p: () => [lvl(), 10] },
  ];
  let badgeFilter = "all";

  function checkBadges(silent) {
    let changed = false;
    BADGES.forEach((b) => {
      const [c, t] = b.p();
      if (c >= t && !S.unlocked.includes(b.id)) {
        S.unlocked.push(b.id); changed = true;
        if (!silent) { toast(`Conquista desbloqueada: ${b.n} ${b.ic}`); confetti(90); logActivity("🏅", `Conquista: ${b.n}`, b.d, 0); }
      }
    });
    if (changed) { save(); renderBadges(); renderActivity(); }
  }

  function renderBadges() {
    const list = BADGES.filter((b) => badgeFilter === "all" || (badgeFilter === "on") === S.unlocked.includes(b.id));
    $("#pfBadges").innerHTML = `
      <div class="pf-card__top">
        <div><span class="pf-eyebrow">CONQUISTAS</span><h2>Seus badges</h2></div>
        <div class="pf-ctrls"><span class="pf-count">${S.unlocked.length} / ${BADGES.length}</span>
          <div class="pf-seg" id="pfBadgeSeg">
            ${[["all", "Todas"], ["on", "Obtidas"], ["off", "Bloqueadas"]].map(([k, l]) => `<button type="button" data-f="${k}" class="${badgeFilter === k ? "is-on" : ""}">${l}</button>`).join("")}
          </div></div>
      </div>
      <div class="pf-badges">
        ${list.map((b) => {
          const on = S.unlocked.includes(b.id), [c, t] = b.p(), p = Math.min(100, (c / t) * 100);
          return `<button type="button" class="pf-badge ${on ? "is-on" : "is-off"}" data-b="${b.id}">
            <i>${b.ic}</i><strong>${b.n}</strong><small>${on ? "Desbloqueada" : `${fmt(Math.min(c, t))} / ${fmt(t)}`}</small>
            ${on ? "" : `<div class="pf-bar"><i style="width:${p}%"></i></div>`}</button>`;
        }).join("") || `<div class="pf-empty" style="grid-column:1/-1">Nada por aqui ainda.</div>`}
      </div>`;
  }

  function openBadge(id) {
    const b = BADGES.find((x) => x.id === id); if (!b) return;
    const on = S.unlocked.includes(id), [c, t] = b.p(), p = Math.min(100, (c / t) * 100);
    $("#pfBadgeBody").innerHTML = `
      <button class="pf-x" type="button" data-close aria-label="Fechar">✕</button>
      <div class="pf-bd ${on ? "" : "is-off"}">
        <div class="pf-bd__ic">${b.ic}</div>
        <h3 style="margin-bottom:6px">${b.n}</h3>
        <p class="muted" style="margin:0 0 16px">${b.d}</p>
        <div class="pf-bar"><i style="width:${p}%"></i></div>
        <p class="tiny muted" style="margin:8px 0 0">${on ? "✓ Conquista desbloqueada!" : `Progresso: ${fmt(Math.min(c, t))} de ${fmt(t)}`}</p>
      </div>`;
    $("#pfBadgeDlg").showModal();
  }

  function renderActivity() {
    const first = $("#pfActivity .pf-tl__item");
    $("#pfActivity").innerHTML = `
      <div class="pf-card__top"><div><span class="pf-eyebrow">HISTÓRICO</span><h2>Atividade recente</h2></div></div>
      <div class="pf-tl">
        ${S.activity.map((a, i) => `<div class="pf-tl__item ${i === 0 && first ? "is-new" : ""}">
          <div class="pf-tl__ic">${a.i}</div><div><strong>${esc(a.t)}</strong><span>${esc(a.s)} • ${rel(a.ts)}</span></div>
          <b>${a.x ? "+" + a.x + " XP" : ""}</b></div>`).join("")}
      </div>`;
  }

  /* =========================================================
     GRÁFICO DE EVOLUÇÃO
  ========================================================= */
  const CH = { metric: "xp", days: 30 };
  const METRICS = {
    xp: { l: "XP por dia", lo: 20, hi: 200, step: 50, min: 0, suf: " XP" },
    acc: { l: "Taxa de acerto", lo: 58, hi: 90, step: 10, min: 40, max: 100, suf: "%" },
    time: { l: "Minutos estudados", lo: 15, hi: 120, step: 30, min: 0, suf: " min" },
  };

  function series(metric, days) {
    const m = METRICS[metric], r = rng(metric + days), out = [];
    for (let i = 0; i < days; i++) {
      const t = days > 1 ? i / (days - 1) : 1;
      let v = m.lo + (m.hi - m.lo) * (0.35 + 0.4 * t) + (r() - 0.5) * (m.hi - m.lo) * 0.38;
      v = Math.max(m.lo, Math.min(m.hi, v));
      out.push({ v: Math.round(v), d: addDays(new Date(), -(days - 1 - i)) });
    }
    return out;
  }

  function renderChart() {
    const m = METRICS[CH.metric], pts = series(CH.metric, CH.days), n = pts.length;
    const maxV = Math.max(...pts.map((p) => p.v));
    const top = m.max || Math.ceil((maxV * 1.1) / m.step) * m.step, min = m.min, span = top - min;
    const W = 700, H = 240;
    const xy = pts.map((p, i) => [n > 1 ? (i / (n - 1)) * W : W / 2, H - ((p.v - min) / span) * H]);
    let line = `M${xy[0][0]} ${xy[0][1]}`;
    for (let i = 1; i < n; i++) {
      const mx = (xy[i - 1][0] + xy[i][0]) / 2, my = (xy[i - 1][1] + xy[i][1]) / 2;
      line += ` Q${xy[i - 1][0]} ${xy[i - 1][1]} ${mx} ${my}`;
    }
    line += ` T${xy[n - 1][0]} ${xy[n - 1][1]}`;
    const area = `${line} L${W} ${H} L0 ${H} Z`;
    const ticks = [0, 1, 2, 3, 4].map((i) => Math.round(top - (span / 4) * i));
    const lbl = (d) => (CH.days <= 7 ? ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"][d.getDay()] : `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`);
    const xl = []; const cnt = Math.min(n, 7);
    for (let i = 0; i < cnt; i++) xl.push(lbl(pts[Math.round((i / (cnt - 1 || 1)) * (n - 1))].d));
    const avg = pts.reduce((a, p) => a + p.v, 0) / n;
    const half = Math.floor(n / 2) || 1;
    const a1 = pts.slice(0, half).reduce((a, p) => a + p.v, 0) / half;
    const a2 = pts.slice(half).reduce((a, p) => a + p.v, 0) / (n - half);
    const ch = a1 ? ((a2 - a1) / a1) * 100 : 0;
    const best = pts.reduce((a, p) => (p.v > a.v ? p : a), pts[0]);

    $("#pfChartCard").innerHTML = `
      <div class="pf-card__top">
        <div><span class="pf-eyebrow">EVOLUÇÃO</span><h2>${m.l}</h2></div>
        <div class="pf-ctrls">
          <div class="pf-seg" id="pfMetricSeg">${Object.entries(METRICS).map(([k, v]) => `<button type="button" data-m="${k}" class="${CH.metric === k ? "is-on" : ""}">${k === "xp" ? "XP" : k === "acc" ? "Acerto" : "Tempo"}</button>`).join("")}</div>
          <select class="pf-select" id="pfPeriod" aria-label="Período">${[[7, "7 dias"], [30, "30 dias"], [90, "3 meses"]].map(([v, l]) => `<option value="${v}" ${CH.days === v ? "selected" : ""}>${l}</option>`).join("")}</select>
        </div>
      </div>
      <div class="pf-chart" id="pfChart">
        <div class="pf-chart__y">${ticks.map((t) => `<span>${t}${m.suf === "%" ? "%" : ""}</span>`).join("")}</div>
        <div class="pf-chart__plot" id="pfPlot">
          <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
            <defs><linearGradient id="pfGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#22d3ee" stop-opacity=".35"/><stop offset="100%" stop-color="#22d3ee" stop-opacity="0"/></linearGradient></defs>
            ${[0, 1, 2, 3, 4].map((i) => `<line class="pf-chart__grid" x1="0" x2="${W}" y1="${(H / 4) * i}" y2="${(H / 4) * i}"/>`).join("")}
            <path class="pf-chart__area" d="${area}" fill="url(#pfGrad)"/>
            <path class="pf-chart__line" d="${line}"/>
          </svg>
          <div class="pf-chart__cursor" id="pfCursor"></div><div class="pf-chart__dot" id="pfDot"></div><div class="pf-chart__tip" id="pfTip"></div>
          <div class="pf-chart__x">${xl.map((x) => `<span>${x}</span>`).join("")}</div>
        </div>
      </div>
      <div class="pf-sum">
        <div><span>Média</span><strong>${fmt(avg)}${m.suf}</strong></div>
        <div><span>Melhor dia</span><strong>${fmt(best.v)}${m.suf}</strong></div>
        <div><span>Tendência</span><strong class="${ch >= 0 ? "pf-up" : "pf-down"}">${ch >= 0 ? "↑ +" : "↓ "}${ch.toFixed(1).replace(".", ",")}%</strong></div>
      </div>`;

    const plot = $("#pfPlot"), chart = $("#pfChart"), tip = $("#pfTip"), dot = $("#pfDot"), cur = $("#pfCursor");
    const move = (e) => {
      const r = plot.getBoundingClientRect(), svgH = r.height - 26;
      const x = Math.max(0, Math.min(r.width, e.clientX - r.left));
      const i = n > 1 ? Math.round((x / r.width) * (n - 1)) : 0, p = pts[i];
      const px = n > 1 ? (i / (n - 1)) * r.width : r.width / 2, py = svgH - ((p.v - min) / span) * svgH;
      cur.style.left = px + "px"; dot.style.left = px + "px"; dot.style.top = py + "px";
      tip.style.left = Math.max(60, Math.min(r.width - 60, px)) + "px";
      tip.innerHTML = `<b>${fmt(p.v)}${m.suf}</b>${p.d.toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short" })}`;
      chart.classList.add("is-hover");
    };
    plot.addEventListener("pointermove", move);
    plot.addEventListener("pointerdown", move);
    plot.addEventListener("pointerleave", () => chart.classList.remove("is-hover"));
  }

  /* =========================================================
     RADAR
  ========================================================= */
  let radarRaf = 0;
  function renderRadar() {
    const subs = S.subjects, n = subs.length, cx = 150, cy = 150, R = 95;
    const ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const pt = (i, v) => [cx + Math.cos(ang(i)) * R * (v / 100), cy + Math.sin(ang(i)) * R * (v / 100)];
    const sorted = [...subs].sort((a, b) => b.acc - a.acc);
    $("#pfRadarCard").innerHTML = `
      <div class="pf-card__top"><div><span class="pf-eyebrow">DOMÍNIO</span><h2>Mapa de habilidades</h2></div></div>
      <svg class="pf-radar" viewBox="-30 -5 360 310" role="img" aria-label="Gráfico radar do acerto por matéria">
        ${[25, 50, 75, 100].map((l) => `<polygon class="pf-radar__grid" points="${subs.map((_, i) => pt(i, l).map((v) => v.toFixed(1)).join(",")).join(" ")}"/>`).join("")}
        ${subs.map((_, i) => { const [x, y] = pt(i, 100); return `<line class="pf-radar__axis" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join("")}
        <polygon class="pf-radar__poly" id="pfRadarPoly" points=""/>
        ${subs.map((_, i) => `<circle class="pf-radar__dot" r="4" id="pfRd${i}" cx="${cx}" cy="${cy}"/>`).join("")}
        ${subs.map((s, i) => { const [x, y] = pt(i, 122), c = Math.cos(ang(i)); return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${c > 0.3 ? "start" : c < -0.3 ? "end" : "middle"}">${esc(s.n)} ${s.acc}%</text>`; }).join("")}
      </svg>
      <div class="pf-legend">
        <div><span>💪 Ponto forte</span><b>${esc(sorted[0].n)} (${sorted[0].acc}%)</b></div>
        <div><span>🎯 Precisa de reforço</span><b>${esc(sorted[n - 1].n)} (${sorted[n - 1].acc}%)</b></div>
      </div>`;
    cancelAnimationFrame(radarRaf);
    const poly = $("#pfRadarPoly"), t0 = performance.now(), dur = reduced || !S.prefs.effects ? 1 : 1000;
    (function step(t) {
      const p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      const P = subs.map((s, i) => pt(i, s.acc * e));
      poly.setAttribute("points", P.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" "));
      P.forEach((q, i) => { const c = $("#pfRd" + i); if (c) { c.setAttribute("cx", q[0].toFixed(1)); c.setAttribute("cy", q[1].toFixed(1)); } });
      if (p < 1) radarRaf = requestAnimationFrame(step);
    })(t0);
  }

  /* =========================================================
     MATÉRIAS
  ========================================================= */
  function renderSubjects() {
    const sort = $("#pfSort").value, arr = [...S.subjects];
    const f = { "acc-desc": (a, b) => b.acc - a.acc, "acc-asc": (a, b) => a.acc - b.acc, "q-desc": (a, b) => b.q - a.q, "delta-desc": (a, b) => b.d - a.d }[sort];
    arr.sort(f);
    $("#pfSubjects").innerHTML = arr.map((s) => {
      const tag = s.acc >= 80 ? ["great", "Excelente"] : s.acc >= 70 ? ["ok", "Bom desempenho"] : s.acc >= 60 ? ["mid", "Em evolução"] : ["low", "Precisa melhorar"];
      return `<article class="pf-card pf-sub pf-tilt pf-reveal" style="--c:${s.c}">
        <div class="pf-sub__top"><div class="pf-sub__ic">${s.ic}</div><span class="pf-sub__pct">${s.acc}%</span></div>
        <h3>${esc(s.n)}</h3><p>${fmt(s.q)} questões respondidas</p>
        <div class="pf-bar"><i data-w="${s.acc}"></i></div>
        <div class="pf-sub__foot"><span class="pf-tag pf-tag--${tag[0]}">${tag[1]}</span>
          <span class="${s.d >= 0 ? "pf-up" : "pf-down"}">${s.d >= 0 ? "↑" : "↓"} ${Math.abs(s.d)}%</span></div>
        <p style="margin:12px 0 0"><a class="pf-link" href="simulados.html">Praticar ${esc(s.n)} →</a></p>
      </article>`;
    }).join("");
    observeReveal($("#pfSubjects"));
    requestAnimationFrame(() => requestAnimationFrame(() => $$("#pfSubjects .pf-bar > i").forEach((b) => (b.style.width = b.dataset.w + "%"))));
  }

  /* =========================================================
     HEATMAP + INSIGHTS
  ========================================================= */
  function renderHeat() {
    const WEEKS = 18, end = new Date(), start = addDays(end, -(WEEKS * 7 - 1) - end.getDay());
    const streakDays = new Set();
    if (S.lastCheckin) for (let i = 0; i < S.streak; i++) streakDays.add(dayKey(addDays(new Date(S.lastCheckin + "T12:00:00"), -i)));
    const cells = []; let studied = 0;
    for (let d = new Date(start); d <= end; d = addDays(d, 1)) {
      const k = dayKey(d), r = rng(k)();
      let l = r < 0.2 ? 0 : r < 0.48 ? 1 : r < 0.78 ? 2 : 3;
      if (streakDays.has(k)) l = Math.max(l, 1);
      if (k === dayKey(end)) l = checkedToday() ? Math.max(l, 2) : 0;
      if (l) studied++;
      cells.push(`<i class="l${l} ${k === dayKey(end) ? "is-today" : ""}" title="${d.toLocaleDateString("pt-BR")} — ${["sem estudo", "pouco", "médio", "intenso"][l]}"></i>`);
    }
    $("#pfHeat").innerHTML = `
      <div class="pf-card__top"><div><span class="pf-eyebrow">CALENDÁRIO</span><h2>Dias estudados</h2></div><span class="pf-count">últimas ${WEEKS} semanas</span></div>
      <div class="pf-heat-wrap"><div class="pf-heat">${cells.join("")}</div></div>
      <div class="pf-heat-legend">Menos <i></i><i class="l1"></i><i class="l2"></i><i class="l3"></i> Mais</div>
      <div class="pf-heat-note"><b>${studied}</b> dias com estudo no período • melhor sequência: <b>${S.best}</b> dias</div>`;
  }

  function renderInsights() {
    const byAcc = [...S.subjects].sort((a, b) => a.acc - b.acc), weak = byAcc[0], strong = byAcc[byAcc.length - 1];
    const up = [...S.subjects].sort((a, b) => b.d - a.d)[0];
    const down = S.subjects.filter((s) => s.d < 0).sort((a, b) => a.d - b.d)[0];
    const pending = S.goals.filter((g) => g.cur < g.max).length;
    const list = [
      { k: "warn", i: "🎯", t: `Reforce ${weak.n}`, p: `Seu acerto é ${weak.acc}%, o menor entre as matérias (média geral: ${Math.round(acc())}%). Dedique uma sessão de foco a ela hoje.`, h: "simulados.html", c: "Praticar agora →" },
      down && down !== weak ? { k: "warn", i: "📉", t: `${down.n} caiu ${Math.abs(down.d)}%`, p: "Uma revisão rápida costuma evitar que a queda continue.", h: "simulados.html", c: "Revisar →" } : null,
      { k: "good", i: "💪", t: `${strong.n} é seu ponto forte`, p: `${strong.acc}% de acerto. Mantenha com revisões curtas para não perder o ritmo.`, h: "simulados.html", c: "Manter o ritmo →" },
      { k: "good", i: "📈", t: `Maior evolução: ${up.n}`, p: `+${up.d}% no período. O que você está fazendo ali está funcionando.`, h: "#materias", c: "Ver matérias →" },
      checkedToday()
        ? { k: "good", i: "🔥", t: `Sequência de ${S.streak} dias ativa`, p: pending ? `Você ainda tem ${pending} meta(s) em andamento.` : "Todas as metas concluídas. Que tal criar uma nova?", h: "#foco", c: "Ver metas →" }
        : { k: "warn", i: "⏰", t: "Faça o check-in de hoje", p: `Garanta sua sequência de ${S.streak} dias e ganhe XP bônus.`, h: "#visao", c: "Ir ao check-in →" },
    ].filter(Boolean).slice(0, 5);
    $("#pfInsights").innerHTML = `
      <div class="pf-card__top"><div><span class="pf-eyebrow">INSIGHTS</span><h2>O que fazer agora</h2></div></div>
      <div class="pf-ins">${list.map((x) => `<div class="pf-ins__item ${x.k}"><div class="pf-ins__ic">${x.i}</div><div><strong>${esc(x.t)}</strong><p>${esc(x.p)}</p><a class="pf-link" href="${x.h}">${x.c}</a></div></div>`).join("")}</div>`;
  }

  /* =========================================================
     POMODORO
  ========================================================= */
  const P = { mode: "focus", left: MODES.focus.m * 60, running: false, end: 0, tick: null };
  const RING = 565.49;
  const totalSec = () => MODES[P.mode].m * 60;

  function renderPomo() {
    $("#pfPomo").innerHTML = `
      <div class="pf-pomo">
        <div class="pf-card__top" style="justify-content:center;text-align:left"><div><span class="pf-eyebrow">SESSÃO DE FOCO</span><h2>Temporizador</h2></div></div>
        <div class="pf-seg" id="pfModeSeg">${Object.entries(MODES).map(([k, v]) => `<button type="button" data-mode="${k}" class="${P.mode === k ? "is-on" : ""}">${v.l}</button>`).join("")}</div>
        <div class="pf-ring" id="pfRingBox">
          <svg viewBox="0 0 200 200"><circle class="pf-ring__track" cx="100" cy="100" r="90"/><circle class="pf-ring__bar" id="pfPomoBar" cx="100" cy="100" r="90"/></svg>
          <div class="pf-ring__txt"><b id="pfPomoTime">25:00</b><span id="pfPomoLabel">Foco</span></div>
        </div>
        <div class="pf-pomo__btns">
          <button class="btn btn--primary" id="pfPomoGo" type="button">▶ Iniciar</button>
          <button class="btn" id="pfPomoReset" type="button">↺ Reiniciar</button>
        </div>
        <div class="pf-pomo__foot">
          <span>🍅 ${S.pomos} sessões concluídas</span>
          <label>Foco: <select class="pf-select" id="pfFocusLen" ${P.running ? "disabled" : ""}>${[15, 25, 45, 50].map((m) => `<option value="${m}" ${MODES.focus.m === m ? "selected" : ""}>${m} min</option>`).join("")}</select></label>
        </div>
        <p class="tiny muted" style="margin:12px 0 0">Ao concluir uma sessão de foco você ganha ${MODES.focus.m * 2} XP.</p>
      </div>`;
    pomoDraw();
  }

  function pomoDraw() {
    const t = $("#pfPomoTime"); if (!t) return;
    const mm = String(Math.floor(P.left / 60)).padStart(2, "0"), ss = String(P.left % 60).padStart(2, "0");
    t.textContent = `${mm}:${ss}`;
    $("#pfPomoLabel").textContent = MODES[P.mode].l;
    $("#pfPomoBar").style.strokeDashoffset = (RING * (1 - P.left / totalSec())).toFixed(2);
    $("#pfRingBox").classList.toggle("is-run", P.running);
    $("#pfPomoGo").textContent = P.running ? "⏸ Pausar" : P.left < totalSec() ? "▶ Continuar" : "▶ Iniciar";
    document.title = P.running ? `⏱ ${mm}:${ss} — Perfil | Aghamenon` : "Meu Perfil | Aghamenon";
  }

  function pomoToggle() {
    if (P.running) { pomoStop(); pomoDraw(); return; }
    P.end = Date.now() + P.left * 1000; P.running = true;
    P.tick = setInterval(() => {
      P.left = Math.max(0, Math.round((P.end - Date.now()) / 1000));
      pomoDraw();
      if (P.left <= 0) pomoDone();
    }, 250);
    const sel = $("#pfFocusLen"); if (sel) sel.disabled = true;
    pomoDraw();
  }
  function pomoStop() { clearInterval(P.tick); P.running = false; const sel = $("#pfFocusLen"); if (sel) sel.disabled = false; }
  function pomoReset() { pomoStop(); P.left = totalSec(); pomoDraw(); }

  function beep() {
    if (!S.prefs.sound) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)(), o = ctx.createOscillator(), g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination); o.frequency.value = 880; g.gain.value = 0.08;
      o.start(); setTimeout(() => { o.stop(); ctx.close(); }, 450);
    } catch { /* sem áudio */ }
  }

  function pomoDone() {
    pomoStop(); beep();
    if (P.mode === "focus") {
      const m = MODES.focus.m;
      S.pomos++; S.minutes += m;
      addXp(m * 2, "⏱", "Sessão de foco concluída", `${m} minutos sem distração`);
      toast("Sessão concluída! Faça uma pausa. 🍅");
      confetti(80);
      P.mode = "short";
    } else { toast("Pausa finalizada. Hora de voltar ao foco!"); P.mode = "focus"; }
    P.left = totalSec(); renderPomo();
  }

  /* =========================================================
     METAS
  ========================================================= */
  function renderGoals() {
    $("#pfGoals").innerHTML = `
      <div class="pf-card__top"><div><span class="pf-eyebrow">METAS DA SEMANA</span><h2>Seus objetivos</h2></div>
        <span class="pf-count">${S.goals.filter((g) => g.cur >= g.max).length} / ${S.goals.length} concluídas</span></div>
      <div class="pf-goals">
        ${S.goals.map((g) => {
          const p = Math.min(100, (g.cur / g.max) * 100), done = g.cur >= g.max;
          return `<div class="pf-goal ${done ? "is-done" : ""}" data-id="${g.id}">
            <div class="pf-goal__top"><strong>${done ? "✅ " : ""}${esc(g.t)}</strong>
              <div class="pf-goal__ctrl"><button class="pf-mini" data-act="dec" aria-label="Diminuir">−</button><button class="pf-mini" data-act="inc" aria-label="Aumentar">+</button><button class="pf-mini" data-act="del" aria-label="Remover meta">🗑</button></div></div>
            <div class="pf-bar" style="margin-top:10px"><i style="width:${p}%"></i></div>
            <div class="pf-goal__foot"><span>${g.cur} / ${g.max} ${esc(g.u)}</span><span>${done ? (g.paid ? "+50 XP recebidos" : "") : Math.round(p) + "%"}</span></div></div>`;
        }).join("") || `<div class="pf-empty">Nenhuma meta ainda. Crie a primeira abaixo!</div>`}
      </div>
      <form class="pf-add" id="pfGoalForm">
        <input id="gName" maxlength="40" placeholder="Nova meta (ex.: 30 questões de Física)" required autocomplete="off">
        <input id="gMax" type="number" min="1" max="999" value="10" aria-label="Quantidade" required>
        <button class="btn btn--primary" type="submit">Adicionar</button>
      </form>`;
  }

  function goalAct(id, act) {
    const g = S.goals.find((x) => x.id === id); if (!g) return;
    if (act === "del") S.goals = S.goals.filter((x) => x.id !== id);
    if (act === "inc") g.cur = Math.min(g.max, g.cur + 1);
    if (act === "dec") g.cur = Math.max(0, g.cur - 1);
    const reward = act === "inc" && g.cur >= g.max && !g.paid;
    if (reward) { g.paid = true; S.goalsDone++; }
    save(); renderGoals(); renderInsights();
    if (reward) { addXp(50, "✅", "Meta concluída", g.t); confetti(70); }
  }

  /* =========================================================
     PLANOS / CONFIG
  ========================================================= */
  function currentPlan() {
    const users = read("at_users", []), u = session ? users.find((x) => x.id === session.id) : null;
    const t = String((u && u.plan && (u.plan.selectedPlan || u.plan.tier)) || (session && session.plan) || "free");
    return t.includes("plus") ? "plus" : t.includes("premium") && !t.includes("pending") ? "premium" : t === "pending_payment" ? "free" : "free";
  }

  function renderPlans() {
    const cur = currentPlan();
    const plans = [
      { k: "free", ic: "🌱", n: "Gratuito", p: "R$ 0", t: "Para começar sua jornada.", f: [["Simulados e apostilas grátis", 1], ["Progresso básico", 1], ["Missões diárias e ranking", 1], ["Simulados premium", 0], ["Relatórios avançados", 0]] },
      { k: "premium", ic: "⚡", n: "Premium", p: "R$ 19,90", t: "Acesso completo para evoluir mais rápido.", f: [["Tudo do Gratuito", 1], ["Simulados premium", 1], ["Apostilas premium", 1], ["Ranking completo", 1], ["Suporte prioritário", 0]] },
      { k: "plus", ic: "💎", n: "Premium Plus", p: "R$ 29,90", t: "A experiência mais completa.", f: [["Tudo do Premium", 1], ["Suporte prioritário", 1], ["Mais missões e desafios", 1], ["Recursos avançados", 1]] },
    ];
    $("#pfPlans").innerHTML = plans.map((p) => `
      <article class="pf-card pf-plan pf-tilt pf-reveal ${p.k === cur ? "is-current" : ""}">
        ${p.k === cur ? `<span class="pf-chip pf-plan__badge">PLANO ATUAL</span>` : ""}
        <h3>${p.ic} ${p.n}</h3>
        <div class="pf-plan__price">${p.p}<small>${p.k === "free" ? "" : " /mês"}</small></div>
        <p>${p.t}</p>
        <ul>${p.f.map(([l, on]) => `<li class="${on ? "" : "off"}">${on ? "✓" : "×"} ${l}</li>`).join("")}</ul>
        ${p.k === cur ? `<button class="btn" type="button" disabled>Você está aqui</button>` : `<a class="btn ${p.k === "premium" ? "btn--primary" : ""}" href="index.html#planos">${p.k === "free" ? "Ver plano" : "Assinar " + p.n}</a>`}
      </article>`).join("");
    observeReveal($("#pfPlans"));
  }

  function renderSettings() {
    const rows = [
      ["effects", "Efeitos visuais e animações", "Partículas, confete e animações da página."],
      ["reminder", "Lembrete diário de estudo", "Preferência salva; o envio real depende do backend."],
      ["sound", "Som ao concluir foco", "Toca um aviso curto quando o temporizador termina."],
      ["publicRank", "Aparecer no ranking público", "Seu nome pode aparecer no ranking semanal."],
    ];
    $("#pfSettings").innerHTML = `
      <div class="pf-card__top"><div><span class="pf-eyebrow">PREFERÊNCIAS</span><h2>Ajustes rápidos</h2></div></div>
      <div class="pf-set">
        ${rows.map(([k, t, d]) => `<div class="pf-set__row"><div><strong>${t}</strong><span>${d}</span></div>
          <label class="pf-sw"><input type="checkbox" data-pref="${k}" ${S.prefs[k] ? "checked" : ""} aria-label="${t}"><b></b></label></div>`).join("")}
      </div>
      <p class="tiny muted" style="margin:12px 0 0">O tema claro/escuro fica na engrenagem do topo do site.</p>
      <div class="pf-tools">
        <button class="btn" id="pfExport" type="button">⬇ Exportar meus dados</button>
        <button class="btn" id="pfReset" type="button">↺ Restaurar demonstração</button>
      </div>`;
    $("#pfDanger").innerHTML = `
      <span class="pf-eyebrow" style="color:#f87171">ZONA DE RISCO</span>
      <h2 style="font-size:20px">Encerrar conta</h2>
      <p>Esta ação é permanente e remove seus dados e progresso deste navegador.</p>
      <button class="btn pf-btn-danger" id="pfDelete" type="button">Excluir minha conta</button>`;
  }

  function applyPrefs() { $("#pfRoot").classList.toggle("pf-noanim", !S.prefs.effects); }

  /* =========================================================
     EFEITOS: partículas, confete, tilt, reveal
  ========================================================= */
  function initParticles() {
    const c = $("#pfParticles"); if (!c) return;
    const ctx = c.getContext("2d"); let w = 0, h = 0, ps = [], mouse = null;
    function size() {
      const r = c.parentElement.getBoundingClientRect(); w = c.width = r.width; h = c.height = r.height;
      ps = Array.from({ length: Math.min(50, Math.floor(w / 20)) }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, r: Math.random() * 1.8 + 0.7 }));
    }
    size(); addEventListener("resize", size);
    c.parentElement.addEventListener("pointermove", (e) => { const r = c.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
    c.parentElement.addEventListener("pointerleave", () => (mouse = null));
    (function frame() {
      ctx.clearRect(0, 0, w, h);
      if (S.prefs.effects && !reduced && !document.hidden) {
        ps.forEach((p, i) => {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fill();
          for (let j = i + 1; j < ps.length; j++) {
            const q = ps[j], d = Math.hypot(p.x - q.x, p.y - q.y);
            if (d < 90) { ctx.strokeStyle = `rgba(255,255,255,${0.16 * (1 - d / 90)})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
          }
          if (mouse) { const d = Math.hypot(p.x - mouse.x, p.y - mouse.y); if (d < 120) { ctx.strokeStyle = `rgba(255,255,255,${0.3 * (1 - d / 120)})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); } }
        });
      }
      requestAnimationFrame(frame);
    })();
  }

  let confettiRaf = 0;
  function confetti(n) {
    if (!S.prefs.effects || reduced) return;
    const c = $("#pfConfetti"), ctx = c.getContext("2d"), W = (c.width = innerWidth), H = (c.height = innerHeight);
    const cols = ["#7c3aed", "#22d3ee", "#f59e0b", "#22c55e", "#ec4899", "#ef4444"];
    const ps = Array.from({ length: n }, () => ({ x: W / 2 + (Math.random() - 0.5) * 220, y: H * 0.4, vx: (Math.random() - 0.5) * 13, vy: -Math.random() * 13 - 4, s: Math.random() * 7 + 4, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.35, c: cols[(Math.random() * cols.length) | 0] }));
    cancelAnimationFrame(confettiRaf);
    (function f() {
      ctx.clearRect(0, 0, W, H); let alive = false;
      ps.forEach((p) => {
        p.vy += 0.36; p.x += p.vx; p.y += p.vy; p.vx *= 0.99; p.r += p.vr;
        if (p.y < H + 20) { alive = true; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); }
      });
      if (alive) confettiRaf = requestAnimationFrame(f); else ctx.clearRect(0, 0, W, H);
    })();
  }

  function initTilt() {
    if (reduced || (window.matchMedia && matchMedia("(pointer: coarse)").matches)) return;
    let cur = null;
    const reset = (el) => { if (el) el.style.transform = ""; };
    document.addEventListener("pointermove", (e) => {
      const el = e.target.closest && e.target.closest(".pf-tilt");
      if (cur && cur !== el) reset(cur);
      cur = el; if (!el || !S.prefs.effects) return;
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.transform = `perspective(900px) rotateX(${((0.5 - y) * 4).toFixed(2)}deg) rotateY(${((x - 0.5) * 5).toFixed(2)}deg) translateY(-2px)`;
      el.style.setProperty("--mx", x * 100 + "%"); el.style.setProperty("--my", y * 100 + "%");
    });
    document.addEventListener("pointerleave", () => reset(cur));
  }

  let io;
  function observeReveal(root) {
    if (!io) io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: 0.08 });
    (root.classList && root.classList.contains("pf-reveal") ? [root] : []).concat($$(".pf-reveal", root)).forEach((el) => io.observe(el));
  }

  function initSpy() {
    const links = $$("#pfSubnav a"), secs = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);
    const spy = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "-35% 0px -55% 0px" });
    secs.forEach((s) => spy.observe(s));
    $("#pfSubnav").addEventListener("click", (e) => {
      const a = e.target.closest("a"); if (!a) return;
      e.preventDefault(); const t = $(a.getAttribute("href"));
      if (t) t.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    });
  }

  /* =========================================================
     MOLDURAS (41): 30 comuns + 6 Plus + 5 do ranking (Temporada 1)
  ========================================================= */
  const effPlan = () => S.demoPlan || currentPlan();
  const lv = (n) => ({ t: `Chegar ao nível ${n}`, ok: () => lvl() >= n });
  const sq = (n, q) => ({ t: `Responder ${q} questões de ${n}`, ok: () => ((S.subjects.find((s) => s.n === n) || {}).q || 0) >= q });
  const bestStreak = (n) => ({ t: `Sequência de ${n} dias`, ok: () => S.best >= n });
  const PLUS = { t: "Plano Premium Plus", ok: () => effPlan() === "plus" };
  const RK = (t, f) => ({ t, ok: () => f(S.rank) });
  const CATS = [["all", "Todas"], ["metal", "Metais"], ["realeza", "Realeza"], ["materia", "Matérias"], ["habito", "Hábitos"], ["elemento", "Elementos"], ["plus", "Plus ✨"], ["rank", "Ranking T1 🏆"]];
  const FR = [];
  const mk = (id, n, cat, bg, req, o) => FR.push({ id, n, cat, bg, req, w: 7, ...(o || {}) });

  // metais e gemas
  mk("bronze", "Bronze", "metal", "linear-gradient(135deg,#f3b27a,#a05a2c 50%,#6b3a17)", lv(1));
  mk("prata", "Prata", "metal", "linear-gradient(135deg,#fff,#a8b0bd 50%,#6b7280)", lv(2));
  mk("ouro", "Ouro", "metal", "linear-gradient(135deg,#fff3b0,#f5c518 45%,#b8860b)", lv(3), { glow: "#f5c51855" });
  mk("esmeralda", "Esmeralda", "metal", "linear-gradient(135deg,#6ee7b7,#059669,#064e3b)", lv(4));
  mk("platina", "Platina", "metal", "conic-gradient(#e5e7eb,#9ca3af,#f3f4f6,#6b7280,#e5e7eb)", lv(5), { fx: "shine" });
  mk("rubi", "Rubi", "metal", "linear-gradient(135deg,#fca5a5,#dc2626,#7f1d1d)", lv(6), { glow: "#dc262677" });
  mk("diamante", "Diamante", "metal", "conic-gradient(#a5f3fc,#fff,#67e8f9,#e0f2fe,#22d3ee,#fff,#a5f3fc)", lv(7), { fx: "spin", glow: "#67e8f988" });
  mk("safira", "Safira", "metal", "linear-gradient(135deg,#93c5fd,#2563eb,#1e3a8a)", lv(8), { glow: "#2563eb77" });
  mk("ametista", "Ametista", "metal", "linear-gradient(135deg,#d8b4fe,#9333ea,#4c1d95)", lv(9), { glow: "#9333ea77" });
  mk("obsidiana", "Obsidiana", "metal", "conic-gradient(#111827,#7c3aed,#111827,#22d3ee,#111827)", lv(10), { fx: "spin", glow: "#7c3aed88" });
  // realeza
  mk("realeza", "Realeza", "realeza", "conic-gradient(#f5c518,#7c3aed,#f5c518,#7c3aed,#f5c518)", lv(8), { ico: "👑", w: 8, glow: "#f5c51866" });
  mk("imperador", "Imperador", "realeza", "conic-gradient(#fde047,#dc2626,#fde047,#7c2d12,#fde047)", lv(10), { ico: "⚜️", w: 8, fx: "spin", glow: "#dc262688" });
  // matérias
  mk("matematico", "Matemático", "materia", "linear-gradient(135deg,#7c3aed,#22d3ee)", sq("Matemática", 250), { ico: "∑" });
  mk("quimico", "Químico", "materia", "linear-gradient(135deg,#22c55e,#14b8a6)", sq("Química", 150), { ico: "⚗️" });
  mk("fisico", "Físico", "materia", "linear-gradient(135deg,#ef4444,#f59e0b)", sq("Física", 200), { ico: "⚛️" });
  mk("historiador", "Historiador", "materia", "linear-gradient(135deg,#eab308,#a16207)", sq("História", 200), { ico: "📜" });
  mk("geografo", "Geógrafo", "materia", "linear-gradient(135deg,#0ea5e9,#22c55e)", sq("Geografia", 150), { ico: "🌎" });
  mk("escritor", "Escritor", "materia", "linear-gradient(135deg,#22d3ee,#6366f1)", sq("Português", 250), { ico: "✒️" });
  // hábitos
  mk("chama", "Chama", "habito", "linear-gradient(135deg,#fde047,#f97316,#dc2626)", bestStreak(7), { ico: "🔥", fx: "pulse", glow: "#f9731677" });
  mk("foco", "Foco total", "habito", "linear-gradient(135deg,#38bdf8,#1d4ed8)", { t: "Concluir 10 Pomodoros", ok: () => S.pomos >= 10 }, { ico: "⏱️" });
  mk("precisao", "Precisão", "habito", "repeating-conic-gradient(#ef4444 0 15deg,#fff 15deg 30deg)", { t: "Taxa de acerto de 80%", ok: () => acc() >= 80 }, { ico: "🎯" });
  mk("coruja", "Coruja", "habito", "linear-gradient(135deg,#6366f1,#1e1b4b)", { t: "Concluir 5 Pomodoros", ok: () => S.pomos >= 5 }, { ico: "🦉" });
  mk("madrugador", "Madrugador", "habito", "linear-gradient(135deg,#fdba74,#ec4899,#7c3aed)", bestStreak(14), { ico: "🌅" });
  mk("maratonista", "Maratonista", "habito", "repeating-conic-gradient(#22c55e 0 20deg,#bef264 20deg 40deg)", { t: "Estudar 50 horas", ok: () => S.minutes >= 3000 }, { ico: "🏃" });
  // elementos
  mk("fogo", "Fogo", "elemento", "conic-gradient(#fde047,#f97316,#dc2626,#f97316,#fde047)", bestStreak(10), { fx: "pulse", glow: "#f9731699" });
  mk("gelo", "Gelo", "elemento", "linear-gradient(135deg,#f0f9ff,#38bdf8,#0369a1)", lv(4), { glow: "#38bdf877" });
  mk("raio", "Raio", "elemento", "conic-gradient(#fde047,#fff,#fbbf24,#fff,#fde047)", lv(6), { ico: "⚡", fx: "spin", glow: "#fde04788" });
  mk("natureza", "Natureza", "elemento", "linear-gradient(135deg,#bef264,#16a34a,#14532d)", { t: "Concluir 3 metas", ok: () => S.goalsDone >= 3 }, { ico: "🍃" });
  mk("oceano", "Oceano", "elemento", "linear-gradient(135deg,#67e8f9,#0284c7,#1e3a8a)", { t: "Responder 1.500 questões", ok: () => questions() >= 1500 }, { ico: "🌊" });
  mk("galaxia", "Galáxia", "elemento", "conic-gradient(#7c3aed,#ec4899,#3b82f6,#22d3ee,#7c3aed)", lv(9), { fx: "hue", glow: "#7c3aed88" });
  // Plus (exclusivas, com efeitos)
  const PX = { plus: true, orb: true, w: 9, fx: "spinfast" };
  mk("p-aurora", "Aurora", "plus", "conic-gradient(#22c55e,#22d3ee,#8b5cf6,#22d3ee,#22c55e)", PLUS, { ...PX, glow: "#22d3eeaa", ico: "🌌" });
  mk("p-prisma", "Prisma", "plus", "conic-gradient(red,orange,yellow,lime,cyan,blue,magenta,red)", PLUS, { ...PX, glow: "#ffffff99", ico: "🌈" });
  mk("p-nebulosa", "Nebulosa", "plus", "conic-gradient(#ec4899,#8b5cf6,#3b82f6,#ec4899)", PLUS, { ...PX, fx: "hue", glow: "#ec4899aa", ico: "✨" });
  mk("p-plasma", "Plasma", "plus", "conic-gradient(#22d3ee,#0b0b18 20%,#e879f9,#0b0b18 60%,#22d3ee)", PLUS, { ...PX, glow: "#e879f9cc", ico: "🔮" });
  mk("p-fenix", "Fênix", "plus", "conic-gradient(#fde047,#f97316,#dc2626,#7f1d1d,#f97316,#fde047)", PLUS, { ...PX, glow: "#f97316cc", ico: "🔥" });
  mk("p-cristal", "Cristal", "plus", "conic-gradient(#fff,#a5f3fc,#e0f2fe,#67e8f9,#fff)", PLUS, { ...PX, fx: "spin", glow: "#a5f3fccc", ico: "💎" });
  // ranking — Temporada 1
  const R = { w: 8, ico: undefined };
  mk("r-top1", "Campeão T1", "rank", "conic-gradient(#fff3b0,#f5c518,#b8860b,#fff3b0,#f5c518)", RK("1º lugar na Temporada 1", (r) => r === 1), { ...R, ico: "🏆", fx: "spin", orb: true, glow: "#f5c518cc" });
  mk("r-top2", "Vice T1", "rank", "conic-gradient(#fff,#a8b0bd,#6b7280,#fff,#a8b0bd)", RK("2º lugar na Temporada 1", (r) => r === 2), { ...R, ico: "🥈", fx: "spin", glow: "#cbd5e1aa" });
  mk("r-top3", "Pódio T1", "rank", "conic-gradient(#f3b27a,#a05a2c,#6b3a17,#f3b27a,#a05a2c)", RK("3º lugar na Temporada 1", (r) => r === 3), { ...R, ico: "🥉", fx: "spin", glow: "#c2763cbb" });
  mk("r-elite", "Elite T1", "rank", "linear-gradient(135deg,#38bdf8,#7c3aed,#ec4899)", RK("Top 4 ao 10 na Temporada 1", (r) => r >= 4 && r <= 10), { ...R, ico: "⭐", fx: "pulse", glow: "#7c3aedaa" });
  mk("r-comp", "Competidor T1", "rank", "linear-gradient(135deg,#5eead4,#0f766e)", RK("Do 11º lugar em diante na Temporada 1", (r) => r >= 11), { ...R, ico: "🎖️" });

  const frameById = (id) => FR.find((f) => f.id === id);
  const frameOpen = (f) => !!f && !!f.req.ok();
  function frameHTML(id) {
    const f = frameById(id); if (!f) return "";
    return `<span class="fr${f.fx ? " fx-" + f.fx : ""}${f.plus ? " is-plus" : ""}" style="--bg:${f.bg};--w:${f.w}px;--glow:${f.glow || "transparent"}"><span class="fr-ring"></span>${f.orb ? '<i class="fr-orb"></i>' : ""}${f.ico ? `<b class="fr-ico">${f.ico}</b>` : ""}</span>`;
  }
  const faceHTML = (photo, name, extra) => `<span class="pf-face"${photo ? ` style="background-image:url(${photo})"` : ""}${extra || ""}>${photo ? "" : esc((name || "U").trim().charAt(0).toUpperCase())}</span>`;

  /* =========================================================
     DIALOGS
  ========================================================= */
  const YEAR = 365 * 864e5;
  let draftColor = 0, draftPhoto = null, draftFrame = null, draftCat = "all";
  const userLockLeft = () => { const t = S.profile.userChangedAt; return t ? Math.max(0, t + YEAR - Date.now()) : 0; };

  function openEdit(focusFrames) {
    const p = S.profile; draftColor = p.color; draftPhoto = p.photo || null; draftFrame = p.frame || null; draftCat = "all";
    $("#efName").value = p.name; $("#efUser").value = p.username; $("#efBio").value = p.bio; $("#efGoal").value = p.goal;
    $("#efBioCount").textContent = `(${p.bio.length}/120)`;
    const left = userLockLeft(), uh = $("#efUserHint");
    $("#efUser").disabled = left > 0;
    uh.textContent = left > 0
      ? `🔒 Você já alterou o @ recentemente. Nova alteração liberada em ${new Date(Date.now() + left).toLocaleDateString("pt-BR")}.`
      : "O @ só pode ser alterado 1 vez por ano. Escolha com cuidado.";
    $("#efDemoPlan").value = S.demoPlan || ""; $("#efDemoRank").value = String(S.rank);
    paintSwatches(); paintFrames();
    $("#pfEditDlg").showModal();
    if (focusFrames) setTimeout(() => $("#efFramesSec").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }), 60);
  }

  function paintPreview() {
    const dlg = $("#pfEditDlg"), g = GRADS[draftColor] || GRADS[0];
    dlg.style.setProperty("--g1", g[0]); dlg.style.setProperty("--g2", g[1]);
    $("#efPreview").innerHTML = faceHTML(draftPhoto, $("#efName").value) + frameHTML(draftFrame);
    const f = frameById(draftFrame), st = $("#efFrameStatus");
    $("#efPhotoDel").hidden = !draftPhoto;
    if (!f) { st.textContent = "Sem moldura"; st.className = "pf-fstat"; return; }
    st.className = "pf-fstat " + (frameOpen(f) ? "is-ok" : "is-lock");
    st.textContent = frameOpen(f) ? `${f.n} — desbloqueada` : `🔒 ${f.n} — prévia. Requisito: ${f.req.t}`;
  }
  function paintSwatches() {
    $("#efSwatches").innerHTML = GRADS.map((g, i) => `<button type="button" role="radio" aria-checked="${i === draftColor}" aria-label="Cor ${i + 1}" data-c="${i}" class="${i === draftColor ? "is-on" : ""}" style="background:linear-gradient(135deg,${g[0]},${g[1]})"></button>`).join("");
    paintPreview(); paintFrames();
  }
  function paintFrames() {
    $("#efCats").innerHTML = CATS.map(([k, l]) => `<button type="button" class="pf-seg__b${k === draftCat ? " is-on" : ""}" data-cat="${k}">${l}</button>`).join("");
    const list = FR.filter((f) => draftCat === "all" || f.cat === draftCat), open = FR.filter(frameOpen).length;
    $("#efFrameCount").textContent = `${open} de ${FR.length} desbloqueadas`;
    const name = $("#efName").value;
    $("#efFrames").innerHTML =
      `<button type="button" class="pf-ft${!draftFrame ? " is-on" : ""}" data-fr=""><span class="pf-ft__av">${faceHTML(draftPhoto, name)}</span><b>Sem moldura</b><small>Simples</small></button>` +
      list.map((f) => {
        const ok = frameOpen(f);
        return `<button type="button" class="pf-ft${f.id === draftFrame ? " is-on" : ""}${ok ? "" : " is-lock"}" data-fr="${f.id}" title="${esc(f.req.t)}"><span class="pf-ft__av">${faceHTML(draftPhoto, name)}${frameHTML(f.id)}${ok ? "" : '<em class="pf-ft__lock">🔒</em>'}</span><b>${esc(f.n)}</b><small>${ok ? "Desbloqueada" : esc(f.req.t)}</small></button>`;
      }).join("");
  }

  function readPhoto(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) return toast("Escolha um arquivo de imagem.", "error");
    if (file.size > 8e6) return toast("Imagem muito grande (máximo 8 MB).", "error");
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas"), N = 256, s = Math.min(img.width, img.height);
        c.width = c.height = N;
        c.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, N, N);
        draftPhoto = c.toDataURL("image/jpeg", 0.85); paintPreview(); paintFrames();
      };
      img.onerror = () => toast("Não foi possível ler a imagem.", "error");
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  function saveEdit(e) {
    e.preventDefault();
    const p = S.profile, name = $("#efName").value.trim();
    const user = $("#efUser").value.trim().toLowerCase().replace(/[^a-z0-9_.]/g, "");
    if (!name) { toast("Informe seu nome.", "error"); return; }
    if (user.length < 3) { toast("Usuário inválido: mínimo de 3 caracteres (letras, números, ponto ou _).", "error"); return; }
    let changedAt = p.userChangedAt || null;
    if (user !== p.username) {
      if (userLockLeft() > 0) { toast("O @ só pode ser alterado 1 vez por ano.", "error"); return; }
      if (!confirm(`Alterar seu usuário para @${user}?\nVocê só poderá mudar de novo daqui a 1 ano.`)) return;
      changedAt = Date.now();
    }
    let frame = draftFrame;
    if (frame && !frameOpen(frameById(frame))) { frame = p.frame || null; toast("Essa moldura ainda está bloqueada — mantive a anterior.", "error"); }
    S.profile = { ...p, name, username: user, userChangedAt: changedAt, bio: $("#efBio").value.trim().slice(0, 120), goal: $("#efGoal").value, color: draftColor, photo: draftPhoto, frame };
    if (session) {
      try {
        const users = read("at_users", []), u = users.find((x) => x.id === session.id);
        if (u) { u.name = name; u.updatedAt = new Date().toISOString(); localStorage.setItem("at_users", JSON.stringify(users)); }
        localStorage.setItem("at_session", JSON.stringify({ ...session, name }));
      } catch { /* ignora */ }
    }
    save(); renderHero(); $("#pfEditDlg").close(); toast("Perfil atualizado!");
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "aghamenon-meus-dados.json";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast("Dados exportados.");
  }

  function deleteAccount() {
    try {
      const users = read("at_users", []).filter((u) => !session || u.id !== session.id);
      localStorage.setItem("at_users", JSON.stringify(users));
      localStorage.removeItem("at_session"); localStorage.removeItem(KEY);
    } catch { /* ignora */ }
    location.href = "index.html";
  }

  /* =========================================================
     EVENTOS
  ========================================================= */
  function bind() {
    $("#pfEdit").addEventListener("click", () => openEdit(false));
    $("#pfSettingsBtn").addEventListener("click", () => $("#config").scrollIntoView({ behavior: reduced ? "auto" : "smooth" }));
    $("#pfFrames").addEventListener("click", () => openEdit(true));

    document.addEventListener("click", (e) => {
      const t = e.target;
      if (t.closest("[data-close]")) { const d = t.closest("dialog"); if (d) d.close(); return; }
      if (t.matches("dialog.pf-dialog")) { t.close(); return; }
      if (t.closest("#pfCheckBtn")) return checkin();
      const b = t.closest("[data-b]"); if (b) return openBadge(b.dataset.b);
      const bf = t.closest("#pfBadgeSeg [data-f]"); if (bf) { badgeFilter = bf.dataset.f; return renderBadges(); }
      const mt = t.closest("#pfMetricSeg [data-m]"); if (mt) { CH.metric = mt.dataset.m; return renderChart(); }
      const md = t.closest("#pfModeSeg [data-mode]"); if (md) { pomoStop(); P.mode = md.dataset.mode; P.left = totalSec(); return renderPomo(); }
      if (t.closest("#pfPomoGo")) return pomoToggle();
      if (t.closest("#pfPomoReset")) return pomoReset();
      const ga = t.closest("[data-act]"); if (ga) { const row = ga.closest(".pf-goal"); return goalAct(Number(row.dataset.id), ga.dataset.act); }
      const ft = t.closest("#efFrames [data-fr]"); if (ft) { draftFrame = ft.dataset.fr || null; paintPreview(); return paintFrames(); }
      const ct = t.closest("#efCats [data-cat]"); if (ct) { draftCat = ct.dataset.cat; return paintFrames(); }
      if (t.closest("#efPhotoBtn")) return $("#efPhoto").click();
      if (t.closest("#efPhotoDel")) { draftPhoto = null; paintPreview(); return paintFrames(); }
      const sw = t.closest("#efSwatches [data-c]"); if (sw) { draftColor = Number(sw.dataset.c); return paintSwatches(); }
      if (t.closest("#pfExport")) return exportData();
      if (t.closest("#pfReset")) {
        if (confirm("Restaurar os dados de demonstração? Seu progresso atual neste navegador será substituído.")) { localStorage.removeItem(KEY); location.reload(); }
        return;
      }
      if (t.closest("#pfDelete")) { $("#delConfirm").value = ""; $("#delGo").disabled = true; $("#pfDeleteDlg").showModal(); }
    });

    document.addEventListener("change", (e) => {
      const t = e.target;
      if (t.id === "pfPeriod") { CH.days = Number(t.value); renderChart(); }
      if (t.id === "pfSort") renderSubjects();
      if (t.id === "efPhoto") { readPhoto(t.files && t.files[0]); t.value = ""; }
      if (t.id === "efDemoPlan") { S.demoPlan = t.value || null; save(); paintPreview(); paintFrames(); renderPlans(); }
      if (t.id === "efDemoRank") { S.rank = Number(t.value); save(); paintPreview(); paintFrames(); }
      if (t.id === "pfFocusLen") { MODES.focus.m = Number(t.value); if (P.mode === "focus") { P.left = totalSec(); } renderPomo(); }
      if (t.dataset && t.dataset.pref) { S.prefs[t.dataset.pref] = t.checked; save(); applyPrefs(); if (t.dataset.pref === "effects" && t.checked) confetti(40); }
    });

    document.addEventListener("input", (e) => {
      if (e.target.id === "efBio") $("#efBioCount").textContent = `(${e.target.value.length}/120)`;
      if (e.target.id === "efName") { paintPreview(); paintFrames(); }
      if (e.target.id === "delConfirm") $("#delGo").disabled = e.target.value.trim().toUpperCase() !== "EXCLUIR";
    });

    document.addEventListener("submit", (e) => {
      if (e.target.id === "pfEditForm") return saveEdit(e);
      if (e.target.id === "pfDeleteForm") { e.preventDefault(); if (!$("#delGo").disabled) deleteAccount(); return; }
      if (e.target.id === "pfGoalForm") {
        e.preventDefault();
        const t = $("#gName").value.trim(), max = Math.max(1, Math.min(999, Number($("#gMax").value) || 1));
        if (!t) return;
        S.goals.push({ id: Date.now(), t, cur: 0, max, u: "unidades", paid: false });
        save(); renderGoals(); renderInsights(); toast("Meta adicionada!");
      }
    });

    addEventListener("beforeunload", () => { if (P.running) save(); });
  }

  /* =========================================================
     INIT
  ========================================================= */
  function safe(fn) { try { fn(); } catch (e) { console.error("[perfil]", fn.name, e); } }
  function init() {
    document.documentElement.classList.add("pf-js");
    [applyPrefs, () => checkBadges(true), renderHero, renderStats, renderLevel, renderCheckin, renderChart, renderRadar, renderSubjects, renderHeat, renderInsights, renderPomo, renderGoals, renderBadges, renderActivity, renderPlans, renderSettings, bind, initParticles, initTilt, initSpy, () => observeReveal(document)].forEach(safe);
    setInterval(renderActivity, 60000);
    setTimeout(() => $$(".pf-reveal").forEach((el) => el.classList.add("is-in")), 1500);
    return;
    applyPrefs();
    checkBadges(true);   // registra o que já está desbloqueado, sem confete
    renderHero(); renderStats(); renderLevel(); renderCheckin();
    renderChart(); renderRadar(); renderSubjects();
    renderHeat(); renderInsights();
    renderPomo(); renderGoals();
    renderBadges(); renderActivity();
    renderPlans(); renderSettings();
    bind(); initParticles(); initTilt(); initSpy();
    observeReveal(document);
    setInterval(renderActivity, 60000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
