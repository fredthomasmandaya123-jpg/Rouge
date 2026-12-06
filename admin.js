// ============================================================================
// ROUGE — ULTRA-CLEAN 3-TAB IN-APP ADMIN DASHBOARD (admin.js)
// In-Club Table Queue • Real-Time Sync • Async Supabase Mutations • Hard RBAC
// ============================================================================

(() => {
  const $ = (id) => document.getElementById(id);
  const formatPHP = (n) => window.RougeStore.formatPHP(n);
  const formatTableBadge = (t) => window.RougeStore.formatTableBadge(t);

  // 2-Tap Safe Delete Confirmation state (orderId -> timeoutId)
  const pendingDeleteTimers = new Map();
  const deletingOrderIds = new Set();

  const TRASH_ICON_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`;

  function clearAllPendingDeletes() {
    pendingDeleteTimers.forEach((tid) => clearTimeout(tid));
    pendingDeleteTimers.clear();
  }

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

  function statusClass(status) {
    const s = String(status || "Pending").toLowerCase();
    if (s.includes("served")) return "status-delivered";
    if (s === "preparing") return "status-preparing";
    return "status-pending";
  }

  // ==========================================================================
  // ZERO-RELOAD VIEW SWITCHING + HARD RBAC GUARD (OAUTH-SAFE)
  // ==========================================================================
  window.openAdminDashboard = function openAdminDashboard() {
    if (!isAdminAuthorized()) {
      const h = (window.location.hash || "").toLowerCase();
      if (h === "#command" || h === "#admin") {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
      if (typeof window.showRougeToast === "function") {
        window.showRougeToast("403 // ADMIN ACCESS REQUIRED — Authorized account only.");
      }
      return false;
    }

    const storefront = $("rougeStorefrontRoot");
    const adminRoot = $("rougeAdminRoot");
    const authModal = $("rgAuthBackdrop");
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

    // Force fresh cross-user orders & products fetch from Supabase every time Admin opens
    if (typeof window.RougeStore.fetchAllOrdersForAdmin === "function") {
      window.RougeStore.fetchAllOrdersForAdmin().catch((err) => {
        if (typeof window.showRougeToast === "function") {
          window.showRougeToast(`Orders sync failed: ${err?.message || "Database error"}`);
        }
      });
    }
    if (typeof window.RougeStore.syncProductsFromSupabase === "function") {
      window.RougeStore.syncProductsFromSupabase();
    }

    renderAllAdminTabs();
    window.scrollTo({ top: 0, behavior: "instant" });
    return true;
  };

  window.closeAdminDashboard = function closeAdminDashboard(silent = false) {
    const storefront = $("rougeStorefrontRoot");
    const adminRoot = $("rougeAdminRoot");
    if (!adminRoot || !storefront) return;

    clearAllPendingDeletes();
    closeDrinkModal();
    adminRoot.classList.remove("is-active");
    adminRoot.hidden = true;
    storefront.hidden = false;

    const h = (window.location.hash || "").toLowerCase();
    if (h === "#command" || h === "#admin") {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }

    if (!silent && typeof window.showRougeToast === "function") {
      window.showRougeToast("Returned to bar menu");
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
    } else if (isAdminViewOpen()) {
      renderAllAdminTabs();
    }
  };

  function handleHashRoute() {
    // NEVER touch OAuth callback hashes (#access_token=... etc.) or run before auth finishes hydrating
    const rawHash = window.location.hash || "";
    if (/access_token=|refresh_token=|error=/i.test(rawHash)) return;
    if (typeof window.isRougeAuthHydrating === "function" && window.isRougeAuthHydrating()) return;

    const h = rawHash.toLowerCase();
    if (h === "#command" || h === "#admin") {
      window.openAdminDashboard();
    }
  }
  window.checkAdminHashRouteAfterAuth = handleHashRoute;

  // ==========================================================================
  // 3-TAB NAVIGATION (Overview / Orders / Beers)
  // ==========================================================================
  window.switchAdminTab = function switchAdminTab(tab) {
    if (!["overview", "orders", "drinks"].includes(tab)) return;

    document.querySelectorAll("#rougeAdminRoot .rc-tab").forEach((btn) => {
      const on = btn.dataset.adminTab === tab;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", String(on));
    });

    ["overview", "orders", "drinks"].forEach((key) => {
      const panel = $(`adminTab-${key}`);
      if (panel) panel.classList.toggle("is-active", key === tab);
    });

    // Always force a fresh all-users fetch when switching to Orders or Overview
    if ((tab === "orders" || tab === "overview") && typeof window.RougeStore.fetchAllOrdersForAdmin === "function") {
      window.RougeStore.fetchAllOrdersForAdmin().catch(() => {});
    }
    if (tab === "drinks" && typeof window.RougeStore.syncProductsFromSupabase === "function") {
      window.RougeStore.syncProductsFromSupabase();
    }

    renderAllAdminTabs();
  };

  window.refreshAdminOrders = async function refreshAdminOrders() {
    if (!isAdminAuthorized()) return;
    const btn = $("adminRefreshOrdersBtn");
    if (btn) {
      btn.disabled = true;
      btn.textContent = "SYNCING...";
    }
    try {
      await window.RougeStore.syncProductsFromSupabase();
      const orders = await window.RougeStore.fetchAllOrdersForAdmin();
      renderAllAdminTabs();
      if (typeof window.showRougeToast === "function") {
        window.showRougeToast(`Synced ${orders.length} club order${orders.length === 1 ? "" : "s"}`);
      }
    } catch (err) {
      if (typeof window.showRougeToast === "function") {
        window.showRougeToast(`Refresh failed: ${err?.message || "Check connection"}`);
      }
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = "↻ REFRESH";
      }
    }
  };

  // ==========================================================================
  // RENDERERS: TAB 1 (OVERVIEW), TAB 2 (ORDERS), TAB 3 (BEERS)
  // ==========================================================================
  function renderOverview() {
    const { products, orders } = window.RougeStore.getState();
    const collectedSales = orders
      .filter((o) => !window.RougeStore.isOrderActive(o))
      .reduce((sum, o) => sum + (Number(o.total_php) || 0), 0);
    const pendingCash = orders
      .filter((o) => window.RougeStore.isOrderActive(o))
      .reduce((sum, o) => sum + (Number(o.total_php) || 0), 0);
    const activeOrdersCount = orders.filter((o) => window.RougeStore.isOrderActive(o)).length;
    const pendingCount = orders.filter((o) => o.status === "Pending").length;
    const lowStockCount = products.filter((p) => Number(p.stock) < 5).length;

    if ($("kpiTotalSales")) $("kpiTotalSales").textContent = formatPHP(collectedSales);
    if ($("kpiPendingCashSub")) {
      $("kpiPendingCashSub").textContent =
        pendingCash > 0
          ? `SERVED & PAID • ${formatPHP(pendingCash)} PENDING`
          : orders.length > 0
            ? "ALL TABLE CASH COLLECTED"
            : "CASH COLLECTED (SERVED & PAID)";
    }
    if ($("kpiTotalOrders")) $("kpiTotalOrders").textContent = String(orders.length);
    if ($("kpiPendingSub")) $("kpiPendingSub").textContent = `${pendingCount} PENDING`;
    if ($("kpiLowStock")) $("kpiLowStock").textContent = String(lowStockCount);

    const badge = $("adminOrdersBadge");
    if (badge) {
      badge.textContent = String(activeOrdersCount);
      badge.classList.toggle("hidden", activeOrdersCount === 0);
    }

    const recentEl = $("recentOrdersList");
    if (!recentEl) return;

    const recent5 = orders.slice(0, 5);
    if (!recent5.length) {
      recentEl.innerHTML = `<div class="muted" style="padding:12px 0;">No table orders yet.</div>`;
      return;
    }

    recentEl.innerHTML = recent5
      .map((o) => {
        const itemSummary = (o.items || []).map((i) => `${i.quantity}× ${i.name}`).join(", ");
        const tableTag = formatTableBadge(o.table_number);
        return `
          <div class="rc-recent-row">
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
              <span class="rc-table-badge">${escapeHtml(tableTag)}</span>
              <div>
                <strong class="mono-xs accent-amber">${escapeHtml(o.order_code || o.id)}</strong>
                <span style="margin-left:8px;font-weight:600;">${escapeHtml(o.customer_name)}</span>
                <div class="mono-xs muted" style="margin-top:3px;">${escapeHtml(itemSummary)}</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:12px;">
              <strong class="mono-xs accent-absinthe">${formatPHP(o.total_php)}</strong>
              <span class="status-pill ${statusClass(o.status)}">${escapeHtml(o.status)}</span>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderSyncModeBanner() {
    const banner = $("adminOfflineDevBanner");
    const livePill = $("adminLiveModePill");
    const isLive =
      typeof window.RougeStore.isLiveSupabaseUser === "function" &&
      window.RougeStore.isLiveSupabaseUser(getUser());

    if (banner) banner.classList.toggle("hidden", isLive);
    if (livePill) {
      livePill.textContent = isLive ? "● LIVE SUPABASE" : "OFFLINE DEV MODE";
      livePill.className = `mono-xs rc-sync-pill ${isLive ? "is-live" : "is-offline"}`;
    }
  }

  function renderOrders() {
    renderSyncModeBanner();
    const tbody = $("adminOrdersBody");
    if (!tbody) return;
    const { orders } = window.RougeStore.getState();

    if (!orders.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="muted">No table orders yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = orders
      .map((o) => {
        const beersHtml =
          o.items && o.items.length
            ? o.items
                .map(
                  (i) =>
                    `<div>${i.quantity}&times; ${escapeHtml(i.name)} <span class="mono-xs muted">(${formatPHP(i.price_php)})</span></div>`
                )
                .join("")
            : `<span class="mono-xs muted">Bar ticket (${formatPHP(o.total_php)})</span>`;
        const statusLower = String(o.status || "Pending").toLowerCase();
        const isPaid = !window.RougeStore.isOrderActive(o);
        const isPending = statusLower === "pending";
        const actionLabel = isPaid
          ? "Served & Paid"
          : isPending
            ? "Accept Order"
            : "Mark Served & Paid";
        const nextArrow = isPaid ? "✓" : "→";
        const tableTag = formatTableBadge(o.table_number);
        const isBar = tableTag.includes("BAR");

        const isConfirming = pendingDeleteTimers.has(o.id);
        const isDeleting = deletingOrderIds.has(o.id);

        return `
          <tr>
            <td>
              <span class="rc-table-badge ${isBar ? "is-bar" : ""}">${escapeHtml(tableTag)}</span>
            </td>
            <td>
              <strong class="mono-xs accent-amber">${escapeHtml(o.order_code || o.id)}</strong>
              <div style="font-weight:600;margin-top:2px;">${escapeHtml(o.customer_name)}</div>
              <div class="mono-xs muted" style="margin-top:2px;">${escapeHtml(o.status)}</div>
            </td>
            <td>${beersHtml}</td>
            <td>
              <strong class="mono-xs accent-absinthe" style="font-size:0.95rem;">${formatPHP(o.total_php)}</strong>
              <div class="mono-xs muted" style="margin-top:3px;">${isPaid ? "CASH COLLECTED" : "CASH AT TABLE"}</div>
            </td>
            <td>
              <div class="rc-order-actions">
                <button
                  type="button"
                  class="rc-status-cycle-btn status-pill ${statusClass(o.status)}"
                  onclick="cycleBarOrderStatus('${escapeHtml(o.id)}')"
                  title="Click to cycle Pending → Preparing → Served & Paid"
                >
                  <span>${escapeHtml(actionLabel)}</span>
                  <span aria-hidden="true">${nextArrow}</span>
                </button>
                <button
                  type="button"
                  class="rc-order-delete-btn ${isConfirming ? "is-confirming" : ""}"
                  data-delete-order="${escapeHtml(o.id)}"
                  ${isDeleting ? "disabled" : ""}
                  onclick="handleAdminDeleteOrder('${escapeHtml(o.id)}')"
                  aria-label="Delete order ${escapeHtml(o.order_code || o.id)}"
                  title="${isConfirming ? "Click again to permanently remove order" : "Remove order"}"
                >
                  ${TRASH_ICON_SVG}
                  <span>${isDeleting ? "..." : isConfirming ? "CONFIRM?" : "DELETE"}</span>
                </button>
              </div>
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
      listEl.innerHTML = `<div class="rc-card muted">No beers in inventory. Click "+ ADD BEER" to add one.</div>`;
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
              <img class="rc-drink-thumb" src="${escapeHtml(p.image_url)}" alt="${escapeHtml(p.name)}" onerror="this.src='./Image_Websites_Assets/chilled-ice-bucket.jpg'" />
              <div>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong>${escapeHtml(p.name)}</strong>
                  <span class="mono-xs accent-amber">${escapeHtml(p.specs || "")}</span>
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
  // ADMIN MUTATION HANDLERS (ASYNC WITH ERROR SURFACING)
  // ==========================================================================
  window.cycleBarOrderStatus = async function cycleBarOrderStatus(orderId) {
    if (!isAdminAuthorized()) return;
    try {
      const updated = await window.RougeStore.cycleOrderStatus(orderId);
      if (updated && typeof window.showRougeToast === "function") {
        window.showRougeToast(`Order ${updated.order_code} → ${updated.status}`);
      }
    } catch (err) {
      if (typeof window.showRougeToast === "function") {
        window.showRougeToast(`Update failed: ${err?.message || "Check admin permissions"}`);
      }
    }
  };

  window.handleAdminDeleteOrder = async function handleAdminDeleteOrder(orderId) {
    if (!isAdminAuthorized()) return;
    if (deletingOrderIds.has(orderId)) return;

    // 1st tap: arm CONFIRM? for 3.5 seconds (auto-reverts if ignored)
    if (!pendingDeleteTimers.has(orderId)) {
      const tid = setTimeout(() => {
        pendingDeleteTimers.delete(orderId);
        renderOrders();
      }, 3500);
      pendingDeleteTimers.set(orderId, tid);
      renderOrders();
      return;
    }

    // 2nd tap: execute deletion + smart stock restore
    clearTimeout(pendingDeleteTimers.get(orderId));
    pendingDeleteTimers.delete(orderId);
    deletingOrderIds.add(orderId);
    renderOrders();

    try {
      const res = await window.RougeStore.deleteOrder(orderId, getUser());
      deletingOrderIds.delete(orderId);
      if (res?.order && typeof window.showRougeToast === "function") {
        window.showRougeToast(`ORDER ${res.order.order_code || res.order.id} REMOVED`);
      }
      renderAllAdminTabs();
    } catch (err) {
      deletingOrderIds.delete(orderId);
      renderOrders();
      if (typeof window.showRougeToast === "function") {
        window.showRougeToast(`Delete failed: ${err?.message || "Database permission error"}`);
      }
    }
  };

  window.stepDrinkStock = async function stepDrinkStock(productId, delta) {
    if (!isAdminAuthorized()) return;
    try {
      await window.RougeStore.adjustStock(productId, delta);
    } catch (err) {
      if (typeof window.showRougeToast === "function") {
        window.showRougeToast(`Stock update failed: ${err?.message || "Database error"}`);
      }
    }
  };

  window.removeDrink = async function removeDrink(productId) {
    if (!isAdminAuthorized()) return;
    const prod = window.RougeStore.getState().products.find((p) => p.id === productId);
    try {
      await window.RougeStore.deleteProduct(productId);
      if (prod && typeof window.showRougeToast === "function") {
        window.showRougeToast(`Deleted ${prod.name}`);
      }
    } catch (err) {
      if (typeof window.showRougeToast === "function") {
        window.showRougeToast(`Delete failed: ${err?.message || "Database error"}`);
      }
    }
  };

  window.openDrinkModal = function openDrinkModal(productId = null) {
    if (!isAdminAuthorized()) return;
    const modal = $("drinkModal");
    if (!modal) return;
    const prod = productId
      ? window.RougeStore.getState().products.find((p) => p.id === productId)
      : null;

    if ($("drinkModalTitle")) $("drinkModalTitle").textContent = prod ? "Edit Beer" : "Add Beer";
    if ($("drinkId")) $("drinkId").value = prod ? prod.id : "";
    if ($("drinkName")) $("drinkName").value = prod ? prod.name : "";
    if ($("drinkSpecs")) $("drinkSpecs").value = prod ? prod.specs : "5.2% ABV • 500ML DRAFT";
    if ($("drinkPrice")) $("drinkPrice").value = prod ? prod.price_php : 385;
    if ($("drinkStock")) $("drinkStock").value = prod ? prod.stock : 12;
    if ($("drinkImage")) {
      $("drinkImage").value = prod ? prod.image_url : "./Image_Websites_Assets/chilled-ice-bucket.jpg";
    }
    if ($("drinkAvailable")) $("drinkAvailable").checked = prod ? prod.is_available !== false : true;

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
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!isAdminAuthorized()) return;

        try {
          const saved = await window.RougeStore.upsertProduct({
            id: $("drinkId").value || undefined,
            name: $("drinkName").value,
            specs: $("drinkSpecs").value,
            price_php: Number($("drinkPrice").value),
            stock: Number($("drinkStock").value),
            image_url: $("drinkImage").value,
            is_available: $("drinkAvailable").checked
          });

          window.closeDrinkModal();
          if (typeof window.showRougeToast === "function") {
            window.showRougeToast(`Saved ${saved.name} (${formatPHP(saved.price_php)})`);
          }
        } catch (err) {
          if (typeof window.showRougeToast === "function") {
            window.showRougeToast(`Save failed: ${err?.message || "Database error"}`);
          }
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
  });
})();
