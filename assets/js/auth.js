(function () {
  const USERS_KEY = "at_users";
  const SESSION_KEY = "at_session";
  const ORDERS_KEY = "at_orders";
  const TERMS_VERSION = "2026-03-05";

  const PASS_ICONS = {
    hide: `
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
        <path d="M2.1 12s3.6-7 9.9-7 9.9 7 9.9 7-3.6 7-9.9 7S2.1 12 2.1 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `,
    show: `
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
        <path d="M3 3l18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M10.7 10.7a3.2 3.2 0 0 0 4.6 4.6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M6.5 6.6C4 8.5 2.1 12 2.1 12s3.6 7 9.9 7c2 0 3.8-.5 5.2-1.3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M13.5 5.2c5.2.8 8.4 6.8 8.4 6.8s-.9 1.8-2.6 3.7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `,
  };

  function $(id) {
    return document.getElementById(id);
  }

  function getUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY)) || null;
    } catch {
      return null;
    }
  }

  function saveSession(session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  function getOrders() {
    try {
      return JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveOrders(orders) {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  }

  function generateId(prefix = "id") {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  }

  function ensureToastHost(parent) {
    let host = parent.querySelector(":scope > .toast-host");
    if (!host) {
      host = document.createElement("div");
      host.className = "toast-host";
      host.setAttribute("aria-live", "polite");
      host.setAttribute("aria-atomic", "true");
      parent.appendChild(host);
    }
    return host;
  }

  function bodyToastHost() {
    return ensureToastHost(document.body);
  }

  function dialogToastHost(openDialog) {
    return ensureToastHost(openDialog);
  }

  function migrateToastsToBody() {
    const bodyHost = bodyToastHost();
    document.querySelectorAll("dialog .toast-host .toast").forEach((t) => {
      bodyHost.appendChild(t);
    });
  }

  function showToast(message, type = "success", duration = 2600) {
    const openDialog = document.querySelector("dialog[open]");
    const host = openDialog ? dialogToastHost(openDialog) : bodyToastHost();

    const toast = document.createElement("div");
    toast.className = `toast ${type === "error" ? "toast--error" : ""}`;
    toast.innerHTML = `
      <div class="toast__icon">${type === "error" ? "!" : "✓"}</div>
      <div class="toast__text">${message}</div>
    `;

    host.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("is-in"));

    if (openDialog) {
      const handler = () => {
        migrateToastsToBody();
        openDialog.removeEventListener("close", handler);
      };
      openDialog.addEventListener("close", handler);
    }

    setTimeout(() => {
      toast.classList.remove("is-in");
      toast.classList.add("is-out");
      toast.addEventListener("animationend", () => toast.remove(), { once: true });
    }, duration);
  }

  window.showToast = showToast;

  function termsAccepted() {
    const cb = $("regTerms");
    return !!cb && cb.checked === true;
  }

  function paintTermsHint(ok) {
    const hint = $("termsHint");
    if (!hint) return;
    hint.textContent = ok ? "" : "Você precisa aceitar os Termos e a Política de Privacidade para continuar.";
  }

  function getPasswordRules(pass) {
    const s = String(pass || "");
    return {
      length: s.length >= 6,
      upper: /[A-Z]/.test(s),
      number: /[0-9]/.test(s),
      special: /[^A-Za-z0-9]/.test(s),
    };
  }

  function isPasswordStrong(pass) {
    const r = getPasswordRules(pass);
    return r.length && r.upper && r.number && r.special;
  }

  function ensurePassHint() {
    const passInput = $("regPass");
    if (!passInput) return null;

    let hint = document.querySelector(".pass-hint");
    if (hint) return hint;

    hint = document.createElement("div");
    hint.className = "pass-hint tiny muted";
    hint.style.marginTop = "6px";
    hint.style.display = "grid";
    hint.style.gap = "4px";
    hint.innerHTML = `
      <div data-rule="length">• Mínimo 6 caracteres</div>
      <div data-rule="upper">• 1 letra maiúscula</div>
      <div data-rule="number">• 1 número</div>
      <div data-rule="special">• 1 caractere especial</div>
    `;

    const field = passInput.closest(".field");
    if (field) field.appendChild(hint);

    return hint;
  }

  function paintPassHint(pass) {
    const hint = ensurePassHint();
    if (!hint) return;

    const r = getPasswordRules(pass);
    const map = {
      length: r.length,
      upper: r.upper,
      number: r.number,
      special: r.special,
    };

    Object.keys(map).forEach((k) => {
      const el = hint.querySelector(`[data-rule="${k}"]`);
      if (!el) return;
      el.style.opacity = map[k] ? "1" : ".55";
      el.style.fontWeight = map[k] ? "800" : "400";
    });
  }

  function onlyDigits(s) {
    return String(s || "").replace(/\D/g, "");
  }

  function setPassIcon(btn, state) {
    const holder = btn.querySelector(".pass__ic");
    if (!holder) return;

    holder.innerHTML = state === "shown" ? PASS_ICONS.hide : PASS_ICONS.show;
    btn.dataset.passState = state;
    btn.setAttribute("aria-label", state === "shown" ? "Ocultar senha" : "Mostrar senha");
  }

  function setupPasswordToggles() {
    document.querySelectorAll("[data-toggle-pass]").forEach((btn) => {
      setPassIcon(btn, btn.dataset.passState || "hidden");

      btn.addEventListener("click", () => {
        const inputId = btn.getAttribute("data-toggle-pass");
        const input = $(inputId);
        if (!input) return;

        const willShow = input.type === "password";
        input.type = willShow ? "text" : "password";
        setPassIcon(btn, willShow ? "shown" : "hidden");
      });
    });
  }

  function createOrderForPlan(plan) {
    const session = getSession();
    if (!session) throw new Error("not_logged_in");

    const orders = getOrders();
    const orderId = generateId("order");

    orders.push({
      id: orderId,
      userId: session.id,
      userEmail: session.email,
      plan,
      status: "pending",
      createdAt: new Date().toISOString(),
    });

    saveOrders(orders);
    return orderId;
  }

  function injectAuthDialog() {
    if ($("authDialog")) return;

    const dialog = document.createElement("dialog");
    dialog.className = "auth";
    dialog.id = "authDialog";
    dialog.setAttribute("aria-label", "Entrar ou criar conta");

    dialog.innerHTML = `
      <div class="auth__panel">
        <button class="auth__close" id="closeAuth" type="button" aria-label="Fechar">✕</button>

        <div class="auth__head">
          <div class="auth__brand">
            <span class="brand__mark" style="color: white;">AT</span>
            <div>
              <b class="brand__name_b">Aghamenon Toberlock</b>
              <div class="tiny muted">Entrar / Criar conta</div>
            </div>
          </div>
        </div>

        <div class="auth__tabs">
          <button class="tab is-active" id="tabLogin" type="button">Entrar</button>
          <button class="tab" id="tabRegister" type="button">Criar conta</button>
        </div>

        <section class="auth__content is-active" id="loginPane">
          <div class="grid-2">
            <div class="field">
              <label for="loginEmail">Email</label>
              <input id="loginEmail" type="email" placeholder="seuemail@exemplo.com" autocomplete="email" />
            </div>

            <div class="field">
              <label for="loginPass">Senha</label>
              <div class="pass">
                <input id="loginPass" type="password" placeholder="Sua senha" autocomplete="current-password" />
                <button class="pass__btn" type="button" data-toggle-pass="loginPass" aria-label="Mostrar senha" data-pass-state="hidden">
                  <span class="pass__ic" aria-hidden="true"></span>
                </button>
              </div>
            </div>
          </div>

          <button class="btn btn--primary btn--full" id="doLogin" type="button">Entrar</button>
          <p class="tiny muted" style="margin:10px 0 0;"></p>
        </section>

        <section class="auth__content" id="registerPane">
          <div class="grid-2">
            <div class="field">
              <label for="regName">Nome</label>
              <input id="regName" type="text" placeholder="Seu nome" autocomplete="name" required />
            </div>

            <div class="field">
              <label for="regEmail">Email</label>
              <input id="regEmail" type="email" placeholder="seuemail@exemplo.com" autocomplete="email" required />
            </div>

            <div class="field">
              <label for="regCpf">CPF</label>
              <input id="regCpf" type="text" placeholder="000.000.000-00" inputmode="numeric" required />
            </div>

            <div class="field">
              <label for="regCity">Cidade</label>
              <input id="regCity" type="text" placeholder="Sua cidade" required />
            </div>

            <div class="field" style="grid-column:1/-1;">
              <label for="regAddress">Endereço</label>
              <input id="regAddress" type="text" placeholder="Rua, número, bairro..." required />
            </div>

            <div class="field">
              <label for="regPass">Senha</label>
              <div class="pass">
                <input id="regPass" type="password" placeholder="Crie uma senha" autocomplete="new-password" required />
                <button class="pass__btn" type="button" data-toggle-pass="regPass" aria-label="Mostrar senha" data-pass-state="hidden">
                  <span class="pass__ic" aria-hidden="true"></span>
                </button>
              </div>
            </div>

            <div class="field">
              <label for="regPass2">Confirmar senha</label>
              <div class="pass">
                <input id="regPass2" type="password" placeholder="Repita a senha" autocomplete="new-password" required />
                <button class="pass__btn" type="button" data-toggle-pass="regPass2" aria-label="Mostrar senha" data-pass-state="hidden">
                  <span class="pass__ic" aria-hidden="true"></span>
                </button>
              </div>
            </div>
          </div>

          <div class="plan-pick">
            <div class="plan-pick__head">
              <b class="brand__name_b">Escolha seu plano</b>
              <span class="tiny muted">Pagos via PIX</span>
            </div>

            <div class="plan-grid">
              <label class="plan">
                <input type="radio" name="plan" value="free" checked />
                <div class="plan__box">
                  <div class="plan__top">
                    <b>Gratuito</b>
                    <span class="pill2">R$ 0</span>
                  </div>
                  <div class="tiny muted">Comece com acesso limitado e explore a plataforma</div>
                </div>
              </label>

              <label class="plan">
                <input type="radio" name="plan" value="premium_1m" />
                <div class="plan__box">
                  <div class="plan__top">
                    <b>Premium</b>
                    <span class="pill2">1 mês • R$ 19,90</span>
                  </div>
                  <div class="tiny muted">Acesso completo a simulados e conteúdos premium</div>
                </div>
              </label>

              <label class="plan">
                <input type="radio" name="plan" value="premium_3m" />
                <div class="plan__box">
                  <div class="plan__top">
                    <b>Premium</b>
                    <span class="pill2">3 meses • R$ 49,90</span>
                  </div>
                  <div class="tiny muted">Mais tempo de acesso com melhor custo-benefício</div>
                </div>
              </label>

              <label class="plan">
                <input type="radio" name="plan" value="premiumplus_1m" />
                <div class="plan__box">
                  <div class="plan__top">
                    <b>Premium Plus</b>
                    <span class="pill2">1 mês • R$ 29,90</span>
                  </div>
                  <div class="tiny muted">Prioridade no suporte e recursos avançados</div>
                </div>
              </label>

              <label class="plan">
                <input type="radio" name="plan" value="premiumplus_2m" />
                <div class="plan__box">
                  <div class="plan__top">
                    <b>Premium Plus</b>
                    <span class="pill2">2 meses • R$ 54,90</span>
                  </div>
                  <div class="tiny muted">Plano estendido com prioridade e mais vantagens</div>
                </div>
              </label>
            </div>
          </div>

          <div class="field" style="margin-top:10px;">
            <label style="display:flex;gap:10px;align-items:flex-start;cursor:pointer;user-select:none;">
              <input id="regTerms" type="checkbox" style="margin-top:4px; width:18px; height:18px;" />
              <span class="tiny muted" style="line-height:1.35;">
                Eu li e concordo com os
                <a href="termos.html" target="_blank" rel="noopener" style="text-decoration:underline;">Termos de Uso</a>
                e a
                <a href="privacidade.html" target="_blank" rel="noopener" style="text-decoration:underline;">Política de Privacidade</a>.
              </span>
            </label>

            <div class="tiny muted" id="termsHint" style="margin-top:6px;"></div>
          </div>

          <button class="btn btn--primary btn--full" id="doRegister" type="button">Criar conta</button>
          <p class="tiny muted" style="margin:10px 0 0;"></p>
        </section>
      </div>
    `;

    document.body.appendChild(dialog);
  }

  function showAuth() {
    const authDialog = $("authDialog");
    if (!authDialog) return;
    authDialog.showModal();
  }

  function hideAuth() {
    const authDialog = $("authDialog");
    if (!authDialog) return;
    migrateToastsToBody();
    authDialog.close();
  }

  function setAuthTab(which) {
    const tabLogin = $("tabLogin");
    const tabRegister = $("tabRegister");
    const loginPane = $("loginPane");
    const registerPane = $("registerPane");

    if (!tabLogin || !tabRegister || !loginPane || !registerPane) return;

    const isLogin = which === "login";

    tabLogin.classList.toggle("is-active", isLogin);
    tabRegister.classList.toggle("is-active", !isLogin);

    loginPane.classList.toggle("is-active", isLogin);
    registerPane.classList.toggle("is-active", !isLogin);

    if (!isLogin) paintTermsHint(termsAccepted());
  }

  function openRegisterWithPlan(plan = "free") {
    showAuth();
    setAuthTab("register");

    const input = document.querySelector(`input[name="plan"][value="${plan}"]`);
    if (input) input.checked = true;

    paintTermsHint(termsAccepted());
  }

  function bindAuthDialogEvents() {
    const authDialog = $("authDialog");
    const closeAuth = $("closeAuth");

    closeAuth?.addEventListener("click", hideAuth);

    if (authDialog) {
      const panel = authDialog.querySelector(".auth__panel");
      if (panel) panel.addEventListener("click", (e) => e.stopPropagation());

      authDialog.addEventListener("click", (e) => {
        if (e.target === authDialog) hideAuth();
      });

      authDialog.addEventListener("cancel", (e) => {
        e.preventDefault();
        hideAuth();
      });
    }

    $("tabLogin")?.addEventListener("click", () => setAuthTab("login"));
    $("tabRegister")?.addEventListener("click", () => setAuthTab("register"));

    $("regTerms")?.addEventListener("change", () => paintTermsHint(termsAccepted()));

    const regCpf = $("regCpf");
    if (regCpf) {
      regCpf.addEventListener("input", () => {
        let v = regCpf.value.replace(/\D/g, "").slice(0, 11);
        v = v
          .replace(/(\d{3})(\d)/, "$1.$2")
          .replace(/(\d{3})(\d)/, "$1.$2")
          .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
        regCpf.value = v;
      });
    }

    const regPass = $("regPass");
    if (regPass) {
      ensurePassHint();
      paintPassHint(regPass.value);
      regPass.addEventListener("input", () => paintPassHint(regPass.value));
    }

    setupPasswordToggles();
  }

  function bindOpenButtons() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest(
        "#openAuth, #openAuthHero, #openAuthMobile, #openAuthMobileTop, #openAuthSimulados, #openAuthCta"
      );
      if (!btn) return;

      const session = getSession();
      if (session) {
        window.location.href = "inicio.html";
        return;
      }

      showAuth();
      setAuthTab("login");
    });

    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-open-auth='true']");
      if (!btn) return;

      const plan = btn.getAttribute("data-plan") || "free";
      openRegisterWithPlan(plan);
    });

    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-require-auth='true']");
      if (!btn) return;

      const plan = btn.getAttribute("data-plan") || "premium_1m";
      const session = getSession();

      if (!session) {
        openRegisterWithPlan(plan);
        showToast("Crie sua conta para assinar o plano.", "error");
        return;
      }

      try {
        const orderId = createOrderForPlan(plan);
        showToast("Pedido criado com sucesso.");
        window.location.href = `pagamento.html?orderId=${encodeURIComponent(orderId)}&plano=${encodeURIComponent(plan)}`;
      } catch (err) {
        console.error(err);
        showToast("Falha ao criar pedido.", "error");
      }
    });
  }

  function bindLogin() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("#doLogin");
      if (!btn) return;

      const email = $("loginEmail")?.value?.trim().toLowerCase() || "";
      const pass = $("loginPass")?.value || "";

      if (!email || !pass) {
        showToast("Preencha email e senha.", "error");
        return;
      }

      const users = getUsers();
      const user = users.find((u) => u.email === email && u.password === pass);

      if (!user) {
        showToast("Email ou senha inválidos.", "error");
        return;
      }

      const session = {
        id: user.id,
        name: user.name,
        email: user.email,
        plan: user.plan?.tier || "free",
      };

      saveSession(session);

      if (typeof window.updateHeaderAuthUI === "function") {
        window.updateHeaderAuthUI();
      }

      showToast("Login realizado com sucesso! ✅");
      hideAuth();
    });
  }

  function bindRegister() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("#doRegister");
      if (!btn) return;

      const name = $("regName")?.value?.trim() || "";
      const email = $("regEmail")?.value?.trim().toLowerCase() || "";
      const cpf = $("regCpf")?.value?.trim() || "";
      const city = $("regCity")?.value?.trim() || "";
      const address = $("regAddress")?.value?.trim() || "";
      const pass = $("regPass")?.value || "";
      const pass2 = $("regPass2")?.value || "";
      const plan = document.querySelector("input[name='plan']:checked")?.value || "free";

      if (!name || !email || !cpf || !city || !address || !pass || !pass2) {
        showToast("Preencha todos os campos obrigatórios.", "error");
        return;
      }

      if (!termsAccepted()) {
        paintTermsHint(false);
        showToast("Você precisa aceitar os Termos para criar a conta.", "error");
        return;
      }

      const cpfDigits = onlyDigits(cpf);
      if (cpfDigits.length !== 11) {
        showToast("CPF inválido. Digite 11 números.", "error");
        return;
      }

      if (!isPasswordStrong(pass)) {
        showToast("Senha fraca: siga os requisitos abaixo.", "error");
        paintPassHint(pass);
        return;
      }

      if (pass !== pass2) {
        showToast("As senhas não coincidem.", "error");
        return;
      }

      const users = getUsers();
      const alreadyExists = users.some((u) => u.email === email);

      if (alreadyExists) {
        showToast("Esse email já está em uso.", "error");
        return;
      }

      const newUser = {
        id: generateId("user"),
        name,
        email,
        cpf: cpfDigits,
        city,
        address,
        password: pass,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        legal: {
          termsAccepted: true,
          termsVersion: TERMS_VERSION,
          termsAcceptedAt: new Date().toISOString(),
          privacyAccepted: true,
          privacyVersion: TERMS_VERSION,
          privacyAcceptedAt: new Date().toISOString(),
        },
        plan: {
          tier: plan === "free" ? "free" : "pending_payment",
          selectedPlan: plan,
          plusUntil: null,
          premiumUntil: null,
          expiresAt: null,
          lastPurchase: plan,
          updatedAt: new Date().toISOString(),
        },
      };

      users.push(newUser);
      saveUsers(users);

      const session = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        plan: newUser.plan.tier,
      };

      saveSession(session);

      if (typeof window.updateHeaderAuthUI === "function") {
        window.updateHeaderAuthUI();
      }

      showToast("Conta criada com sucesso! ✅");

      if (plan === "free") {
        setTimeout(() => hideAuth(), 500);
        return;
      }

      const orderId = createOrderForPlan(plan);
      setTimeout(() => {
        window.location.href = `pagamento.html?orderId=${encodeURIComponent(orderId)}&plano=${encodeURIComponent(plan)}`;
      }, 500);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    injectAuthDialog();
    bindAuthDialogEvents();
    bindOpenButtons();
    bindLogin();
    bindRegister();
    paintTermsHint(true);

    const session = getSession();
    if (!session) clearSession();
  });
})();