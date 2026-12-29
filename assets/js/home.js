/* =========================================================
   AGHAMENON — DASHBOARD JS
========================================================= */


/* =========================================================
   ELEMENTOS
========================================================= */

const chatBox =
  document.getElementById("chatBox");

const openChat =
  document.getElementById("openChat");

const closeChat =
  document.getElementById("closeChat");

const chatBody =
  document.getElementById("chatBody");

const chatForm =
  document.getElementById("chatForm");

const chatInput =
  document.getElementById("chatInput");

const searchInput =
  document.getElementById("globalSearch");

const periodSelect =
  document.getElementById("periodSelect");


/* =========================================================
   DADOS TEMPORÁRIOS
   ---------------------------------------------------------
   Posteriormente isso pode vir da API.
========================================================= */

const dashboardData = {

  user: {

    name: "Usuário",

    level: 5,

    xp: 8640,

    levelXp: 600,

    nextLevelXp: 1000,

    streak: 5

  },


  statistics: {

    accuracy: 74,

    previousAccuracy: 68,

    questions: 428,

    correct: 317,

    simulations: 18,

    studyMinutes: 760,

    weeklyStudyMinutes: 120

  },


  subjects: [

    {
      name: "Matemática",
      accuracy: 78,
      evolution: 12
    },

    {
      name: "Português",
      accuracy: 64,
      evolution: 5
    },

    {
      name: "História",
      accuracy: 71,
      evolution: 8
    },

    {
      name: "Física",
      accuracy: 52,
      evolution: -3
    },

    {
      name: "Química",
      accuracy: 81,
      evolution: 15
    },

    {
      name: "Biologia",
      accuracy: 69,
      evolution: 4
    }

  ]

};


/* =========================================================
   UTILITÁRIOS
========================================================= */

function escapeHTML(value){

  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

}


/* =========================================================
   USER
========================================================= */

function loadUser(){

  const element =
    document.getElementById("userName");

  if(!element) return;

  element.textContent =
    dashboardData.user.name;

}


/* =========================================================
   CHAT
========================================================= */

function openChatWindow(){

  if(!chatBox) return;

  chatBox.hidden = false;

  if(chatInput){

    chatInput.focus();

  }

}


function closeChatWindow(){

  if(!chatBox) return;

  chatBox.hidden = true;

}


function toggleChat(){

  if(!chatBox) return;

  if(chatBox.hidden){

    openChatWindow();

  }else{

    closeChatWindow();

  }

}


if(openChat){

  openChat.addEventListener(
    "click",
    toggleChat
  );

}


if(closeChat){

  closeChat.addEventListener(
    "click",
    closeChatWindow
  );

}


/* =========================================================
   CHAT MESSAGE
========================================================= */

function addMessage(
  text,
  type = "ai"
){

  if(!chatBody) return;


  const message =
    document.createElement("div");

  message.className =
    `msg ${type}`;

  message.textContent =
    text;


  chatBody.appendChild(message);


  chatBody.scrollTop =
    chatBody.scrollHeight;

}


/* =========================================================
   CHAT
========================================================= */

function sendChatMessage(){

  if(!chatInput) return;


  const text =
    chatInput.value.trim();


  if(!text) return;


  addMessage(
    text,
    "user"
  );


  chatInput.value = "";


  /*
   * Aqui futuramente:
   *
   * fetch("/api/ai/chat", {
   *   method: "POST",
   *   body: JSON.stringify({
   *      message: text
   *   })
   * })
   *
   * Depois substituir a resposta
   * temporária abaixo pela resposta
   * verdadeira da IA.
   */


  setTimeout(() => {

    addMessage(
      "Estou analisando seus dados de desempenho. Em breve sua recomendação personalizada aparecerá aqui."
    );

  }, 500);

}


if(chatForm){

  chatForm.addEventListener(
    "submit",
    function(event){

      event.preventDefault();

      sendChatMessage();

    }
  );

}


/* =========================================================
   SUGESTÕES DO CHAT
========================================================= */

document
  .querySelectorAll(".chat-suggestions button")
  .forEach(button => {

    button.addEventListener(
      "click",
      () => {

        const question =
          button.textContent.trim();

        if(chatInput){

          chatInput.value =
            question;

          sendChatMessage();

        }

      }
    );

  });


/* =========================================================
   BUSCA
========================================================= */

if(searchInput){

  searchInput.addEventListener(
    "keydown",
    function(event){

      if(event.key !== "Enter"){

        return;

      }


      const query =
        searchInput.value.trim();


      if(!query){

        return;

      }


      /*
       * Posteriormente:
       *
       * window.location.href =
       * `/buscar?q=${encodeURIComponent(query)}`;
       */


      console.log(
        "Pesquisar:",
        query
      );

    }
  );

}


/* =========================================================
   ATALHO "/" PARA BUSCA
========================================================= */

document.addEventListener(
  "keydown",
  function(event){

    const tag =
      document.activeElement?.tagName;


    if(
      event.key === "/" &&
      tag !== "INPUT" &&
      tag !== "TEXTAREA"
    ){

      event.preventDefault();

      searchInput?.focus();

    }

  }
);


/* =========================================================
   PERÍODO DO GRÁFICO
========================================================= */

if(periodSelect){

  periodSelect.addEventListener(
    "change",
    function(){

      const period =
        this.value;


      /*
       * Aqui futuramente você pode
       * buscar dados reais:
       *
       * GET /api/dashboard/performance?days=30
       */


      console.log(
        "Período selecionado:",
        period
      );

    }
  );

}


/* =========================================================
   NOTIFICAÇÕES
========================================================= */

const notificationButton =
  document.getElementById(
    "notificationButton"
  );


if(notificationButton){

  notificationButton.addEventListener(
    "click",
    function(){

      /*
       * Futuramente abrir:
       *
       * painel de notificações
       */

      console.log(
        "Abrir notificações"
      );

    }
  );

}


/* =========================================================
   PERFIL
========================================================= */

const profileButton =
  document.getElementById(
    "profileButton"
  );


if(profileButton){

  profileButton.addEventListener(
    "click",
    function(){

      /*
       * Futuramente:
       *
       * window.location.href =
       * "/perfil";
       */

      console.log(
        "Abrir perfil"
      );

    }
  );

}


/* =========================================================
   ANIMAÇÃO DOS NÚMEROS
========================================================= */

function animateNumber(
  element,
  target,
  duration = 700
){

  if(!element) return;


  const start =
    performance.now();


  function update(time){

    const progress =
      Math.min(
        (time - start) / duration,
        1
      );


    const eased =
      1 -
      Math.pow(
        1 - progress,
        3
      );


    const value =
      Math.floor(
        target * eased
      );


    element.textContent =
      value.toLocaleString(
        "pt-BR"
      );


    if(progress < 1){

      requestAnimationFrame(update);

    }

  }


  requestAnimationFrame(update);

}


/* =========================================================
   INICIALIZAÇÃO
========================================================= */

function initDashboard(){

  loadUser();


  console.log(
    "Dashboard Aghamenon inicializado."
  );


  /*
   * Aqui é onde futuramente
   * você poderá fazer:
   *
   * loadDashboardData();
   *
   * loadSubjects();
   *
   * loadMissions();
   *
   * loadActivity();
   *
   * loadAchievements();
   *
   * loadRanking();
   */

}


document.addEventListener(
  "DOMContentLoaded",
  initDashboard
);