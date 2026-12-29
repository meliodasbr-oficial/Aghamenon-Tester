const CONSENT_COOKIE = "at_consent";
const CONSENT_DAYS = 180;

function setCookie(name, value, days) {
  const maxAge = days * 24 * 60 * 60;
  const secure = location.protocol === "https:" ? " Secure;" : "";
  document.cookie =
    `${encodeURIComponent(name)}=${encodeURIComponent(value)};` +
    ` Max-Age=${maxAge}; Path=/; SameSite=Lax;${secure}`;
}

function getCookie(name) {
  const n = encodeURIComponent(name) + "=";
  const parts = document.cookie.split(";");
  for (let p of parts) {
    p = p.trim();
    if (p.startsWith(n)) return decodeURIComponent(p.substring(n.length));
  }
  return "";
}

function hasConsent() {
  return !!getCookie(CONSENT_COOKIE);
}

function injectStyles() {
  if (document.getElementById("cookieStyles")) return;

  const style = document.createElement("style");
  style.id = "cookieStyles";
  style.textContent = `
    .cookie-bar {
      position: fixed;
      left: 14px;
      right: 14px;
      bottom: 14px;
      z-index: 9999;
      display: grid;
      gap: 10px;
      padding: 14px;
      border-radius: 16px;
      border: 1px solid rgba(255,255,255,.12);
      background: rgba(18,18,28,.86);
      backdrop-filter: blur(10px);
      box-shadow: 0 12px 30px rgba(0,0,0,.35);
    }

    [data-theme="light"] .cookie-bar {
      background: rgba(255,255,255,.92);
      border-color: rgba(0,0,0,.10);
      box-shadow: 0 12px 30px rgba(0,0,0,.12);
    }

    .cookie-bar__top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
    }

    .cookie-bar__title {
      font-weight: 900;
      font-size: 14px;
      margin: 0;
    }

    .cookie-bar__text {
      margin: 6px 0 0;
      font-size: 13px;
      line-height: 1.35;
      opacity: .9;
    }

    .cookie-bar__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
    }

    .cookie-btn {
      border: 1px solid rgba(255,255,255,.16);
      background: rgba(255,255,255,.06);
      color: inherit;
      padding: 10px 12px;
      border-radius: 12px;
      font-weight: 800;
      cursor: pointer;
    }

    [data-theme="light"] .cookie-btn {
      border-color: rgba(0,0,0,.12);
      background: rgba(0,0,0,.04);
    }

    .cookie-btn--primary {
      border-color: transparent;
      background: #6d5efc;
      color: white;
    }

    .cookie-link {
      font-size: 13px;
      opacity: .85;
      text-decoration: underline;
      cursor: pointer;
      border: 0;
      background: transparent;
      color: inherit;
      padding: 0;
      font-weight: 700;
    }
  `;
  document.head.appendChild(style);
}

function createBanner() {
  const bar = document.createElement("div");
  bar.className = "cookie-bar";
  bar.setAttribute("role", "dialog");
  bar.setAttribute("aria-label", "Preferências de cookies");

  bar.innerHTML = `
    <div class="cookie-bar__top">
      <div>
        <div class="cookie-bar__title">Cookies 🍪</div>
        <p class="cookie-bar__text">
          Usamos cookies para manter sua sessão e preferências. Você pode aceitar ou recusar cookies opcionais.
        </p>
      </div>
    </div>

    <div class="cookie-bar__actions">
      <button class="cookie-btn cookie-btn--primary" id="cookieAcceptAll" type="button">Aceitar</button>
      <button class="cookie-btn" id="cookieReject" type="button">Recusar opcionais</button>
      <button class="cookie-link" id="cookieDetails" type="button">Detalhes</button>
    </div>
  `;

  bar.querySelector("#cookieAcceptAll")?.addEventListener("click", () => {
    setCookie(CONSENT_COOKIE, "all", CONSENT_DAYS);
    bar.remove();
  });

  bar.querySelector("#cookieReject")?.addEventListener("click", () => {
    setCookie(CONSENT_COOKIE, "essential", CONSENT_DAYS);
    bar.remove();
  });

  bar.querySelector("#cookieDetails")?.addEventListener("click", () => {
    alert(
      "Essenciais: login/sessão, segurança e preferências do site.\n" +
      "Opcionais: métricas/analytics (se adicionadas no futuro).\n\n" +
      "Você pode mudar isso limpando os cookies do navegador."
    );
  });

  return bar;
}

(function initCookieBanner() {
  try {
    injectStyles();
    if (hasConsent()) return;

    document.addEventListener("DOMContentLoaded", () => {
      setTimeout(() => document.body.appendChild(createBanner()), 300);
    });
  } catch {
    // se falhar, não trava site
  }
})();