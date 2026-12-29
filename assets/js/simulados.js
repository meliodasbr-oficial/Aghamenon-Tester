// ================= LOGIN =================


// ================= USUÁRIO =================
const user = {
  premium: false // depois vem do backend
};

// ================= SIMULADOS =================
const simulados = [
  { nome:"ENEM 2024", tipo:"enem" },
  { nome:"Matemática Geral", tipo:"gerais" },

  { nome:"Redação Tema Atual", tipo:"redacao", pago:true },
  { nome:"Concurso Público", tipo:"concurso", pago:true },

  { nome:"Engenharia Básica", tipo:"especifico", premium:true }
];

// ================= REDAÇÃO =================
const REDACAO_KEY = "redacao_status";

function getRedacaoStatus(){
  return JSON.parse(localStorage.getItem(REDACAO_KEY)) || {};
}

// ================= RENDER =================
function render(){
  const grid = document.getElementById("simuladosGrid");
  const search = document.getElementById("searchInput").value.toLowerCase();
  const filter = document.getElementById("filterType").value;

  grid.innerHTML = "";

  simulados.forEach(sim => {

    if(filter !== "all" && sim.tipo !== filter) return;
    if(!sim.nome.toLowerCase().includes(search)) return;

    let locked = false;
    let btnText = "Iniciar";

    // REDAÇÃO
    if(sim.tipo === "redacao"){
      const status = getRedacaoStatus();

      if(status.enviado){
        locked = true;
        btnText = "Já enviado";
      }

      if(status.rascunho){
        btnText = "Continuar";
      }
    }

    // PAGO
    if(sim.pago && !user.premium){
      locked = true;
      btnText = "R$ 5,99";
    }

    // PREMIUM
    if(sim.premium && !user.premium){
      locked = true;
      btnText = "Premium";
    }

    const card = document.createElement("div");
    card.className = "simulado-card";

    if(locked) card.classList.add("locked");

    card.innerHTML = `
      <h3>${sim.nome}</h3>
      <span class="tag">${sim.tipo.toUpperCase()}</span>
      ${sim.pago ? `<span class="tag pago-tag">PAGO</span>` : ""}
      ${sim.premium ? `<span class="tag premium-tag">PREMIUM</span>` : ""}
      <button ${locked ? "disabled" : ""}>${btnText}</button>
    `;

    card.querySelector("button").onclick = () => openSimulado(sim);

    grid.appendChild(card);
  });
}

// ================= AÇÃO =================
function openSimulado(sim){

  if(sim.pago && !user.premium){
    alert("Este simulado custa R$5,99 ou está incluso no Premium.");
    return;
  }

  if(sim.tipo === "redacao"){
    const status = getRedacaoStatus();

    if(status.enviado){
      alert("Você já enviou uma redação.");
      return;
    }

    localStorage.setItem(REDACAO_KEY, JSON.stringify({
      rascunho: true
    }));

    alert("Abrindo redação...");
    return;
  }

  alert("Abrindo simulado...");
}

// ================= FILTROS =================
document.getElementById("searchInput").oninput = render;
document.getElementById("filterType").onchange = render;

// ================= INIT =================
render();