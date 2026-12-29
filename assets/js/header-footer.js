(function () {
  const THEME_KEY = "at_theme";

  function $(id) {
    return document.getElementById(id);
  }

  function getPreferredThemeFromBrowser() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function updateGearIcons(theme) {
    document.querySelectorAll("[data-gear]").forEach((img) => {
      img.src = theme === "dark" ? "assets/img/config_white.svg" : "assets/img/config.svg";
    });
  }

  function syncThemeUI() {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    const isDark = current === "dark";

    const pairs = [
      { sw: "themeSwitchHeader", tx: "themeActionTextHeader" },
      { sw: "themeSwitchMobileTop", tx: "themeActionTextMobileTop" },
    ];

    pairs.forEach(({ sw, tx }) => {
      const themeSwitch = $(sw);
      const themeText = $(tx);

      if (themeSwitch) themeSwitch.checked = isDark;
      if (themeText) themeText.textContent = isDark ? "Tema Claro" : "Tema Escuro";
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_KEY, theme);
    syncThemeUI();
    updateGearIcons(theme);
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") applyTheme(saved);
    else applyTheme(getPreferredThemeFromBrowser());
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(current === "dark" ? "light" : "dark");
  }

  function setupSettingsMenu({ openBtnId, menuId, rowBtnId, switchId }) {
    const openBtn = $(openBtnId);
    const menu = $(menuId);
    const rowBtn = $(rowBtnId);
    const sw = $(switchId);

    if (!openBtn || !menu) return;

    function setOpenState(isOpen) {
      openBtn.classList.toggle("is-open", isOpen);
      openBtn.setAttribute("aria-expanded", String(isOpen));
    }

    function closeMenu() {
      menu.hidden = true;
      setOpenState(false);
    }

    function openMenu() {
      document.querySelectorAll(".settings__menu").forEach((m) => {
        if (m !== menu) m.hidden = true;
      });

      menu.hidden = false;
      openBtn.classList.add("is-spin");
      setTimeout(() => openBtn.classList.remove("is-spin"), 320);
      setOpenState(true);
    }

    function toggleMenu() {
      if (menu.hidden) openMenu();
      else closeMenu();
    }

    openBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMenu();
    });

    if (rowBtn) {
      rowBtn.addEventListener("click", (e) => {
        e.preventDefault();
        toggleTheme();
      });
    }

    if (sw) {
      sw.addEventListener("click", (e) => e.stopPropagation());
      sw.addEventListener("change", () => toggleTheme());
    }

    menu.addEventListener("click", (e) => e.stopPropagation());

    document.addEventListener("click", (e) => {
      if (!menu.hidden && !menu.contains(e.target) && e.target !== openBtn) closeMenu();
    });

    window.addEventListener("scroll", closeMenu, { passive: true });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  function setupMobileMenu() {
    const menuBtn = $("menuBtn");
    const mobileMenu = $("mobileMenu");

    if (!menuBtn || !mobileMenu) return;

    menuBtn.addEventListener("click", () => {
      const willOpen = mobileMenu.hidden;
      mobileMenu.hidden = !willOpen;
      menuBtn.setAttribute("aria-expanded", String(willOpen));
    });

    mobileMenu.addEventListener("click", (e) => {
      const el = e.target;
      if (!el) return;
      if (el.tagName === "A" || el.tagName === "BUTTON") {
        mobileMenu.hidden = true;
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  function updateAuthButtonsUI() {
    const session = JSON.parse(localStorage.getItem("at_session") || "null");
    const isLoggedIn = !!session;

    ["openAuth", "openAuthMobileTop", "openAuthMobile"].forEach((id) => {
      const btn = $(id);
      if (!btn) return;
      btn.textContent = isLoggedIn ? "Minha conta" : "Entrar";
    });

    const logoutBtnHeader = $("logoutBtnHeader");
    const logoutBtnMobile = $("logoutBtnMobile");

    if (logoutBtnHeader) logoutBtnHeader.classList.toggle("hidden", !isLoggedIn);
    if (logoutBtnMobile) logoutBtnMobile.classList.toggle("hidden", !isLoggedIn);
  }

  function bindLogout() {
    const logout = () => {
      localStorage.removeItem("at_session");
      updateAuthButtonsUI();

      if (typeof window.showToast === "function") {
        window.showToast("Você saiu da conta.");
      }
    };

    $("logoutBtnHeader")?.addEventListener("click", logout);
    $("logoutBtnMobile")?.addEventListener("click", logout);
  }

  function setupScrollBar() {
    const scrollBar = $("scrollBar");
    if (!scrollBar) return;

    function updateScrollBar() {
      const docEl = document.documentElement;
      const scrollTop = docEl.scrollTop || document.body.scrollTop;
      const scrollHeight = (docEl.scrollHeight || document.body.scrollHeight) - docEl.clientHeight;
      const pct = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
      scrollBar.style.width = pct.toFixed(2) + "%";
    }

    document.addEventListener("scroll", updateScrollBar, { passive: true });
    updateScrollBar();
  }

  function setupToTop() {
    const toTopBtn = $("toTopBtn");
    if (!toTopBtn) return;

    function updateToTopVisibility() {
      const show = window.scrollY > 500;
      toTopBtn.classList.toggle("is-show", show);
    }

    toTopBtn.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    document.addEventListener("scroll", updateToTopVisibility, { passive: true });
    updateToTopVisibility();
  }

  function setupReveal() {
    const reveals = Array.from(document.querySelectorAll(".reveal"));
    let lastY = window.scrollY;

    if (!reveals.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const dirDown = window.scrollY >= lastY;
        lastY = window.scrollY;

        for (const entry of entries) {
          const el = entry.target;
          if (entry.isIntersecting) {
            el.classList.add("is-in");
            el.classList.remove("is-out-up", "is-out-down");
          } else {
            el.classList.remove("is-in");
            el.classList.add(dirDown ? "is-out-up" : "is-out-down");
          }
        }
      },
      { threshold: 0.12 }
    );

    reveals.forEach((el) => io.observe(el));
  }

  function setYear() {
    const year = $("year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function injectHeader() {
    const root = $("site-header");
    if (!root) return;

    root.innerHTML = `
      <header class="header">
        <div class="container header__inner">
          <a class="brand" href="index.html">
            <span class="brand__mark">AT</span>
            <span class="brand__name">Aghamenon Toberlock <span class="muted">Estudos</span></span>
          </a>

          <nav class="nav" aria-label="Navegação principal">
            <a class="nav__link" href="index.html#ofertas">O que oferecemos</a>
            <a class="nav__link" href="index.html#comentarios">Comentários</a>
            <a class="nav__link" href="index.html#contato">Contato</a>
            <a class="nav__link" href="index.html#faq">FAQ</a>

            <button class="btn btn--primary" id="openAuth" type="button">Entrar</button>

            <div class="settings settings--nav">
              <button class="icon-btn icon-btn--gear" id="openSettingsHeader" type="button" aria-label="Abrir configurações" aria-expanded="false">
                <img class="gear-img" src="assets/img/config.svg" alt="" aria-hidden="true" data-gear />
              </button>

              <div class="settings__menu" id="settingsMenuHeader" hidden>
                <div class="settings__title">Configurações</div>

                <button class="theme-row" id="themeRowBtnHeader" type="button">
                  <div>
                    <b id="themeActionTextHeader">Tema Escuro</b>
                    <div class="tiny muted">Altere entre modo escuro e claro</div>
                  </div>

                  <span class="switch">
                    <input id="themeSwitchHeader" type="checkbox" />
                    <span class="switch__track" aria-hidden="true"></span>
                    <span class="switch__thumb" aria-hidden="true"></span>
                  </span>
                </button>

                <hr class="settings__divider" />
                <button class="settings__logout hidden" id="logoutBtnHeader" type="button">Sair</button>
              </div>
            </div>
          </nav>

          <div class="header__actions">
            <button class="btn btn--primary" id="openAuthMobileTop" type="button">Entrar</button>

            <div class="settings settings--mobileTop">
              <button class="icon-btn icon-btn--gear" id="openSettingsMobileTop" type="button" aria-label="Abrir configurações" aria-expanded="false">
                <img class="gear-img" src="assets/img/config.svg" alt="" aria-hidden="true" data-gear />
              </button>

              <div class="settings__menu settings__menu--mobileTop" id="settingsMenuMobileTop" hidden>
                <div class="settings__title">Configurações</div>

                <button class="theme-row" id="themeRowBtnMobileTop" type="button">
                  <div>
                    <b id="themeActionTextMobileTop">Tema Escuro</b>
                    <div class="tiny muted">Altere entre modo escuro e claro</div>
                  </div>

                  <span class="switch">
                    <input id="themeSwitchMobileTop" type="checkbox" />
                    <span class="switch__track" aria-hidden="true"></span>
                    <span class="switch__thumb" aria-hidden="true"></span>
                  </span>
                </button>

                <hr class="settings__divider" />
                <button class="settings__logout hidden" id="logoutBtnMobile" type="button">Sair</button>
              </div>
            </div>

            <button class="menu-btn" id="menuBtn" type="button" aria-label="Abrir menu" aria-expanded="false">
              <span></span><span></span><span></span>
            </button>
          </div>
        </div>

        <div class="mobile" id="mobileMenu" hidden>
          <div class="container mobile__inner">
            <a href="index.html#ofertas" class="mobile__link">O que oferecemos</a>
            <a href="index.html#comentarios" class="mobile__link">Comentários</a>
            <a href="index.html#contato" class="mobile__link">Contato</a>
            <a href="index.html#faq" class="mobile__link">FAQ</a>
            <button class="mobile__link" id="openAuthMobile" type="button">Entrar / Criar conta</button>
          </div>
        </div>
      </header>
    `;
  }

  function injectFooter() {
    const root = $("site-footer");
    if (!root) return;

    root.innerHTML = `
      <footer class="footer">
        <div class="container footer__inner">
          <div class="footer__brand">
            <div class="brand">
              <span class="brand__mark">AT</span>
              <span class="brand__name">Aghamenon Toberlock <span class="muted">Estudos</span></span>
            </div>
          </div>

          <p class="footer__copy">© <span id="year"></span> Todos os direitos reservados.</p>

          <div class="footer__links">
            <a href="index.html#ofertas">Recursos</a>
            <a href="index.html#planos">Planos</a>
            <a href="index.html#faq">FAQ</a>
            <a href="index.html#contato">Contato</a>
            <a href="https://www.instagram.com/aghamenontoberlockestudos_ofc/" target="_blank" rel="noopener noreferrer" class="footer__instagram">Instagram</a>
          </div>
        </div>
      </footer>
    `;
  }

  document.addEventListener("DOMContentLoaded", () => {
    injectHeader();
    injectFooter();

    initTheme();

    const mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    if (mq) {
      mq.addEventListener("change", () => {
        const saved = localStorage.getItem(THEME_KEY);
        if (!saved) applyTheme(getPreferredThemeFromBrowser());
      });
    }

    setupSettingsMenu({
      openBtnId: "openSettingsHeader",
      menuId: "settingsMenuHeader",
      rowBtnId: "themeRowBtnHeader",
      switchId: "themeSwitchHeader",
    });

    setupSettingsMenu({
      openBtnId: "openSettingsMobileTop",
      menuId: "settingsMenuMobileTop",
      rowBtnId: "themeRowBtnMobileTop",
      switchId: "themeSwitchMobileTop",
    });

    setupMobileMenu();
    updateAuthButtonsUI();
    bindLogout();
    setupScrollBar();
    setupToTop();
    setupReveal();
    setYear();
  });

  window.updateHeaderAuthUI = updateAuthButtonsUI;
})();