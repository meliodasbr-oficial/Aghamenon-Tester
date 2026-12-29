// ================= LOGIN =================


// ================= CONFIG =================
const STORAGE_KEY = "ranking_data";

// ================= LOAD =================
let rankings = loadRanking();

function loadRanking() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return JSON.parse(saved);
  return generateInitialData();
}

// ================= GERAR =================
function generateInitialData() {
  const data = {
    enem: [],
    redacao: [],
    gerais: [],
    "1v1": [],
    lastReset: new Date().toISOString()
  };

  for (let i = 1; i <= 200; i++) {
    data.enem.push({
      nome: "User" + i,
      pontos: Math.floor(Math.random() * 1000)
    });
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return data;
}

// ================= RESET =================
function checkMonthlyReset() {
  const now = new Date();
  const last = new Date(rankings.lastReset);

  const mudouMes =
    now.getMonth() !== last.getMonth() ||
    now.getFullYear() !== last.getFullYear();

  if (mudouMes && now.getDate() === 1) {
    rankings = generateInitialData();
  }
}

// ================= NÍVEL =================
function getNivel(p) {
  if (p < 200) return "Iniciante";
  if (p < 400) return "Aprendiz";
  if (p < 600) return "Intermediário";
  if (p < 800) return "Avançado";
  if (p < 1000) return "Elite";
  if (p < 1500) return "Mestre";
  return "Aghamenon Obsidian";
}

// ================= RENDER =================
function renderRanking(tipo = "enem") {
  checkMonthlyReset();

  const list = document.getElementById("rankingList");
  list.innerHTML = "";

  const data = rankings[tipo].sort((a, b) => b.pontos - a.pontos);

  data.forEach((user, i) => {
    const el = document.createElement("div");
    el.className = "rank-item";

    el.innerHTML = `
      <span>${i + 1}</span>
      <span>${user.nome}</span>
      <span>${user.pontos}</span>
      <span>${getNivel(user.pontos)}</span>
    `;

    list.appendChild(el);
  });

  updateMyPosition(data);
}

// ================= POSIÇÃO =================
function updateMyPosition(data) {
  const my = {
    nome: session.email,
    pontos: 540
  };

  const pos = data.findIndex(u => u.nome === my.nome);
  const final = pos >= 0 ? pos + 1 : "Fora do Top 200";

  document.getElementById("myPosition").innerHTML = `
    <span>#${final}</span>
    <b>${my.nome}</b>
    <span>${my.pontos} pts</span>
    <span>${getNivel(my.pontos)}</span>
  `;
}

// ================= TABS =================
document.querySelectorAll(".tab").forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll(".tab").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    renderRanking(btn.dataset.type);
  };
});

// ================= AUTO UPDATE =================
setInterval(() => {
  const active = document.querySelector(".tab.active").dataset.type;
  renderRanking(active);
}, 1000);

// ================= INIT =================
renderRanking();