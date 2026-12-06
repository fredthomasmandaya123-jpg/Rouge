// ============================================================================
// ROUGE — ULTRA-CLEAN 3-TAB IN-APP ADMIN DASHBOARD (admin.js)
// Mounted inside index.html (#rougeAdminRoot) — Zero Reload, Strict RBAC
// Tabs: 1. Overview  |  2. Orders  |  3. Drinks
// ============================================================================

(() => {
  let activeAdminTab = "overview";

  const $ = (id) => document.getElementById(id);
  const formatPHP = (n) => window.RougeStore.formatPHP(n);

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getUser() {
    return typeof window.getRougeCurrentUser === "function" ? window.getRougeCurrentUser() : null;
  }

  function isAdminAuthorized() {
    return window.RougeStore.isAdminUser(getUser());
  }

  function isAdminViewOpen() {
    const root = $("rougeAdminRoot");
    return Boolean(root && !root.hidden);
  }

  // ==========================================================================
  // ZERO-RELOAD VIEW SWITCHING + HARD RBAC GUARD
  // ==========================================================================
  window.openAdminDashboard = function openAdminDashboard() {
    if (!isAdminAuthorized()) {
      if (window.location.hash === "#command" || window.location.hash === "#admin") {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
      if (typeof window.showRougeToast === "function") {
        window.showRougeToast("403 // ADMIN ACCESS REQUIRED — Authorized account only.");
      }
      return false;
    }

    const storefront = $("rougeStorefrontRoot");
    const adminRoot = $("rougeAdminRoot");
    const authModal = $("vrAuthModal");
    if (!adminRoot || !storefront) return false;

    if (authModal) {
      authModal.classList.remove("is-open");
      authModal.setAttribute("aria-hidden", "true");
    }
    document.body.style.overflow = "";

    storefront.hidden = true;
    adminRoot.hidden = false;
    requestAnimationFrame(() => adminRoot.classList.add("is-active"));

    if (window.location.hash !== "#command") {
      history.replaceState(null, "", window.location.pathname + window.location.search + "#command");
    }

    renderAllAdminTabs();
    window.scrollTo({ top: 0, behavior: "instant" });
    return true;
  };

  window.closeAdminDashboard = function closeAdminDashboard(silent = false) {
    const storefront = $("rougeStorefrontRoot");
    const adminRoot = $("rougeAdminRoot");
    if (!adminRoot || !storefront) return;

    closeDrinkModal();
    adminRoot.classList.remove("is-active");
    adminRoot.hidden = true;
    storefront.hidden = false;

    if (window.location.hash === "#command" || window.location.hash === "#admin") {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }

    if (!silent && typeof window.showRougeToast === "function") {
      window.showRougeToast("Returned to live storefront");
    }
  };

  window.signOutAdmin = async function signOutAdmin() {
    window.closeAdminDashboard(true);
    if (typeof window.rougeSignOutAll === "function") {
      await window.rougeSignOutAll();
    }
  };

  window.handleAdminAuthChanged = function handleAdminAuthChanged(user) {
    if (!window.RougeStore.isAdminUser(user) && isAdminViewOpen()) {
      window.closeAdminDashboard(true);
    }
  };

  function handleHashRoute() {
    const h = window.location.hash.toLowerCase();
    if (h === "#command" || h === "#admin") {
      window.openAdminDashboard();
    }
  }

  // ==========================================================================
  // 3-TAB NAVIGATION (Overview / Orders / Drinks)
  // ==========================================================================
  window.switchAdminTab = function switchAdminTab(tab) {
    if (!["overview", "orders", "drinks"].includes(tab)) return;
    activeAdminTab = tab;

    document.querySelectorAll("#rougeAdminRoot .rc-tab").forEach((btn) => {
      const on = btn.dataset.adminTab === tab;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", String(on));
    });

    ["overview", "orders", "drinks"].forEach((key) => {
      const panel = $(`adminTab-${key}`);
      if (panel) panel.classList.toggle("is-active", key === tab);
    });

    renderAllAdminTabs();
  };

  // ==========================================================================
  // RENDERERS: TAB 1 (OVERVIEW), TAB 2 (ORDERS), TAB 3 (DRINKS)
  // ==========================================================================
  function renderOverview() {
    const { products, orders } = window.RougeStore.getState();
    const totalSales = orders.reduce((sum, o) => sum + (Number(o.total_php) || 0), 0);
    const pendingCount = orders.filter((o) => o.status === "Pending").length;
    const lowStockCount = products.filter((p) => Number(p.stock) < 5).length;

    if ($("kpiTotalSales")) $("kpiTotalSales").textContent = formatPHP(totalSales);
    if ($("kpiTotalOrders")) $("kpiTotalOrders").textContent = String(orders.length);
    if ($("kpiPendingSub")) $("kpiPendingSub").textContent = `${pendingCount} PENDING`;
    if ($("kpiLowStock")) $("kpiLowStock").textContent = String(lowStockCount);
    if ($("adminOrdersBadge")) $("adminOrdersBadge").textContent = String(orders.length);

    const recentEl = $("recentOrdersList");
    if (!recentEl) return;

    const recent5 = orders.slice(0, 5);
    if (!recent5.length) {
      recentEl.innerHTML = `<div class="muted" style="padding:12px 0;">No orders placed yet.</div>`;
      return;
    }

    recentEl.innerHTML = recent5
      .map((o) => {
        const cls = "status-" + String(o.status || "Pending").toLowerCase();
        const itemSummary = (o.items || []).map((i) => `${i.quantity}× ${i.name}`).join(", ");
        return `
          <div class="rc-recent-row">
            <div>
              <strong class="mono-xs">${escapeHtml(o.id)}</strong>
              <span style="margin-left:10px;font-weight:600;">${escapeHtml(o.customer_name)}</span>
              <div class="mono-xs muted" style="margin-top:4px;">${escapeHtml(itemSummary)}</div>
            </div>
            <div style="display:flex;align-items:center;gap:12px;">
              <strong class="mono-xs accent-absinthe">${formatPHP(o.total_php)}</strong>
              <span class="status-pill ${cls}">${escapeHtml(o.status)}</span>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderOrders() {
    const tbody = $("adminOrdersBody");
    if (!tbody) return;
    const { orders } = window.RougeStore.getState();

    if (!orders.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="muted">No orders yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = orders
      .map((o) => {
        const drinksHtml = (o.items || [])
          .map((i) => `<div>${i.quantity}&times; ${escapeHtml(i.name)} <span class="mono-xs muted">(${formatPHP(i.price_php)})</span></div>`)
          .join("");
        const noteHtml = o.contact_note
          ? `<div class="mono-xs muted" style="margin-top:4px;">Note: ${escapeHtml(o.contact_note)}</div>`
          : "";

        return `
          <tr>
            <td><strong class="mono-xs">${escapeHtml(o.id)}</strong></td>
            <td>
              <strong>${escapeHtml(o.customer_name)}</strong>
              ${o.customer_email ? `<div class="mono-xs muted">${escapeHtml(o.customer_email)}</div>` : ""}
            </td>
            <td>${drinksHtml}</td>
            <td>${escapeHtml(o.delivery_address)}${noteHtml}</td>
            <td><strong class="mono-xs accent-absinthe">${formatPHP(o.total_php)}</strong></td>
            <td>
              <select
                class="rc-status-select"
                aria-label="Status for ${escapeHtml(o.id)}"
                onchange="changeOrderStatus('${escapeHtml(o.id)}', this.value)"
              >
                <option value="Pending" ${o.status === "Pending" ? "selected" : ""}>Pending</option>
                <option value="Preparing" ${o.status === "Preparing" ? "selected" : ""}>Preparing</option>
                <option value="Delivered" ${o.status === "Delivered" ? "selected" : ""}>Delivered</option>
              </select>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function renderDrinks() {
    const listEl = $("adminDrinksList");
    if (!listEl) return;
    const { products } = window.RougeStore.getState();

    if (!products.length) {
      listEl.innerHTML = `<div class="rc-card muted">No drinks in inventory. Click "+ ADD DRINK" to add one.</div>`;
      return;
    }

    listEl.innerHTML = products
      .map((p) => {
        const low = p.stock < 5;
        const availCls = p.is_available && p.stock > 0 ? "status-delivered" : "status-preparing";
        const availText = p.is_available && p.stock > 0 ? "AVAILABLE" : "SOLD OUT";

        return `
          <div class="rc-drink-row">
            <div class="rc-drink-left">
              <img class="rc-drink-thumb" src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.name)}" onerror="this.src='./Image_Websites_Assets/cosmopolitan.jpg'" />
              <div>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong>${escapeHtml(p.name)}</strong>
                  <span class="mono-xs accent-amber">${escapeHtml(p.category)}</span>
                </div>
                <div style="display:flex;align-items:center;gap:10px;margin-top:5px;">
                  <strong class="mono-xs accent-absinthe">${formatPHP(p.price_php)}</strong>
                  <span class="status-pill ${availCls}">${availText}</span>
                  ${low ? `<span class="mono-xs accent-crimson">LOW STOCK</span>` : ""}
                </div>
              </div>
            </div>

            <div class="rc-drink-controls">
              <div class="cart-qty-ctrl" aria-label="Adjust stock">
                <button type="button" class="qty-step-btn" onclick="stepDrinkStock('${escapeHtml(p.id)}', -1)">&minus;</button>
                <span class="qty-count">${p.stock}</span>
                <button type="button" class="qty-step-btn" onclick="stepDrinkStock('${escapeHtml(p.id)}', 1)">+</button>
              </div>
              <button type="button" class="rc-btn-ghost" onclick="openDrinkModal('${escapeHtml(p.id)}')">Edit</button>
              <button type="button" class="rc-btn-danger" onclick="removeDrink('${escapeHtml(p.id)}')">Delete</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderAllAdminTabs() {
    if (!isAdminViewOpen()) return;
    renderOverview();
    renderOrders();
    renderDrinks();
  }

  // ==========================================================================
  // ADMIN MUTATION HANDLERS
  // ==========================================================================
  window.changeOrderStatus = function changeOrderStatus(orderId, status) {
    if (!isAdminAuthorized()) return;
    window.RougeStore.updateOrderStatus(orderId, status);
    if (typeof window.showRougeToast === "function") {
      window.showRougeToast(`Order ${orderId} → ${status}`);
    }
  };

  window.stepDrinkStock = function stepDrinkStock(productId, delta) {
    if (!isAdminAuthorized()) return;
    window.RougeStore.adjustStock(productId, delta);
  };

  window.removeDrink = function removeDrink(productId) {
    if (!isAdminAuthorized()) return;
    const prod = window.RougeStore.getState().products.find((p) => p.id === productId);
    window.RougeStore.deleteProduct(productId);
    if (prod && typeof window.showRougeToast === "function") {
      window.showRougeToast(`Deleted ${prod.name}`);
    }
  };

  window.openDrinkModal = function openDrinkModal(productId = null) {
    if (!isAdminAuthorized()) return;
    const modal = $("drinkModal");
    if (!modal) return;
    const prod = productId
      ? window.RougeStore.getState().products.find((p) => p.id === productId)
      : null;

    $("drinkModalTitle").textContent = prod ? "Edit Drink" : "Add Drink";
    $("drinkId").value = prod ? prod.id : "";
    $("drinkName").value = prod ? prod.name : "";
    $("drinkCategory").value = prod ? prod.category : "Beer";
    $("drinkPrice").value = prod ? prod.price_php : 385;
    $("drinkStock").value = prod ? prod.stock : 12;
    $("drinkImage").value = prod ? prod.image_url : "./Image_Websites_Assets/cosmopolitan.jpg";
    $("drinkAvailable").checked = prod ? prod.is_available !== false : true;

    modal.hidden = false;
  };

  window.closeDrinkModal = function closeDrinkModal() {
    const modal = $("drinkModal");
    if (modal) modal.hidden = true;
  };

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("#rougeAdminRoot .rc-tab").forEach((btn) => {
      btn.addEventListener("click", () => window.switchAdminTab(btn.dataset.adminTab));
    });

    const form = $("drinkForm");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!isAdminAuthorized()) return;

        const saved = window.RougeStore.upsertProduct({
          id: $("drinkId").value || undefined,
          name: $("drinkName").value,
          category: $("drinkCategory").value,
          price_php: Number($("drinkPrice").value),
          stock: Number($("drinkStock").value),
          image_url: $("drinkImage").value,
          is_available: $("drinkAvailable").checked
        });

        window.closeDrinkModal();
        if (typeof window.showRougeToast === "function") {
          window.showRougeToast(`Saved ${saved.name} (${formatPHP(saved.price_php)})`);
        }
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isAdminViewOpen()) {
        window.closeDrinkModal();
      }
    });

    window.RougeStore.subscribe(() => {
      renderAllAdminTabs();
    });

    window.addEventListener("hashchange", handleHashRoute);
    handleHashRoute();
  });
})();
