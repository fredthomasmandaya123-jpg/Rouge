// ============================================================================
// ROUGE — ON-THE-SPOT WALK-IN BEER ORDERING STOREFRONT (app.js)
// Zero delivery/address inputs • Instant #RG-XXX Bar Receipt • Google-Only Auth
// ============================================================================

(() => {
  const SUPABASE_URL = "https://qjjscoogjvgzepdkgxmx.supabase.co";
  const SUPABASE_KEY = "sb_publishable_eAq-nYnrTRtgLk_858CLow_t310cQYH";
  const MEMBER_KEY = "rouge_google_member";
  const CART_KEY = "rouge_inclub_cart_v4";

  const supabaseClient =
    window.supabase && typeof window.supabase.createClient === "function"
      ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
      : null;
  window.supabaseClient = supabaseClient;

  let currentUser = null;
  let cart = [];
  let selectedTable = "";
  let lastReceiptOrder = null;
  let pendingCheckoutAfterAuth = false;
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

  function showToast(message) {
    const stack = $("toastStack");
    if (!stack) return;
    const item = document.createElement("div");
    item.className = "toast-item";
    item.textContent = message;
    stack.appendChild(item);
    setTimeout(() => {
      item.style.opacity = "0";
      item.style.transition = "opacity 0.25s ease";
      setTimeout(() => item.remove(), 260);
    }, 3200);
  }
  window.showRougeToast = showToast;

  function makeAvatarSvg(name) {
    const initials = (name || "R")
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

  window.startCreationAct4Sequence = function startCreationAct4Sequence({ handsAt = 0, logoAt = 700, uiAt = 1300, readyAt = 1900 } = {}) {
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
      let mx = 0, my = 0, tx = 0, ty = 0;
      hero.addEventListener("mousemove", (e) => {
        const rect = hero.getBoundingClientRect();
        mx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        my = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      });
      hero.addEventListener("mouseleave", () => { mx = 0; my = 0; });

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
  // 2. GOOGLE-ONLY AUTH + ADMIN AUTO-UNLOCK + MY ORDERS MODAL
  // ==========================================================================
  function saveLocalUser(user) {
    currentUser = user;
    try {
      if (user) localStorage.setItem(MEMBER_KEY, JSON.stringify(user));
      else localStorage.removeItem(MEMBER_KEY);
    } catch {}
    renderAuthUI();
    renderMyOrders();
    if (typeof window.handleAdminAuthChanged === "function") {
      window.handleAdminAuthChanged(currentUser);
    }
  }

  function loadLocalUser() {
    try {
      const raw = localStorage.getItem(MEMBER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.email) currentUser = parsed;
      }
    } catch {}
  }

  async function hydrateSupabaseSession() {
    if (!supabaseClient) return;
    try {
      const { data } = await supabaseClient.auth.getSession();
      const supaUser = data?.session?.user;
      if (supaUser) {
        const email = supaUser.email || "";
        const name =
          supaUser.user_metadata?.full_name ||
          supaUser.user_metadata?.name ||
          email.split("@")[0] ||
          "ROUGE Member";
        const role =
          supaUser.app_metadata?.role === "admin" || window.RougeStore.isAdminUser({ email })
            ? "admin"
            : "customer";
        saveLocalUser({
          id: supaUser.id,
          email,
          name,
          avatar: supaUser.user_metadata?.avatar_url || makeAvatarSvg(name),
          role
        });
      }

      supabaseClient.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          const u = session.user;
          const email = u.email || "";
          const name = u.user_metadata?.full_name || u.user_metadata?.name || email.split("@")[0] || "ROUGE Member";
          const role = u.app_metadata?.role === "admin" || window.RougeStore.isAdminUser({ email }) ? "admin" : "customer";
          saveLocalUser({
            id: u.id,
            email,
            name,
            avatar: u.user_metadata?.avatar_url || makeAvatarSvg(name),
            role
          });
        }
      });
    } catch {}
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

    if (currentUser) {
      const firstName = (currentUser.name || currentUser.email.split("@")[0]).split(/\s+/)[0];
      if (authBtn) {
        authBtn.classList.remove("vr-btn-ghost");
        authBtn.classList.add("vr-btn-member");
        authBtn.innerHTML = `<span class="vr-status-dot"></span><span>${escapeHtml(firstName)}</span>`;
      }
      if (signedOutView) signedOutView.classList.add("hidden");
      if (signedInView) signedInView.classList.remove("hidden");
      if ($("vrAccountAvatar")) $("vrAccountAvatar").src = currentUser.avatar || makeAvatarSvg(currentUser.name);
      if ($("vrAccountName")) $("vrAccountName").textContent = currentUser.name || firstName;
      if ($("vrAccountEmail")) $("vrAccountEmail").textContent = currentUser.email;
      if ($("vrAccountRoleLabel")) $("vrAccountRoleLabel").textContent = isAdmin ? "ADMIN // FULL ACCESS" : "21+ CUSTOMER";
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
    if ($("vrAuthError")) {
      $("vrAuthError").textContent = "";
      $("vrAuthError").classList.remove("is-visible");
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

  function renderMyOrders() {
    const listEl = $("myOrdersList");
    const countEl = $("myOrdersCount");
    if (!listEl) return;
    const orders = window.RougeStore.getOrdersForUser(currentUser);
    if (countEl) countEl.textContent = String(orders.length);

    if (!orders.length) {
      listEl.innerHTML = `<div class="cart-empty-state" style="padding:24px 8px;">No table orders yet. Pick cold beers from the menu and select your table.</div>`;
      return;
    }

    listEl.innerHTML = orders
      .map((o) => {
        const itemsText = (o.items || []).map((it) => `${it.quantity}× ${it.name}`).join(", ");
        const tableTag = formatTableBadge(o.table_number);
        const isPaid = String(o.status || "").toLowerCase().includes("served");
        return `
          <div class="my-order-card">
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
      })
      .join("");
  }

  async function handleGoogleSignIn() {
    const ageCheck = $("vrAgeCheckbox");
    const ageLabel = $("vrAgeGateLabel");
    const errEl = $("vrAuthError");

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

    const isLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);
    if (supabaseClient && !isLocal) {
      try {
        const { error } = await supabaseClient.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: window.location.origin + "/" }
        });
        if (error && errEl) {
          errEl.textContent = `Google Sign-In unavailable: ${error.message}`;
          errEl.classList.add("is-visible");
        }
        return;
      } catch (err) {
        if (errEl) {
          errEl.textContent = `Sign-in failed: ${err.message}`;
          errEl.classList.add("is-visible");
        }
        return;
      }
    }

    signInDemoAccount("admin");
  }

  function signInDemoAccount(mode) {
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
          id: "seed-u2",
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

  window.rougeSignOutAll = async function rougeSignOutAll() {
    if (supabaseClient) {
      try { await supabaseClient.auth.signOut(); } catch {}
    }
    saveLocalUser(null);
    closeAuthModal();
    showToast("Signed out of ROUGE");
  };

  function initAuthControls() {
    const isLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);
    if (isLocal && $("vrDevAuthStrip")) {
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
  // 3. CLEAN COLD BEER CATALOG GRID
  // ==========================================================================
  function renderCatalog() {
    const grid = $("catalogGrid");
    if (!grid) return;
    const { products } = window.RougeStore.getState();

    if (!products.length) {
      grid.innerHTML = `<div class="cart-empty-state" style="grid-column:1/-1;">No beers available right now.</div>`;
      return;
    }

    grid.innerHTML = products
      .map((p) => {
        const soldOut = !p.is_available || Number(p.stock) <= 0;
        const lowStock = !soldOut && Number(p.stock) < 5;
        const stockLabel = soldOut
          ? "SOLD OUT"
          : lowStock
            ? `LOW • ${p.stock} LEFT`
            : `${p.stock} IN STOCK`;
        const stockCls = soldOut ? "is-out" : lowStock ? "is-low" : "";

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
                  class="drink-add-btn"
                  ${soldOut ? "disabled" : ""}
                  onclick="addToCart('${escapeHtml(p.id)}')"
                >
                  ${soldOut ? "SOLD OUT" : "+ ADD"}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // ==========================================================================
  // 4. ONE-CLICK ON-THE-SPOT CART DRAWER + INSTANT BAR RECEIPT
  // ==========================================================================
  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) cart = parsed;
      }
    } catch {}
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {}
    renderCart();
  }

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
    overlay.classList.toggle("is-open", Boolean(open));
    overlay.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
    if (open) renderCart();
  };

  window.resetCartAfterReceipt = function resetCartAfterReceipt() {
    lastReceiptOrder = null;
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
    cart = cart
      .map((ci) => {
        const live = products.find((p) => p.id === ci.product_id);
        return live ? { ...ci, name: live.name, price_php: live.price_php } : null;
      })
      .filter(Boolean);

    const totalCount = cart.reduce((sum, ci) => sum + ci.quantity, 0);
    const totalPhp = cart.reduce((sum, ci) => sum + ci.price_php * ci.quantity, 0);

    if ($("headerCartCount")) $("headerCartCount").textContent = String(totalCount);
    if ($("cartTotalValue")) $("cartTotalValue").textContent = formatPHP(totalPhp);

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

  window.placeTableOrder = function placeTableOrder() {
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

    const order = window.RougeStore.placeOrder({
      user: currentUser,
      customerName: currentUser.name,
      tableNumber: selectedTable,
      cartItems: cart
    });

    cart = [];
    lastReceiptOrder = order;
    saveCart();
    showToast(`Order ${order.order_code} sent for ${formatTableBadge(order.table_number)} (${formatPHP(order.total_php)} Cash)`);
  };

  // ==========================================================================
  // 5. BOOTSTRAP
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
      renderMyOrders();
    });

    hydrateSupabaseSession();
  });
})();
