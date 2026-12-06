// ============================================================================
// ROUGE — IN-CLUB TABLE ORDERING STOREFRONT (app.js)
// Atomic Cart Reset • Strict Per-User Orders • Production Google-Only OAuth
// In-App Browser Detection • Double-Submit Lock • Real-Time Sync
// ============================================================================

(() => {
  const SUPABASE_URL = "https://qjjscoogjvgzepdkgxmx.supabase.co";
  const SUPABASE_KEY = "sb_publishable_eAq-nYnrTRtgLk_858CLow_t310cQYH";
  const MEMBER_KEY = "rouge_google_member";
  const CART_KEY = "rouge_cart";
  const LEGACY_CART_KEYS = ["rouge_inclub_cart_v4", "rouge_cart_v1"];
  const IS_LOCAL_HOST = ["localhost", "127.0.0.1"].includes(window.location.hostname);

  const supabaseClient =
    window.supabase && typeof window.supabase.createClient === "function"
      ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
          }
        })
      : null;
  window.supabaseClient = supabaseClient;

  let currentUser = null;
  let cart = [];
  let selectedTable = "";
  let lastReceiptOrder = null;
  let pendingCheckoutAfterAuth = false;
  let isSubmittingOrder = false;
  let isHydratingAuth = true;
  let act4Timers = [];

  const $ = (id) => document.getElementById(id);
  const formatPHP = (n) => window.RougeStore.formatPHP(n);
  const formatTableBadge = (t) => window.RougeStore.formatTableBadge(t);
  const formatTableDisplay = (t) => window.RougeStore.formatTableDisplay(t);

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isInAppBrowser() {
    const ua = navigator.userAgent || navigator.vendor || "";
    return /FBAN|FBAV|Instagram|Messenger|Line|TikTok|WebView/i.test(ua);
  }

  function hasOAuthUrlParams() {
    const hash = window.location.hash || "";
    const search = window.location.search || "";
    return (
      /[#&](access_token|refresh_token|provider_token|expires_in|token_type|error|error_description)=/i.test(hash) ||
      /[?&](code|error|error_description)=/i.test(search)
    );
  }

  function extractOAuthError() {
    try {
      const searchParams = new URLSearchParams(window.location.search || "");
      const hashParams = new URLSearchParams((window.location.hash || "").replace(/^#/, ""));
      const desc =
        searchParams.get("error_description") ||
        hashParams.get("error_description") ||
        searchParams.get("error") ||
        hashParams.get("error");
      return desc ? String(desc).replace(/\+/g, " ") : "";
    } catch {
      return "";
    }
  }

  function showToast(message, variant = "") {
    const stack = $("toastStack");
    if (!stack) return;
    const item = document.createElement("div");
    item.className = variant === "new-order" ? "toast-item toast-new-order" : "toast-item";
    item.textContent = message;
    stack.appendChild(item);
    const ttl = variant === "new-order" ? 5200 : 3200;
    setTimeout(() => {
      item.style.opacity = "0";
      item.style.transition = "opacity 0.25s ease";
      setTimeout(() => item.remove(), 260);
    }, ttl);
  }
  window.showRougeToast = showToast;

  function makeAvatarSvg(name) {
    const initials =
      (name || "R")
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0].toUpperCase())
        .join("") || "R";
    return (
      "data:image/svg+xml;utf8," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" rx="40" fill="#181616"/><circle cx="40" cy="40" r="37" fill="#C81D35" fill-opacity="0.2" stroke="#C81D35" stroke-width="2"/><text x="40" y="48" text-anchor="middle" fill="#F4F0E8" font-family="Georgia,serif" font-size="24" font-weight="600">${initials}</text></svg>`
      )
    );
  }

  // ==========================================================================
  // 1. CREATION OF ROUGE HERO HANDOFF + PARALLAX
  // ==========================================================================
  function clearAct4Timers() {
    act4Timers.forEach((t) => clearTimeout(t));
    act4Timers = [];
  }

  window.resetCreationHeroForPeephole = function resetCreationHeroForPeephole() {
    clearAct4Timers();
    const hero = $("threshold");
    const header = $("siteHeader");
    if (hero) {
      hero.classList.remove("stage-act-2", "stage-act-3", "stage-act-4", "stage-ready", "toast-active");
      hero.classList.add("stage-act-1");
    }
    if (header) header.classList.add("intro-hidden");
  };

  window.startCreationAct4Sequence = function startCreationAct4Sequence({
    handsAt = 0,
    logoAt = 700,
    uiAt = 1300,
    readyAt = 1900
  } = {}) {
    clearAct4Timers();
    const hero = $("threshold");
    const header = $("siteHeader");
    if (!hero) return;

    act4Timers.push(setTimeout(() => hero.classList.add("stage-act-2"), handsAt));
    act4Timers.push(
      setTimeout(() => {
        hero.classList.add("stage-act-3");
        ["glintGlassLeft", "glintWatchRight"].forEach((id) => {
          const el = $(id);
          if (el) {
            el.classList.remove("spark");
            void el.offsetWidth;
            el.classList.add("spark");
          }
        });
      }, logoAt)
    );
    act4Timers.push(
      setTimeout(() => {
        hero.classList.add("stage-act-4");
        if (header) header.classList.remove("intro-hidden");
      }, uiAt)
    );
    act4Timers.push(
      setTimeout(() => {
        hero.classList.add("stage-ready");
        document.body.classList.remove("cutscene-locked");
      }, readyAt)
    );
  };

  window.finishCreationHeroImmediately = function finishCreationHeroImmediately() {
    clearAct4Timers();
    const hero = $("threshold");
    const header = $("siteHeader");
    if (hero) {
      hero.classList.add("stage-act-1", "stage-act-2", "stage-act-3", "stage-act-4", "stage-ready");
    }
    if (header) header.classList.remove("intro-hidden");
    document.body.classList.remove("cutscene-locked");
  };

  window.handleHandFallback = function handleHandFallback(img) {
    if (img) img.style.display = "none";
  };

  window.replayCutscene = function replayCutscene() {
    if (typeof window.replayPeepholeIntro === "function") {
      window.replayPeepholeIntro(false);
    }
  };

  function initHeroInteractivity() {
    const hero = $("threshold");
    const leftPhysics = $("rougeHandLeftPhysics");
    const rightPhysics = $("rougeHandRightPhysics");
    const orderCta = $("orderDrinksCta");
    const header = $("siteHeader");

    if (orderCta && hero) {
      orderCta.addEventListener("mouseenter", () => hero.classList.add("toast-active"));
      orderCta.addEventListener("mouseleave", () => hero.classList.remove("toast-active"));
    }

    if (hero && leftPhysics && rightPhysics && window.matchMedia("(pointer: fine)").matches) {
      let mx = 0,
        my = 0,
        tx = 0,
        ty = 0;
      hero.addEventListener("mousemove", (e) => {
        const rect = hero.getBoundingClientRect();
        mx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        my = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      });
      hero.addEventListener("mouseleave", () => {
        mx = 0;
        my = 0;
      });

      function tickParallax() {
        tx += (mx - tx) * 0.08;
        ty += (my - ty) * 0.08;
        leftPhysics.style.transform = `translate3d(${(tx * 14).toFixed(1)}px, ${(ty * 10).toFixed(1)}px, 0)`;
        rightPhysics.style.transform = `translate3d(${(-tx * 14).toFixed(1)}px, ${(-ty * 10).toFixed(1)}px, 0)`;
        requestAnimationFrame(tickParallax);
      }
      requestAnimationFrame(tickParallax);
    }

    window.addEventListener(
      "scroll",
      () => {
        if (header) header.classList.toggle("scrolled", window.scrollY > 40);
      },
      { passive: true }
    );
  }

  // ==========================================================================
  // 2. ATOMIC CART STORAGE & RESET HELPERS
  // ==========================================================================
  function clearCartStorage() {
    cart = [];
    selectedTable = "";
    try {
      localStorage.removeItem(CART_KEY);
      LEGACY_CART_KEYS.forEach((k) => localStorage.removeItem(k));
    } catch {}
  }

  function loadCart() {
    try {
      LEGACY_CART_KEYS.forEach((k) => localStorage.removeItem(k));
      const raw = localStorage.getItem(CART_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) cart = parsed;
      }
    } catch {
      cart = [];
    }
  }

  function saveCart() {
    try {
      if (cart.length === 0) {
        localStorage.removeItem(CART_KEY);
      } else {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
      }
      LEGACY_CART_KEYS.forEach((k) => localStorage.removeItem(k));
    } catch {}
    renderCatalog();
    renderCart();
  }

  // ==========================================================================
  // 3. GOOGLE-ONLY AUTH + ADMIN AUTO-UNLOCK + PER-USER MY ORDERS MODAL
  // ==========================================================================
  function performFullSignOutCleanup() {
    currentUser = null;
    lastReceiptOrder = null;
    pendingCheckoutAfterAuth = false;
    isSubmittingOrder = false;

    clearCartStorage();
    try {
      localStorage.removeItem(MEMBER_KEY);
    } catch {}

    window.RougeStore.clearUserOrders();

    if (typeof window.closeAdminDashboard === "function") {
      window.closeAdminDashboard(true);
    }
    toggleCart(false);

    renderAuthUI();
    renderCatalog();
    renderCart();
    renderMyOrders();

    if (typeof window.handleAdminAuthChanged === "function") {
      window.handleAdminAuthChanged(null);
    }
  }

  function saveLocalUser(user) {
    const prevId = currentUser?.id || null;
    const nextId = user?.id || null;

    // Account switch: clear previous user's cart & receipt cleanly
    if (prevId && nextId && prevId !== nextId) {
      lastReceiptOrder = null;
      clearCartStorage();
    }

    currentUser = user;
    if (IS_LOCAL_HOST) {
      try {
        if (user) localStorage.setItem(MEMBER_KEY, JSON.stringify(user));
        else localStorage.removeItem(MEMBER_KEY);
      } catch {}
    } else if (!user) {
      try {
        localStorage.removeItem(MEMBER_KEY);
      } catch {}
    }

    renderAuthUI();
    renderCatalog();
    renderCart();
    renderMyOrders();
    if (typeof window.handleAdminAuthChanged === "function") {
      window.handleAdminAuthChanged(currentUser);
    }
  }

  function loadLocalUser() {
    // On production, auth comes strictly from real Supabase sessions (never stale localStorage)
    if (!IS_LOCAL_HOST) {
      try {
        localStorage.removeItem(MEMBER_KEY);
      } catch {}
      return;
    }
    try {
      const raw = localStorage.getItem(MEMBER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.email && parsed.id) currentUser = parsed;
      }
    } catch {}
  }

  async function applySupabaseUser(supaUser) {
    if (!supaUser) return;
    const email = supaUser.email || "";
    const name =
      supaUser.user_metadata?.full_name ||
      supaUser.user_metadata?.name ||
      email.split("@")[0] ||
      "ROUGE Member";
    const initialRole =
      supaUser.app_metadata?.role === "admin" || window.RougeStore.isAdminEmail(email)
        ? "admin"
        : "customer";

    const userObj = {
      id: supaUser.id,
      email,
      name,
      avatar: supaUser.user_metadata?.avatar_url || makeAvatarSvg(name),
      role: initialRole
    };

    // Double safeguard: ensure profile row exists in public.profiles & read authoritative role
    const dbRole = await window.RougeStore.ensureProfile(userObj);
    if (dbRole === "admin" || window.RougeStore.isAdminEmail(email)) {
      userObj.role = "admin";
    } else {
      userObj.role = "customer";
    }

    saveLocalUser(userObj);
    window.RougeStore.startRealtimeSync(userObj);
    await window.RougeStore.syncOrdersFromSupabase(userObj);
    renderAuthUI();
    renderMyOrders();
  }

  async function hydrateSupabaseSession() {
    const hadOAuthParams = hasOAuthUrlParams();
    const oauthErr = extractOAuthError();

    if (oauthErr) {
      const errEl = $("vrAuthError");
      if (errEl) {
        errEl.textContent = `Google Sign-In error: ${oauthErr}`;
        errEl.classList.add("is-visible");
      }
      openAuthModal("orders");
    }

    if (!supabaseClient) {
      isHydratingAuth = false;
      if (typeof window.checkAdminHashRouteAfterAuth === "function") {
        window.checkAdminHashRouteAfterAuth();
      }
      return;
    }

    try {
      // CRITICAL: await getSession() BEFORE cleaning any OAuth URL hash/query params!
      const { data, error } = await supabaseClient.auth.getSession();
      if (error) {
        console.warn("[ROUGE getSession]", error.message);
        // Clear stale/revoked local refresh token cleanly so it never loops 400s
        if (/refresh_token|invalid|expired/i.test(error.message || "")) {
          try {
            await supabaseClient.auth.signOut({ scope: "local" });
          } catch {}
        }
      }

      if (data?.session?.user) {
        await applySupabaseUser(data.session.user);
      } else if (!IS_LOCAL_HOST) {
        window.RougeStore.clearUserOrders();
      }

      // Clean ugly #access_token=... or ?code=... ONLY AFTER Supabase finished parsing it
      if (hadOAuthParams) {
        try {
          history.replaceState(null, "", window.location.pathname);
        } catch {}
      }

      supabaseClient.auth.onAuthStateChange((event, session) => {
        if (event === "SIGNED_OUT" || (!session && !IS_LOCAL_HOST)) {
          performFullSignOutCleanup();
          return;
        }
        if (session?.user) {
          // Defer async DB calls slightly out of the auth callback lock
          setTimeout(() => {
            applySupabaseUser(session.user).then(() => {
              if (event === "SIGNED_IN") {
                closeAuthModal();
                if (pendingCheckoutAfterAuth) {
                  pendingCheckoutAfterAuth = false;
                  toggleCart(true);
                }
              }
            });
          }, 0);
        }
      });
    } catch (err) {
      console.warn("[ROUGE hydrateSupabaseSession]", err);
    } finally {
      isHydratingAuth = false;
      if (typeof window.checkAdminHashRouteAfterAuth === "function") {
        window.checkAdminHashRouteAfterAuth();
      }
    }
  }

  function renderAuthUI() {
    const authBtn = $("rgAuthTrigger");
    const adminBtn = $("vrHeaderAdminBtn");
    const adminModalLink = $("vrAdminPortalLink");
    const signedOutView = $("rgSignedOutView");
    const signedInView = $("rgSignedInView");
    const isAdmin = window.RougeStore.isAdminUser(currentUser);

    if (adminBtn) adminBtn.classList.toggle("hidden", !isAdmin);
    if (adminModalLink) adminModalLink.classList.toggle("hidden", !isAdmin);

    const activeOrders = window.RougeStore.getActiveOrdersForUser(currentUser);
    const activeCount = activeOrders.length;

    if (currentUser) {
      const firstName = (currentUser.name || currentUser.email.split("@")[0]).split(/\s+/)[0];
      if (authBtn) {
        authBtn.classList.remove("vr-btn-ghost");
        authBtn.classList.add("vr-btn-member");
        authBtn.innerHTML =
          `<span class="vr-status-dot"></span>` +
          `<span>${escapeHtml(firstName)}</span>` +
          `<span id="headerActiveOrdersBadge" class="header-active-badge${activeCount > 0 ? "" : " hidden"}" aria-label="${activeCount} active orders">${activeCount}</span>`;
      }
      if (signedOutView) signedOutView.classList.add("hidden");
      if (signedInView) signedInView.classList.remove("hidden");
      if ($("vrAccountAvatar")) $("vrAccountAvatar").src = currentUser.avatar || makeAvatarSvg(currentUser.name);
      if ($("vrAccountName")) $("vrAccountName").textContent = currentUser.name || firstName;
      if ($("vrAccountEmail")) $("vrAccountEmail").textContent = currentUser.email;
      if ($("vrAccountRoleLabel")) {
        $("vrAccountRoleLabel").textContent = isAdmin ? "ADMIN // FULL ACCESS" : "21+ CUSTOMER";
      }
    } else {
      if (authBtn) {
        authBtn.classList.remove("vr-btn-member");
        authBtn.classList.add("vr-btn-ghost");
        authBtn.textContent = "SIGN IN";
      }
      if (signedOutView) signedOutView.classList.remove("hidden");
      if (signedInView) signedInView.classList.add("hidden");
    }
  }

  function openAuthModal(defaultTab = "orders") {
    const modal = $("rgAuthBackdrop");
    if (!modal) return;

    const inAppBanner = $("vrInAppBanner");
    if (inAppBanner) {
      inAppBanner.classList.toggle("hidden", !isInAppBrowser());
    }

    renderAuthUI();
    if (currentUser) {
      switchAccountTab(defaultTab);
      renderMyOrders();
    }
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeAuthModal() {
    const modal = $("rgAuthBackdrop");
    if (!modal) return;
    if ($("vrAuthError")) {
      $("vrAuthError").textContent = "";
      $("vrAuthError").classList.remove("is-visible");
    }
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function switchAccountTab(tabName) {
    document.querySelectorAll(".acct-tab-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.acctTab === tabName);
    });
    if ($("acctTabOrders")) $("acctTabOrders").classList.toggle("hidden", tabName !== "orders");
    if ($("acctTabProfile")) $("acctTabProfile").classList.toggle("hidden", tabName !== "profile");
  }

  function statusClass(status) {
    const s = String(status || "Pending").toLowerCase();
    if (s.includes("served")) return "status-delivered";
    if (s === "preparing") return "status-preparing";
    return "status-pending";
  }

  function renderOrderCard(o) {
    const itemsText = (o.items || []).map((it) => `${it.quantity}× ${it.name}`).join(", ");
    const tableTag = formatTableBadge(o.table_number);
    const isPaid = !window.RougeStore.isOrderActive(o);
    return `
      <div class="my-order-card ${isPaid ? "is-history" : ""}">
        <div class="my-order-top">
          <div style="display:flex;align-items:center;gap:8px;">
            <strong class="mono-xs accent-amber">${escapeHtml(o.order_code || o.id)}</strong>
            <span class="inline-table-chip">${escapeHtml(tableTag)}</span>
          </div>
          <span class="status-pill ${statusClass(o.status)}">${escapeHtml(o.status)}</span>
        </div>
        <div style="font-size:0.84rem;color:#E2DCD2;margin-bottom:6px;">${escapeHtml(itemsText)}</div>
        <div class="my-order-top" style="margin:0;">
          <span class="mono-xs muted">${isPaid ? "CASH PAID AT TABLE" : "CASH DUE ON SERVE"}</span>
          <strong class="mono-xs accent-absinthe">${formatPHP(o.total_php)}</strong>
        </div>
      </div>
    `;
  }

  function renderMyOrders() {
    const listEl = $("myOrdersList");
    const countEl = $("myOrdersCount");
    const headerBadge = $("headerActiveOrdersBadge");

    const activeOrders = window.RougeStore.getActiveOrdersForUser(currentUser);
    const historyOrders = window.RougeStore.getOrderHistoryForUser(currentUser);
    const activeCount = activeOrders.length;

    // Active-order indicators ONLY count Pending/Preparing and hide completely when 0
    if (countEl) {
      countEl.textContent = String(activeCount);
      countEl.classList.toggle("hidden", activeCount === 0);
    }
    if (headerBadge) {
      headerBadge.textContent = String(activeCount);
      headerBadge.classList.toggle("hidden", activeCount === 0);
    }

    if (!listEl) return;

    if (!currentUser || (activeOrders.length === 0 && historyOrders.length === 0)) {
      listEl.innerHTML = `<div class="cart-empty-state" style="padding:24px 8px;">No table orders yet. Pick cold beers from the menu and select your table.</div>`;
      return;
    }

    const blocks = [];
    if (activeOrders.length > 0) {
      blocks.push(
        `<div class="orders-section-label mono-xs accent-amber">ACTIVE ORDERS (${activeOrders.length})</div>` +
          activeOrders.map(renderOrderCard).join("")
      );
    }
    if (historyOrders.length > 0) {
      blocks.push(
        `<div class="orders-section-label mono-xs muted" style="margin-top:${activeOrders.length ? "14px" : "0"};">ORDER HISTORY (${historyOrders.length})</div>` +
          historyOrders.map(renderOrderCard).join("")
      );
    }

    listEl.innerHTML = blocks.join("");
  }

  async function handleGoogleSignIn() {
    const ageCheck = $("vrAgeCheckbox");
    const ageLabel = $("vrAgeGateLabel");
    const errEl = $("vrAuthError");
    const googleBtn = $("vrGoogleBtn");
    const googleBtnLabel = $("vrGoogleBtnLabel");

    if (ageCheck && !ageCheck.checked) {
      if (ageLabel) ageLabel.classList.add("is-invalid");
      if (errEl) {
        errEl.textContent = "Please confirm you are 21+ legal drinking age before continuing with Google.";
        errEl.classList.add("is-visible");
      }
      return;
    }
    if (ageLabel) ageLabel.classList.remove("is-invalid");
    if (errEl) {
      errEl.textContent = "";
      errEl.classList.remove("is-visible");
    }

    // ALWAYS call real Supabase Google OAuth (both production AND localhost) so real cross-user orders sync!
    if (!supabaseClient) {
      if (errEl) {
        errEl.textContent = "Authentication service failed to load. Please refresh and try again.";
        errEl.classList.add("is-visible");
      }
      return;
    }

    if (googleBtn) googleBtn.disabled = true;
    if (googleBtnLabel) googleBtnLabel.textContent = "Redirecting to Google...";

    try {
      const { error } = await supabaseClient.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin + "/"
        }
      });
      if (error) {
        if (errEl) {
          errEl.textContent = `Google Sign-In error: ${error.message}`;
          errEl.classList.add("is-visible");
        }
        if (googleBtn) googleBtn.disabled = false;
        if (googleBtnLabel) googleBtnLabel.textContent = "Continue with Google";
      }
    } catch (err) {
      if (errEl) {
        errEl.textContent = `Google Sign-In failed: ${err?.message || "Unexpected error"}`;
        errEl.classList.add("is-visible");
      }
      if (googleBtn) googleBtn.disabled = false;
      if (googleBtnLabel) googleBtnLabel.textContent = "Continue with Google";
    }
  }

  function signInDemoAccount(mode) {
    if (!IS_LOCAL_HOST) return;
    const isAdmin = mode === "admin";
    const user = isAdmin
      ? {
          id: "dev-admin-fred",
          name: "Fred Thomas Mandaya",
          email: "fredthomasmandaya123@gmail.com",
          avatar: makeAvatarSvg("Fred Mandaya"),
          role: "admin"
        }
      : {
          id: "dev-guest-elena",
          name: "Elena Vance",
          email: "guest.visitor@gmail.com",
          avatar: makeAvatarSvg("Elena Vance"),
          role: "customer"
        };

    saveLocalUser(user);
    closeAuthModal();
    showToast(isAdmin ? "Signed in as Admin — ADMIN unlocked" : `Welcome, ${user.name}`);

    if (pendingCheckoutAfterAuth) {
      pendingCheckoutAfterAuth = false;
      toggleCart(true);
    }
  }

  window.getRougeCurrentUser = () => currentUser;
  window.isRougeAuthHydrating = () => isHydratingAuth;

  window.rougeSignOutAll = async function rougeSignOutAll() {
    if (supabaseClient) {
      try {
        await supabaseClient.auth.signOut();
      } catch {}
    }
    performFullSignOutCleanup();
    closeAuthModal();
    showToast("Signed out of ROUGE");
  };

  function copySiteLink() {
    const url = window.location.origin + "/";
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard
        .writeText(url)
        .then(() => showToast("Link copied — open in Chrome or Safari"))
        .catch(() => fallbackCopy(url));
    } else {
      fallbackCopy(url);
    }
  }

  function fallbackCopy(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast("Link copied — open in Chrome or Safari");
    } catch {
      showToast(`Copy link: ${text}`);
    }
  }

  function initAuthControls() {
    if (IS_LOCAL_HOST && $("vrDevAuthStrip")) {
      $("vrDevAuthStrip").classList.remove("hidden");
    }

    const trigger = $("rgAuthTrigger");
    const closeBtn = $("rgAuthClose");
    const backdrop = $("rgAuthBackdrop");

    if (trigger) {
      trigger.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        openAuthModal("orders");
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeAuthModal();
      });
    }
    if ($("vrGoogleBtn")) $("vrGoogleBtn").addEventListener("click", handleGoogleSignIn);
    if ($("vrCopyLinkBtn")) $("vrCopyLinkBtn").addEventListener("click", copySiteLink);
    if ($("vrSignOutBtn")) $("vrSignOutBtn").addEventListener("click", () => window.rougeSignOutAll());
    if ($("vrDevAdminBtn")) $("vrDevAdminBtn").addEventListener("click", () => signInDemoAccount("admin"));
    if ($("vrDevGuestBtn")) $("vrDevGuestBtn").addEventListener("click", () => signInDemoAccount("guest"));

    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeAuthModal();
      });
    }

    document.querySelectorAll(".acct-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchAccountTab(btn.dataset.acctTab));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAuthModal();
        toggleCart(false);
      }
    });
  }

  // ==========================================================================
  // 4. CLEAN COLD BEER CATALOG GRID (LIVE CART BADGE + INSTANT RESET)
  // ==========================================================================
  function renderCatalog() {
    const grid = $("catalogGrid");
    if (!grid) return;
    const { products } = window.RougeStore.getState();

    if (!products.length) {
      const loading = typeof window.RougeStore.isProductsLoaded === "function" && !window.RougeStore.isProductsLoaded();
      grid.innerHTML = `<div class="cart-empty-state" style="grid-column:1/-1;">${
        loading ? "Loading ice-cold beers from bar inventory..." : "No beers available right now."
      }</div>`;
      return;
    }

    const cartQtyMap = new Map(cart.map((ci) => [ci.product_id, ci.quantity]));

    grid.innerHTML = products
      .map((p) => {
        const soldOut = !p.is_available || Number(p.stock) <= 0;
        const lowStock = !soldOut && Number(p.stock) < 5;
        const inCartQty = cartQtyMap.get(p.id) || 0;
        const atMaxStock = !soldOut && inCartQty >= Number(p.stock);
        const stockLabel = soldOut
          ? "SOLD OUT"
          : lowStock
            ? `LOW • ${p.stock} LEFT`
            : `${p.stock} IN STOCK`;
        const stockCls = soldOut ? "is-out" : lowStock ? "is-low" : "";
        const btnLabel = soldOut
          ? "SOLD OUT"
          : inCartQty > 0
            ? atMaxStock
              ? `IN CART (${inCartQty})`
              : `IN CART (${inCartQty}) +`
            : "+ ADD";

        return `
          <article class="drink-card ${soldOut ? "is-sold-out" : ""}">
            <div class="drink-card-media">
              <img src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.src='./Image_Websites_Assets/chilled-ice-bucket.jpg'" />
              <span class="drink-cat-badge">${escapeHtml(p.specs || "COLD BEER")}</span>
              <span class="drink-stock-badge ${stockCls}">${stockLabel}</span>
            </div>
            <div class="drink-card-body">
              <h3 class="drink-card-name">${escapeHtml(p.name)}</h3>
              <div class="drink-card-foot">
                <span class="drink-card-price">${formatPHP(p.price_php)}</span>
                <button
                  type="button"
                  class="drink-add-btn ${inCartQty > 0 ? "has-in-cart" : ""}"
                  ${soldOut || atMaxStock ? "disabled" : ""}
                  onclick="addToCart('${escapeHtml(p.id)}')"
                >
                  ${btnLabel}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // ==========================================================================
  // 5. ONE-CLICK IN-CLUB CART DRAWER + INSTANT TABLE TICKET + DISMISS
  // ==========================================================================
  window.addToCart = function addToCart(productId) {
    const { products } = window.RougeStore.getState();
    const prod = products.find((p) => p.id === productId);
    if (!prod || !prod.is_available || prod.stock <= 0) {
      showToast("This beer is currently sold out.");
      return;
    }
    lastReceiptOrder = null;
    const existing = cart.find((c) => c.product_id === productId);
    if (existing) {
      if (existing.quantity >= prod.stock) {
        showToast(`Only ${prod.stock} left in stock.`);
        return;
      }
      existing.quantity += 1;
    } else {
      cart.push({ product_id: prod.id, name: prod.name, price_php: prod.price_php, quantity: 1 });
    }
    saveCart();
    showToast(`Added ${prod.name} (${formatPHP(prod.price_php)})`);
  };

  window.stepCartQty = function stepCartQty(productId, delta) {
    const idx = cart.findIndex((c) => c.product_id === productId);
    if (idx < 0) return;
    const { products } = window.RougeStore.getState();
    const prod = products.find((p) => p.id === productId);
    const nextQty = cart[idx].quantity + delta;
    if (nextQty <= 0) {
      cart.splice(idx, 1);
    } else if (prod && nextQty > prod.stock) {
      showToast(`Maximum stock available is ${prod.stock}.`);
      return;
    } else {
      cart[idx].quantity = nextQty;
    }
    saveCart();
  };

  window.removeFromCart = function removeFromCart(productId) {
    cart = cart.filter((c) => c.product_id !== productId);
    saveCart();
  };

  window.toggleCart = function toggleCart(open) {
    const overlay = $("cartOverlay");
    if (!overlay) return;
    const isOpen = Boolean(open);
    if (!isOpen && lastReceiptOrder && cart.length === 0) {
      // Closing the drawer after viewing receipt clears the receipt view cleanly
      lastReceiptOrder = null;
    }
    overlay.classList.toggle("is-open", isOpen);
    overlay.setAttribute("aria-hidden", String(!isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
    if (isOpen) renderCart();
  };

  window.resetCartAfterReceipt = function resetCartAfterReceipt() {
    lastReceiptOrder = null;
    clearCartStorage();
    renderCatalog();
    renderCart();
    toggleCart(false);
  };

  function renderTablePicker() {
    const grid = $("tablePickerGrid");
    const readout = $("selectedTableReadout");
    if (!grid) return;

    const options = window.RougeStore.TABLE_OPTIONS || [];
    grid.innerHTML = options
      .map((tbl) => {
        const active = selectedTable === tbl;
        const isBar = tbl.toLowerCase().includes("bar");
        const label = isBar ? "BAR COUNTER" : tbl.replace(/^Table\s+/i, "T");
        return `
          <button
            type="button"
            class="table-pick-pill ${isBar ? "is-wide" : ""} ${active ? "is-selected" : ""}"
            role="radio"
            aria-checked="${String(active)}"
            data-table="${escapeHtml(tbl)}"
            onclick="selectClubTable('${escapeHtml(tbl)}')"
          >
            ${escapeHtml(label)}
          </button>
        `;
      })
      .join("");

    if (readout) {
      readout.textContent = selectedTable ? formatTableBadge(selectedTable) : "REQUIRED";
      readout.style.color = selectedTable ? "#C7FF4E" : "";
    }
  }

  window.selectClubTable = function selectClubTable(tableName) {
    selectedTable = tableName;
    if ($("cartCheckoutError")) {
      $("cartCheckoutError").textContent = "";
      $("cartCheckoutError").classList.add("hidden");
    }
    renderTablePicker();
  };

  function renderReceipt() {
    if (!lastReceiptOrder) return;
    const live =
      window.RougeStore.getState().orders.find((o) => o.id === lastReceiptOrder.id) || lastReceiptOrder;
    lastReceiptOrder = live;

    const tableBadge = formatTableBadge(live.table_number);
    const tableNice = formatTableDisplay(live.table_number);

    if ($("cartDrawerTitle")) $("cartDrawerTitle").textContent = "Table Order Ticket";
    if ($("receiptOrderCode")) $("receiptOrderCode").textContent = live.order_code || live.id;
    if ($("receiptTableBadge")) $("receiptTableBadge").textContent = tableBadge;
    if ($("receiptTotalValue")) $("receiptTotalValue").textContent = formatPHP(live.total_php);
    if ($("receiptHelperNote")) {
      $("receiptHelperNote").textContent = `Our staff is heading to ${tableNice}. Please prepare exact cash if possible.`;
    }

    const pill = $("receiptStatusPill");
    if (pill) {
      pill.textContent = live.status;
      pill.className = `status-pill ${statusClass(live.status)}`;
    }

    const itemsEl = $("receiptItemsList");
    if (itemsEl) {
      itemsEl.innerHTML = (live.items || [])
        .map(
          (it) => `
          <div class="receipt-item-row">
            <span>${it.quantity}&times; ${escapeHtml(it.name)}</span>
            <strong class="mono-xs">${formatPHP(it.price_php * it.quantity)}</strong>
          </div>
        `
        )
        .join("");
    }
  }

  function renderCart() {
    const { products } = window.RougeStore.getState();
    // Clamp cart quantities strictly to live available stock
    cart = cart
      .map((ci) => {
        const live = products.find((p) => p.id === ci.product_id);
        if (!live || !live.is_available || live.stock <= 0) return null;
        return {
          ...ci,
          name: live.name,
          price_php: live.price_php,
          quantity: Math.min(ci.quantity, live.stock)
        };
      })
      .filter(Boolean);

    const totalCount = cart.reduce((sum, ci) => sum + ci.quantity, 0);
    const totalPhp = cart.reduce((sum, ci) => sum + ci.price_php * ci.quantity, 0);

    if ($("headerCartCount")) $("headerCartCount").textContent = String(totalCount);
    if ($("headerCartDot")) $("headerCartDot").classList.toggle("hidden", totalCount === 0);
    if ($("openTabBtn")) $("openTabBtn").classList.toggle("has-items", totalCount > 0);
    if ($("cartTotalValue")) $("cartTotalValue").textContent = formatPHP(totalPhp);

    const placeBtn = $("placeOrderBtn");
    if (placeBtn) {
      placeBtn.disabled = isSubmittingOrder;
      placeBtn.textContent = isSubmittingOrder ? "SENDING..." : "SEND ORDER TO BAR";
    }

    const activeView = $("cartActiveView");
    const receiptView = $("cartReceiptView");

    if (lastReceiptOrder && cart.length === 0) {
      if (activeView) activeView.classList.add("hidden");
      if (receiptView) receiptView.classList.remove("hidden");
      renderReceipt();
      return;
    }

    if ($("cartDrawerTitle")) $("cartDrawerTitle").textContent = "Your Cart";
    if (activeView) activeView.classList.remove("hidden");
    if (receiptView) receiptView.classList.add("hidden");
    renderTablePicker();

    const list = $("cartItemsList");
    if (!list) return;

    if (!cart.length) {
      list.innerHTML = `<div class="cart-empty-state">Your cart is empty.<br />Pick cold beers from the menu and select your table.</div>`;
      return;
    }

    list.innerHTML = cart
      .map(
        (ci) => `
        <div class="cart-item-row">
          <div class="cart-item-info">
            <span class="cart-item-name">${escapeHtml(ci.name)}</span>
            <span class="cart-item-unit">${formatPHP(ci.price_php)} each &bull; ${formatPHP(ci.price_php * ci.quantity)}</span>
          </div>
          <div class="cart-qty-ctrl">
            <button type="button" class="qty-step-btn" onclick="stepCartQty('${escapeHtml(ci.product_id)}', -1)" aria-label="Decrease">&minus;</button>
            <span class="qty-count">${ci.quantity}</span>
            <button type="button" class="qty-step-btn" onclick="stepCartQty('${escapeHtml(ci.product_id)}', 1)" aria-label="Increase">+</button>
            <button type="button" class="cart-remove-btn" onclick="removeFromCart('${escapeHtml(ci.product_id)}')" aria-label="Remove item">&#10005;</button>
          </div>
        </div>
      `
      )
      .join("");
  }

  window.placeTableOrder = async function placeTableOrder() {
    if (isSubmittingOrder) return;

    const errEl = $("cartCheckoutError");
    const setErr = (msg) => {
      if (!errEl) return;
      errEl.textContent = msg;
      errEl.classList.toggle("hidden", !msg);
    };
    setErr("");

    if (!cart.length) {
      setErr("Add at least one beer before sending your order to the bar.");
      return;
    }

    if (!selectedTable) {
      setErr("Please select where you are seated (Table 1–12 or Bar Counter).");
      return;
    }

    if (!currentUser) {
      pendingCheckoutAfterAuth = true;
      toggleCart(false);
      openAuthModal("orders");
      showToast("Please sign in with Google to send your table order.");
      return;
    }

    isSubmittingOrder = true;
    renderCart();

    try {
      const order = await window.RougeStore.placeOrder({
        user: currentUser,
        customerName: currentUser.name,
        tableNumber: selectedTable,
        cartItems: [...cart]
      });

      // Atomic Cart & Counter Reset immediately on success
      clearCartStorage();
      lastReceiptOrder = order;
      isSubmittingOrder = false;

      renderCatalog();
      renderCart();
      renderAuthUI();
      renderMyOrders();

      showToast(
        `Order ${order.order_code} sent for ${formatTableBadge(order.table_number)} (${formatPHP(order.total_php)} Cash)`
      );
    } catch (err) {
      isSubmittingOrder = false;
      renderCart();
      setErr(err?.message || "Could not send order. Please check stock and try again.");
    }
  };

  // ==========================================================================
  // 6. BOOTSTRAP
  // ==========================================================================
  document.addEventListener("DOMContentLoaded", () => {
    loadLocalUser();
    loadCart();
    initHeroInteractivity();
    initAuthControls();

    renderAuthUI();
    renderCatalog();
    renderCart();
    renderMyOrders();

    window.RougeStore.subscribe(() => {
      renderCatalog();
      renderCart();
      renderAuthUI();
      renderMyOrders();
    });

    hydrateSupabaseSession();
  });
})();
