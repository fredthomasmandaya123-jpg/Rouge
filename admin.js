// ============================================================================
// ROUGE // COMMAND — FULL-STACK LUXURY ADMIN DASHBOARD CONTROLLER
// Google-Only Admin Auth (RBAC + 403 Guard + Local Demo Bypass) & All 7 Modules
// Exclusively Philippine Peso (₱ PHP) via RougeStore.formatPHP()
// ============================================================================

const LOCAL_DEMO_ADMIN_BYPASS = true; // Set false in strict production lock-down
const ADMIN_SESSION_KEY = "rouge_admin_session_v1";

const Store = window.RougeStore;
const php = Store.formatPHP;

const uiState = {
  adminUser: null,
  activeModule: "overview",
  chartRange: "hourly",      // "hourly" | "weekly"
  chartChannel: "all",       // "all" | "delivery" | "table"
  dispatchView: "kanban",    // "kanban" | "list"
  dispatchFilter: "ALL",     // "ALL" | "delivery" | "pickup" | "PAID" | "PENDING"
  selectedTableCode: "C1",
  auditFilter: "ALL",
  activeOrderDrawerId: null
};

// ============================================================================
// 1. GOOGLE-ONLY ADMIN AUTH GATE & 403 RBAC GUARD
// ============================================================================
function readAdminSession() {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function showAdminGate(view = "signin", blockedEmail = "") {
  document.getElementById("adminAuthGate").classList.remove("hidden");
  document.getElementById("adminShell").classList.add("hidden");
  document.getElementById("gateSignInView").classList.toggle("hidden", view !== "signin");
  document.getElementById("gate403View").classList.toggle("hidden", view !== "403");
  if (view === "403" && blockedEmail) {
    document.getElementById("gate403Copy").textContent =
      `${blockedEmail} is not authorized on the ROUGE COMMAND administrator whitelist.`;
  }
}

function enterCommandCenter(user) {
  if (!Store.isAdminUser(user)) {
    showAdminGate("403", user?.email || "Unknown Google account");
    return;
  }
  uiState.adminUser = user;
  try {
    localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(user));
  } catch {}
  document.getElementById("adminAuthGate").classList.add("hidden");
  document.getElementById("adminShell").classList.remove("hidden");

  const first = (user.name || "Admin").split(/\s+/)[0];
  document.getElementById("adminChipName").textContent = first;
  document.getElementById("adminChipImg").src = user.avatar || Store.avatarSvg("FM", "#C7FF4E");

  renderAll();
  toast(`ROUGE COMMAND ONLINE — WELCOME, ${user.name.toUpperCase()}`);
}

async function signOutAdmin() {
  if (window.supabaseClient?.auth) {
    try { await window.supabaseClient.auth.signOut(); } catch {}
  }
  uiState.adminUser = null;
  try { localStorage.removeItem(ADMIN_SESSION_KEY); } catch {}
  showAdminGate("signin");
  toast("SIGNED OUT OF ROUGE COMMAND");
}

function initAdminAuth() {
  const bypassWrap = document.getElementById("localBypassWrap");
  if (bypassWrap) bypassWrap.classList.toggle("hidden", !LOCAL_DEMO_ADMIN_BYPASS);

  const googleBtn = document.getElementById("adminGoogleLoginBtn");
  const googleText = document.getElementById("adminGoogleLoginText");
  const errBox = document.getElementById("gateError");

  if (googleBtn) {
    googleBtn.addEventListener("click", async () => {
      if (errBox) errBox.classList.add("hidden");
      googleBtn.disabled = true;
      googleText.textContent = "Connecting to Google...";

      if (window.supabaseClient?.auth) {
        try {
          const { error } = await window.supabaseClient.auth.signInWithOAuth({
            provider: "google",
            options: { redirectTo: window.location.origin + window.location.pathname }
          });
          if (error) {
            errBox.textContent = error.message || "Google OAuth unavailable — enable Google in Supabase Auth or use Local Demo Bypass.";
            errBox.classList.remove("hidden");
            googleBtn.disabled = false;
            googleText.textContent = "Continue with Google Admin";
          }
          return;
        } catch (err) {
          errBox.textContent = err?.message || "Unable to connect to Google OAuth.";
          errBox.classList.remove("hidden");
          googleBtn.disabled = false;
          googleText.textContent = "Continue with Google Admin";
          return;
        }
      }

      // Fallback when no Supabase client exists
      setTimeout(() => {
        googleBtn.disabled = false;
        googleText.textContent = "Continue with Google Admin";
        enterCommandCenter({
          name: "Fred Thomas Mandaya",
          email: "fredthomasmandaya123@gmail.com",
          role: "admin",
          avatar: Store.avatarSvg("FM", "#C7FF4E")
        });
      }, 400);
    });
  }

  document.getElementById("localDemoBypassBtn")?.addEventListener("click", () => {
    enterCommandCenter({
      name: "Fred Thomas Mandaya",
      email: "fredthomasmandaya123@gmail.com",
      role: "admin",
      avatar: Store.avatarSvg("FM", "#C7FF4E")
    });
  });

  document.getElementById("test403Btn")?.addEventListener("click", () => {
    showAdminGate("403", "unauthorized.guest@gmail.com");
  });

  document.getElementById("gate403SignOutBtn")?.addEventListener("click", () => {
    signOutAdmin();
  });

  // Check active Supabase Google session first
  if (window.supabaseClient?.auth) {
    window.supabaseClient.auth.getSession().then(async ({ data }) => {
      if (data?.session?.user) {
        const u = data.session.user;
        let role = u.app_metadata?.role || "customer";
        try {
          const { data: prof } = await window.supabaseClient.from("profiles").select("role").eq("id", u.id).maybeSingle();
          if (prof?.role) role = prof.role;
        } catch {}
        enterCommandCenter({
          id: u.id,
          name: u.user_metadata?.full_name || u.email.split("@")[0],
          email: u.email,
          role,
          avatar: u.user_metadata?.avatar_url || Store.avatarSvg("AD", "#C7FF4E")
        });
        return;
      }
      // Else restore local demo admin session if saved
      const saved = readAdminSession();
      if (saved) enterCommandCenter(saved);
      else showAdminGate("signin");
    });
  } else {
    const saved = readAdminSession();
    if (saved) enterCommandCenter(saved);
    else showAdminGate("signin");
  }
}

// ============================================================================
// 2. NAVIGATION, TOP BAR & REAL-TIME CLUB STATUS
// ============================================================================
function switchModule(modId) {
  uiState.activeModule = modId;
  document.querySelectorAll(".cmd-module").forEach((s) => s.classList.toggle("active", s.id === `mod-${modId}`));
  document.querySelectorAll(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.module === modId));
  toggleMobileSidebar(false);
  renderAll();
}

function toggleMobileSidebar(open) {
  document.getElementById("cmdSidebar")?.classList.toggle("open", open);
  document.getElementById("sidebarBackdrop")?.classList.toggle("hidden", !open);
}

function toggleClubDoors() {
  const s = Store.getState().settings;
  const nextOpen = !s.doorsOpen;
  Store.updateSettings(
    {
      doorsOpen: nextOpen,
      headerBanner: nextOpen ? "TONIGHT: DOORS 22:00 • 21+ • CEBU" : "CLUB CLOSED • CELLAR DELIVERY ACTIVE • 21+"
    },
    uiState.adminUser?.email
  );
  toast(nextOpen ? "CLUB DOORS OPEN — LIVE ON STOREFRONT" : "CLUB DOORS CLOSED — UPDATED ON STOREFRONT");
}

function renderTopBarAndBadges() {
  const st = Store.getState();
  const activeOrders = st.orders.filter((o) => o.status !== "COMPLETED" && o.status !== "CANCELLED");
  const lowStockCount = st.inventory.filter((i) => i.stock < 5).length;
  const occupiedTables = st.tables.filter((t) => t.status === "SEATED" || t.status === "RESERVED").length;
  const tonightRev = st.orders.filter((o) => o.paymentStatus !== "REFUNDED").reduce((s, o) => s + o.total, 0);
  const unreadNotifs = st.notifications.filter((n) => n.unread).length;

  document.getElementById("badgeDispatch").textContent = String(activeOrders.length);
  document.getElementById("badgeLowStock").textContent = String(lowStockCount);
  document.getElementById("badgeFloor").textContent = `${occupiedTables}/${st.tables.length}`;
  document.getElementById("badgeEvents").textContent = String(st.events.length);
  document.getElementById("badgeMembers").textContent = String(st.members.length);
  document.getElementById("topbarRevenue").textContent = php(tonightRev);

  const badge = document.getElementById("notifUnreadBadge");
  badge.textContent = String(unreadNotifs);
  badge.classList.toggle("hidden", unreadNotifs === 0);

  const pill = document.getElementById("doorsTogglePill");
  const txt = document.getElementById("doorsStatusText");
  pill.classList.toggle("is-open", st.settings.doorsOpen);
  pill.classList.toggle("is-closed", !st.settings.doorsOpen);
  txt.textContent = st.settings.doorsOpen ? "CLUB STATUS: DOORS OPEN" : "CLUB STATUS: DOORS CLOSED";
}

// ============================================================================
// 3. MODULE 1: EXECUTIVE OVERVIEW ("TONIGHT'S PULSE") & INTERACTIVE SVG CHART
// ============================================================================
function renderOverview() {
  const st = Store.getState();
  const validOrders = st.orders.filter((o) => o.paymentStatus !== "REFUNDED");
  const tonightRevenue = validOrders.reduce((s, o) => s + o.total, 0);
  const activeOrders = st.orders.filter((o) => o.status !== "COMPLETED" && o.status !== "CANCELLED");
  const delCount = activeOrders.filter((o) => o.fulfillment === "delivery").length;
  const tabCount = activeOrders.filter((o) => o.fulfillment === "pickup").length;
  const occupied = st.tables.filter((t) => t.status === "SEATED" || t.status === "RESERVED");
  const minSpendSum = occupied.reduce((s, t) => s + t.minSpend, 0);
  const blackCount = st.members.filter((m) => m.tier === "BLACK CARD").length;
  const keyCount = st.members.filter((m) => m.tier === "KEYHOLDER").length;

  document.getElementById("kpiRevenue").textContent = php(tonightRevenue);
  document.getElementById("kpiActiveOrders").textContent = String(activeOrders.length);
  document.getElementById("kpiOrderSplit").textContent = `${delCount} Delivery • ${tabCount} Club Table`;
  document.getElementById("kpiTables").textContent = `${occupied.length} / ${st.tables.length}`;
  document.getElementById("kpiTableSpend").textContent = `Active Min-Spend: ${php(minSpendSum)}`;
  document.getElementById("kpiMembers").textContent = String(st.members.length);
  document.getElementById("kpiMemberSub").textContent = `${blackCount} Black Card • ${keyCount} Keyholders`;

  // Mini Sparkline
  const sparkPts = [18, 22, 16, 26, 24, 31, 29, 34];
  const sparkPath = sparkPts.map((v, i) => `${(i / (sparkPts.length - 1)) * 180},${34 - v}`).join(" ");
  document.getElementById("kpiSparkline").innerHTML = `
    <polyline fill="none" stroke="#C7FF4E" stroke-width="2" points="${sparkPath}" />
  `;

  renderRevenueChart();

  // Top Performing Pours
  const top5 = [...st.inventory].sort((a, b) => (b.salesTonight * b.price) - (a.salesTonight * a.price)).slice(0, 5);
  const maxVal = Math.max(1, ...top5.map((p) => p.salesTonight * p.price));
  document.getElementById("topPoursList").innerHTML = top5
    .map((p) => {
      const rev = p.salesTonight * p.price;
      const pct = Math.round((rev / maxVal) * 100);
      return `
        <div class="pour-rank-row">
          <div class="pour-rank-top">
            <span>${esc(p.name)} <span class="mono-xs muted">(${php(p.price)})</span></span>
            <strong class="mono-xs accent-amber">${php(rev)} &bull; ${p.salesTonight}x</strong>
          </div>
          <div class="pour-bar-track"><div class="pour-bar-fill" style="width:${pct}%"></div></div>
        </div>
      `;
    })
    .join("");

  // Live Activity Feed
  document.getElementById("overviewActivityFeed").innerHTML = st.auditLogs
    .slice(0, 6)
    .map(
      (a) => `
      <div class="activity-row">
        <span class="mono-xs muted">${esc(a.time)}</span>
        <span class="nav-badge ${a.category === "ORDER" ? "badge-amber" : a.category === "AUTH" ? "badge-absinthe" : "badge-crimson"} mono-xs">${esc(a.category)}</span>
        <span><strong>${esc(a.action)}</strong> &mdash; <span class="muted">${esc(a.details)}</span></span>
      </div>
    `
    )
    .join("");
}

function setChartRange(r) {
  uiState.chartRange = r;
  document.querySelectorAll("#chartRangeGroup .seg-btn").forEach((b) => b.classList.toggle("active", b.dataset.range === r));
  renderRevenueChart();
}

function setChartChannel(c) {
  uiState.chartChannel = c;
  document.querySelectorAll("#chartChannelGroup .seg-btn").forEach((b) => b.classList.toggle("active", b.dataset.channel === c));
  renderRevenueChart();
}

function renderRevenueChart() {
  const st = Store.getState();
  const rows = uiState.chartRange === "hourly" ? st.hourlyRevenue : st.weeklyRevenue;
  const svg = document.getElementById("revenueChartSvg");
  const tooltip = document.getElementById("chartTooltip");
  if (!svg) return;

  const W = 720, H = 250, padL = 56, padR = 24, padT = 20, padB = 34;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const maxVal = Math.max(
    10000,
    ...rows.map((r) => (uiState.chartChannel === "all" ? Math.max(r.table, r.delivery) : uiState.chartChannel === "table" ? r.table : r.delivery))
  ) * 1.15;

  const xAt = (i) => padL + (i / Math.max(1, rows.length - 1)) * chartW;
  const yAt = (v) => padT + chartH - (v / maxVal) * chartH;

  let gridHtml = "";
  for (let g = 0; g <= 4; g++) {
    const val = (maxVal / 4) * g;
    const y = yAt(val);
    gridHtml += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(244,240,232,0.08)" stroke-width="1"/>`;
    gridHtml += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="#8E8880" font-family="JetBrains Mono" font-size="9">${php(val)}</text>`;
  }

  const lineAndArea = (key, color, fillId) => {
    const pts = rows.map((r, i) => `${xAt(i)},${yAt(r[key])}`).join(" ");
    const area = `${padL},${padT + chartH} ${pts} ${xAt(rows.length - 1)},${padT + chartH}`;
    return `
      <polygon points="${area}" fill="url(#${fillId})" />
      <polyline fill="none" stroke="${color}" stroke-width="2.4" points="${pts}" />
    `;
  };

  let seriesHtml = "";
  if (uiState.chartChannel === "all" || uiState.chartChannel === "table") {
    seriesHtml += lineAndArea("table", "#C81D35", "gradCrimson");
  }
  if (uiState.chartChannel === "all" || uiState.chartChannel === "delivery") {
    seriesHtml += lineAndArea("delivery", "#D49B4B", "gradAmber");
  }

  const dotsAndLabels = rows
    .map((r, i) => {
      const x = xAt(i);
      const yMain = yAt(uiState.chartChannel === "delivery" ? r.delivery : r.table);
      const total = uiState.chartChannel === "all" ? r.table + r.delivery : uiState.chartChannel === "table" ? r.table : r.delivery;
      return `
        <text x="${x}" y="${H - 10}" text-anchor="middle" fill="#8E8880" font-family="JetBrains Mono" font-size="10">${esc(r.label)}</text>
        <circle class="chart-hit-dot" cx="${x}" cy="${yMain}" r="6" fill="#F4F0E8" stroke="#C81D35" stroke-width="2"
          data-label="${esc(r.label)}" data-total="${total}" data-table="${r.table}" data-delivery="${r.delivery}" data-bottles="${r.bottles}"
          style="cursor:pointer;" />
      `;
    })
    .join("");

  svg.innerHTML = `
    <defs>
      <linearGradient id="gradCrimson" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#C81D35" stop-opacity="0.34" />
        <stop offset="100%" stop-color="#C81D35" stop-opacity="0.01" />
      </linearGradient>
      <linearGradient id="gradAmber" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#D49B4B" stop-opacity="0.28" />
        <stop offset="100%" stop-color="#D49B4B" stop-opacity="0.01" />
      </linearGradient>
    </defs>
    ${gridHtml}
    ${seriesHtml}
    ${dotsAndLabels}
  `;

  svg.querySelectorAll(".chart-hit-dot").forEach((dot) => {
    dot.addEventListener("mouseenter", (e) => {
      const rect = svg.getBoundingClientRect();
      const px = ((Number(dot.getAttribute("cx")) / W) * rect.width);
      const py = ((Number(dot.getAttribute("cy")) / H) * rect.height);
      tooltip.innerHTML = `
        <strong>${dot.dataset.label}</strong> &bull; ${dot.dataset.bottles} BOTTLES<br/>
        TOTAL: <span class="accent-absinthe">${php(dot.dataset.total)}</span><br/>
        TABLE: ${php(dot.dataset.table)} &bull; 60-MIN: ${php(dot.dataset.delivery)}
      `;
      tooltip.style.left = `${px}px`;
      tooltip.style.top = `${py}px`;
      tooltip.classList.remove("hidden");
    });
    dot.addEventListener("mouseleave", () => tooltip.classList.add("hidden"));
  });
}

function simulateIncomingOrder() {
  const order = Store.recordStorefrontOrder({
    customerName: "Valerie Cruz",
    customerEmail: "valerie.cruz@gmail.com",
    avatar: Store.avatarSvg("VC", "#C81D35"),
    fulfillment: "delivery",
    destination: "Lahug, Cebu City (60-Min Chilled)",
    paymentMethod: "GCASH",
    paymentStatus: "PAID",
    hasCrystalIce: true,
    items: [
      { name: "House-Aged Bottled Cocktail 500ml", qty: 1, price: 3065 },
      { name: "Quadro Whisky — Mizunara Cask", qty: 1, price: 7655 },
      { name: "Hand-Carved Crystal Ice Cubes (6 Blocks)", qty: 1, price: 765 }
    ],
    subtotal: 11485,
    deliveryFee: 0,
    total: 11485
  });
  toast(`NEW LIVE ORDER #${order.id} RECEIVED (${php(order.total)})`);
}

// ============================================================================
// 4. MODULE 2: LIVE ORDER & BAR TAB DISPATCH (KANBAN + LIST + DRAWER)
// ============================================================================
const PIPELINE_STAGES = [
  { key: "NEW", label: "01 // NEW ORDER", next: "POURING", nextLabel: "START POUR →" },
  { key: "POURING", label: "02 // POURING / CHILLING", next: "OUT", nextLabel: "DISPATCH →" },
  { key: "OUT", label: "03 // OUT / AT BAR", next: "COMPLETED", nextLabel: "COMPLETE ✓" },
  { key: "COMPLETED", label: "04 // COMPLETED", next: null, nextLabel: "" }
];

function setDispatchView(v) {
  uiState.dispatchView = v;
  document.querySelectorAll("[data-dispatch-view]").forEach((b) => b.classList.toggle("active", b.dataset.dispatchView === v));
  renderDispatch();
}

function setDispatchFilter(f) {
  uiState.dispatchFilter = f;
  document.querySelectorAll("#dispatchFilters .filter-pill").forEach((b) => b.classList.toggle("active", b.dataset.filter === f));
  renderDispatch();
}

function renderDispatch() {
  const st = Store.getState();
  const board = document.getElementById("dispatchBoard");
  board.classList.toggle("list-mode", uiState.dispatchView === "list");

  const filtered = st.orders.filter((o) => {
    if (uiState.dispatchFilter === "ALL") return true;
    if (uiState.dispatchFilter === "delivery" || uiState.dispatchFilter === "pickup") return o.fulfillment === uiState.dispatchFilter;
    return o.paymentStatus === uiState.dispatchFilter;
  });

  const renderCard = (o, stage) => `
    <article class="order-card st-${o.status}" onclick="openOrderDrawer('${o.id}')">
      <div class="order-card-top">
        <strong class="mono-xs">#${esc(o.id)} &bull; ${esc(o.createdAt)}</strong>
        <span class="nav-badge ${o.paymentStatus === "PAID" ? "badge-absinthe" : o.paymentStatus === "REFUNDED" ? "badge-crimson" : "badge-amber"} mono-xs">
          ${esc(o.paymentMethod)} &bull; ${esc(o.paymentStatus)}
        </span>
      </div>
      <div class="order-customer">
        <img src="${esc(o.avatar)}" alt="" />
        <div>
          <strong style="font-size:0.86rem; display:block;">${esc(o.customerName)}</strong>
          <span class="mono-xs muted" style="font-size:10px;">${o.fulfillment === "delivery" ? "60-MIN DELIVERY" : esc(o.destination)}</span>
        </div>
      </div>
      <div class="order-items-mini">
        ${o.items.map((it) => `<span>${it.qty}× ${esc(it.name)}</span>`).join("")}
        ${o.hasCrystalIce ? `<span class="ice-flag mono-xs">+ CRYSTAL ICE CUBES (${php(765)})</span>` : ""}
      </div>
      <div class="order-card-foot">
        <strong class="mono-num accent-amber">${php(o.total)}</strong>
        ${
          stage?.next
            ? `<button type="button" class="advance-btn mono-xs" onclick="event.stopPropagation(); advanceOrder('${o.id}','${stage.next}')">${stage.nextLabel}</button>`
            : `<span class="mono-xs accent-absinthe">SETTLED</span>`
        }
      </div>
    </article>
  `;

  if (uiState.dispatchView === "list") {
    board.innerHTML = filtered
      .map((o) => renderCard(o, PIPELINE_STAGES.find((s) => s.key === o.status)))
      .join("") || `<p class="mono-xs muted">No matching orders.</p>`;
    return;
  }

  board.innerHTML = PIPELINE_STAGES.map((stage) => {
    const cards = filtered.filter((o) => o.status === stage.key);
    return `
      <div class="kanban-col">
        <div class="kanban-col-head">
          <span class="mono-xs">${stage.label}</span>
          <span class="nav-badge mono-xs">${cards.length}</span>
        </div>
        ${cards.map((o) => renderCard(o, stage)).join("") || `<div class="mono-xs muted" style="padding:14px 6px; text-align:center;">EMPTY</div>`}
      </div>
    `;
  }).join("");
}

function advanceOrder(orderId, nextStatus) {
  Store.advanceOrderStatus(orderId, nextStatus, uiState.adminUser?.email);
  toast(`Order #${orderId} moved to ${nextStatus}`);
  if (uiState.activeOrderDrawerId === orderId) openOrderDrawer(orderId);
}

function openOrderDrawer(orderId) {
  const o = Store.getState().orders.find((x) => x.id === orderId);
  if (!o) return;
  uiState.activeOrderDrawerId = orderId;
  document.getElementById("drawerOrderId").textContent = `#${o.id} • ${o.status}`;

  const ticketLines = [
    `================================`,
    `      ROUGE CEBU — BAR TICKET   `,
    `================================`,
    `ORDER:   #${o.id}   TIME: ${o.createdAt}`,
    `GUEST:   ${o.customerName}`,
    `ROUTE:   ${o.destination}`,
    `PAYMENT: ${o.paymentMethod} (${o.paymentStatus})`,
    `--------------------------------`,
    ...o.items.map((it) => `${it.qty}x ${it.name}\n   ${php(it.price * it.qty)}`),
    `--------------------------------`,
    `SUBTOTAL: ${php(o.subtotal)}`,
    `COURIER:  ${o.deliveryFee === 0 ? "COMPLIMENTARY" : php(o.deliveryFee)}`,
    `TOTAL:    ${php(o.total)}`,
    `================================`
  ].join("\n");

  document.getElementById("orderDrawerBody").innerHTML = `
    <div class="order-customer">
      <img src="${esc(o.avatar)}" alt="" style="width:42px; height:42px;" />
      <div>
        <strong>${esc(o.customerName)}</strong>
        <div class="mono-xs muted">${esc(o.customerEmail)}</div>
        <div class="mono-xs accent-amber">${esc(o.destination)}</div>
      </div>
    </div>

    <div class="bar-ticket-box" id="printableTicket">${esc(ticketLines)}</div>

    <div style="display:flex; flex-direction:column; gap:8px;">
      <button type="button" class="btn-crimson-pill mono-xs full-btn" onclick="markOrderPaid('${o.id}')">MARK PAID (${php(o.total)})</button>
      <button type="button" class="btn-ghost-pill mono-xs full-btn" onclick="printBarTicket()">PRINT BAR TICKET</button>
      <button type="button" class="btn-ghost-pill mono-xs full-btn" style="border-color:rgba(200,29,53,0.45); color:#FF8A9B;" onclick="refundOrder('${o.id}')">REFUND / CANCEL ORDER</button>
    </div>
  `;

  const drawer = document.getElementById("orderDetailDrawer");
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
}

function closeOrderDrawer() {
  uiState.activeOrderDrawerId = null;
  const drawer = document.getElementById("orderDetailDrawer");
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
}

function markOrderPaid(id) {
  Store.updateOrderPayment(id, "PAID", uiState.adminUser?.email);
  toast(`Order #${id} marked PAID`);
  openOrderDrawer(id);
}

function refundOrder(id) {
  Store.updateOrderPayment(id, "REFUNDED", uiState.adminUser?.email);
  toast(`Order #${id} refunded & cancelled`);
  openOrderDrawer(id);
}

function printBarTicket() {
  const ticket = document.getElementById("printableTicket")?.textContent || "";
  const w = window.open("", "_blank", "width=380,height=520");
  if (w) {
    w.document.write(`<pre style="font-family:monospace;font-size:12px;padding:16px;">${esc(ticket)}</pre>`);
    w.document.close();
    w.print();
  } else {
    toast("Bar Ticket formatted for print.");
  }
}

// ============================================================================
// 5. MODULE 3: SPIRITS, COCKTAILS & BEER VAULT INVENTORY (FULL CRUD)
// ============================================================================
function renderInventory() {
  const st = Store.getState();
  const q = (document.getElementById("invSearchInput")?.value || "").toLowerCase().trim();
  const list = st.inventory.filter(
    (p) => !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
  );

  document.getElementById("inventoryTableBody").innerHTML = list
    .map(
      (p) => `
      <tr>
        <td>
          <div class="inv-item-cell">
            <img class="inv-thumb" src="${esc(p.image)}" alt="${esc(p.name)}" />
            <div>
              <strong>${esc(p.name)}</strong>
              <div class="mono-xs muted" style="font-size:10px;">${esc(p.sku)} &bull; ${esc(p.abv)} &bull; ${esc(p.volume)}</div>
            </div>
          </div>
        </td>
        <td><span class="nav-badge mono-xs">${esc(p.category)}</span></td>
        <td>
          <input type="number" class="inline-price-input" value="${p.price}" min="0" step="5"
            onchange="inlineEditPrice('${p.id}', this.value)" aria-label="PHP price for ${esc(p.name)}" />
        </td>
        <td>
          <div class="stock-stepper">
            <button type="button" onclick="stepStock('${p.id}', -1)" aria-label="Decrease stock">&minus;</button>
            <span class="mono-num" style="min-width:22px; text-align:center;">${p.stock}</span>
            <button type="button" onclick="stepStock('${p.id}', 1)" aria-label="Increase stock">+</button>
            ${p.stock < 5 ? `<span class="low-stock-pill mono-xs">LOW STOCK</span>` : ""}
          </div>
        </td>
        <td>
          <button type="button" class="switch-pill ${p.visible ? "active" : ""} mono-xs" onclick="toggleVisible('${p.id}')">
            ${p.visible ? "VISIBLE" : "SOLD OUT"}
          </button>
        </td>
        <td>
          <button type="button" class="btn-ghost-pill mono-xs" onclick="openDrinkModal('${p.id}')">EDIT</button>
        </td>
      </tr>
    `
    )
    .join("");
}

function stepStock(id, delta) {
  Store.adjustStock(id, delta, uiState.adminUser?.email);
}

function toggleVisible(id) {
  Store.toggleProductVisible(id, uiState.adminUser?.email);
}

function inlineEditPrice(id, val) {
  Store.updateProductPrice(id, val, uiState.adminUser?.email);
  toast(`Updated PHP price to ${php(val)}`);
}

function openDrinkModal(productId = "") {
  const form = document.getElementById("drinkForm");
  form.reset();
  const existing = productId ? Store.getState().inventory.find((p) => p.id === productId) : null;
  document.getElementById("drinkModalTitle").textContent = existing ? "Edit Vault Drink" : "Add New Drink";
  document.getElementById("drinkId").value = existing ? existing.id : "";
  document.getElementById("drinkName").value = existing ? existing.name : "";
  document.getElementById("drinkCategory").value = existing ? existing.category : "Bottled Cocktails";
  document.getElementById("drinkPrice").value = existing ? existing.price : 3065;
  document.getElementById("drinkAbv").value = existing ? existing.abv : "24.5% ABV";
  document.getElementById("drinkVolume").value = existing ? existing.volume : "500ML";
  document.getElementById("drinkStock").value = existing ? existing.stock : 15;
  document.getElementById("drinkBatch").value = existing ? existing.batch : "BATCH 024";
  document.getElementById("drinkGlow").value = existing ? existing.glowHex : "#D49B4B";
  document.getElementById("drinkGlowHex").textContent = existing ? existing.glowHex : "#D49B4B";
  if (existing?.image) document.getElementById("drinkImage").value = existing.image;

  const g = existing?.gauges || { smoky: 60, bitter: 55, citrus: 65, botanical: 60 };
  [["Smoky", g.smoky], ["Bitter", g.bitter], ["Citrus", g.citrus], ["Botanical", g.botanical]].forEach(([k, v]) => {
    document.getElementById(`sl${k}`).value = v;
    document.getElementById(`sl${k}Val`).textContent = v;
  });
  updateDrinkImgPreview();
  document.getElementById("drinkModal").classList.remove("hidden");
}

function closeDrinkModal() {
  document.getElementById("drinkModal").classList.add("hidden");
}

function updateDrinkImgPreview() {
  document.getElementById("drinkPreviewImg").src = document.getElementById("drinkImage").value;
}

function handleDrinkSubmit(e) {
  e.preventDefault();
  const payload = {
    id: document.getElementById("drinkId").value || undefined,
    name: document.getElementById("drinkName").value.trim(),
    category: document.getElementById("drinkCategory").value,
    price: Number(document.getElementById("drinkPrice").value),
    abv: document.getElementById("drinkAbv").value.trim(),
    volume: document.getElementById("drinkVolume").value.trim(),
    stock: Number(document.getElementById("drinkStock").value),
    batch: document.getElementById("drinkBatch").value.trim(),
    glowHex: document.getElementById("drinkGlow").value,
    image: document.getElementById("drinkImage").value,
    gauges: {
      smoky: Number(document.getElementById("slSmoky").value),
      bitter: Number(document.getElementById("slBitter").value),
      citrus: Number(document.getElementById("slCitrus").value),
      botanical: Number(document.getElementById("slBotanical").value)
    }
  };
  Store.upsertProduct(payload, uiState.adminUser?.email);
  closeDrinkModal();
  toast(`Saved "${payload.name}" (${php(payload.price)}) to Vault`);
}

// ============================================================================
// 6. MODULE 4: INTERACTIVE VIP CLUB FLOOR PLAN & TABLE INSPECTOR
// ============================================================================
function renderFloorPlan() {
  const st = Store.getState();
  const zoneBuckets = {
    "MAIN FLOOR": document.getElementById("zoneMainFloor"),
    "VELVET BOOTH": document.getElementById("zoneVelvetBooth"),
    "PRIVATE CELLAR": document.getElementById("zonePrivateCellar")
  };

  Object.keys(zoneBuckets).forEach((z) => {
    const tables = st.tables.filter((t) => t.zone === z);
    zoneBuckets[z].innerHTML = tables
      .map((t) => {
        const minMet = t.currentSpend >= t.minSpend && t.minSpend > 0;
        const sel = uiState.selectedTableCode === t.code ? "selected" : "";
        return `
          <button type="button" class="table-node st-${t.status} ${minMet ? "min-met" : ""} ${sel}" onclick="selectTableNode('${t.code}')">
            <div style="display:flex; justify-content:space-between; width:100%;">
              <strong class="mono-xs">${t.code}</strong>
              <span class="mono-xs muted" style="font-size:9px;">${t.capacity}P</span>
            </div>
            <span style="font-size:0.8rem; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
              ${t.guestName ? esc(t.guestName) : "Available"}
            </span>
            <span class="mono-xs ${minMet ? "accent-absinthe" : t.status === "SEATED" ? "accent-crimson" : t.status === "RESERVED" ? "accent-amber" : "muted"}" style="font-size:9px;">
              ${t.currentSpend > 0 ? php(t.currentSpend) : t.status}
            </span>
          </button>
        `;
      })
      .join("");
  });

  renderTableInspector();
}

function selectTableNode(code) {
  uiState.selectedTableCode = code;
  renderFloorPlan();
}

function renderTableInspector() {
  const st = Store.getState();
  const t = st.tables.find((x) => x.code === uiState.selectedTableCode) || st.tables[0];
  if (!t) return;
  const pct = Math.min(100, Math.round((t.currentSpend / Math.max(1, t.minSpend)) * 100));
  const bottleOpts = st.inventory.map((p) => `<option value="${p.id}">${esc(p.name)} (${php(p.price)})</option>`).join("");

  document.getElementById("tableInspector").innerHTML = `
    <div class="panel-head" style="margin-bottom:4px;">
      <div>
        <span class="mono-xs accent-amber">TABLE INSPECTOR // ${esc(t.zone)}</span>
        <h3 class="panel-title">Table ${esc(t.code)} &bull; ${esc(t.status)}</h3>
      </div>
      <span class="nav-badge ${pct >= 100 ? "badge-absinthe" : t.status === "SEATED" ? "badge-crimson" : "badge-amber"} mono-xs">${pct}% MIN</span>
    </div>

    <div>
      <div style="display:flex; justify-content:space-between; margin-bottom:6px;" class="mono-xs">
        <span class="muted">MIN SPEND PROGRESS</span>
        <span>${php(t.currentSpend)} / ${php(t.minSpend)}</span>
      </div>
      <div class="spend-track"><div class="spend-fill" style="width:${pct}%"></div></div>
    </div>

    <form class="control-form" onsubmit="saveTableReservation(event, '${t.code}')">
      <div class="form-field">
        <label class="mono-xs muted">GUEST NAME</label>
        <input type="text" id="tblGuest" class="cmd-input full" value="${esc(t.guestName)}" placeholder="Assign VIP guest name" required />
      </div>
      <div class="form-grid-2">
        <div class="form-field">
          <label class="mono-xs muted">PARTY SIZE</label>
          <input type="number" id="tblParty" class="cmd-input full" value="${t.partySize || t.capacity}" min="1" max="16" />
        </div>
        <div class="form-field">
          <label class="mono-xs muted">ARRIVAL</label>
          <input type="text" id="tblTime" class="cmd-input full" value="${esc(t.arrivalTime || "22:30")}" />
        </div>
      </div>

      <div class="form-field">
        <label class="mono-xs muted">PRE-CHILLED / ACTIVE BOTTLES</label>
        <div class="mono-xs muted" style="padding:8px 10px; border-radius:8px; background:#0A0909; border:1px solid var(--hairline);">
          ${t.bottles.length ? t.bottles.map((b) => esc(b)).join(" • ") : "No bottles assigned yet"}
        </div>
      </div>

      <div style="display:flex; gap:8px;">
        <select id="addBottleSelect" class="cmd-input" style="flex:1;">${bottleOpts}</select>
        <button type="button" class="btn-ghost-pill mono-xs" onclick="addBottleToTable('${t.code}')">+ BOTTLE</button>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:4px;">
        <button type="submit" class="btn-ghost-pill mono-xs">SAVE RESERVATION</button>
        <button type="button" class="btn-crimson-pill mono-xs" onclick="checkInTable('${t.code}')">CHECK IN GUEST</button>
      </div>
      <button type="button" class="btn-ghost-pill mono-xs full-btn" onclick="clearTable('${t.code}')">CLEAR TABLE (SET AVAILABLE)</button>
    </form>
  `;
}

function saveTableReservation(e, code) {
  e.preventDefault();
  const guestName = document.getElementById("tblGuest").value.trim();
  const partySize = Number(document.getElementById("tblParty").value) || 4;
  const arrivalTime = document.getElementById("tblTime").value.trim() || "22:30";
  const cur = Store.getState().tables.find((t) => t.code === code);
  Store.updateTable(code, { guestName, partySize, arrivalTime, status: cur.status === "SEATED" ? "SEATED" : "RESERVED" }, uiState.adminUser?.email);
  toast(`Table ${code} reserved for ${guestName}`);
}

function checkInTable(code) {
  const guestName = document.getElementById("tblGuest")?.value.trim() || "VIP Walk-In";
  Store.updateTable(code, { guestName, status: "SEATED" }, uiState.adminUser?.email);
  toast(`Checked in ${guestName} at Table ${code}`);
}

function addBottleToTable(code) {
  const selId = document.getElementById("addBottleSelect")?.value;
  const prod = Store.getState().inventory.find((p) => p.id === selId);
  const t = Store.getState().tables.find((x) => x.code === code);
  if (!prod || !t) return;
  Store.updateTable(
    code,
    {
      status: t.status === "AVAILABLE" ? "SEATED" : t.status,
      guestName: t.guestName || "VIP Guest",
      currentSpend: t.currentSpend + prod.price,
      bottles: [...t.bottles, `${prod.name} (${php(prod.price)})`]
    },
    uiState.adminUser?.email
  );
  toast(`Added ${prod.name} (${php(prod.price)}) to Table ${code}`);
}

function clearTable(code) {
  Store.updateTable(code, { status: "AVAILABLE", guestName: "", partySize: 0, arrivalTime: "", currentSpend: 0, bottles: [] }, uiState.adminUser?.email);
  toast(`Table ${code} cleared and marked AVAILABLE`);
}

// ============================================================================
// 7. MODULE 5: CLUB NIGHTS, DJ LINEUP & LIVE STOREFRONT CONTROLS
// ============================================================================
function renderLineupAndControls() {
  const st = Store.getState();
  document.getElementById("eventsList").innerHTML = st.events
    .map(
      (ev) => `
      <div class="event-admin-card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <strong class="mono-xs accent-amber">${esc(ev.date)} &bull; ${esc(ev.doorTime)}</strong>
          ${ev.featured ? `<span class="nav-badge badge-absinthe mono-xs">FEATURED</span>` : ""}
        </div>
        <div style="font-weight:700; font-size:1rem;">${esc(ev.title)} — ${esc(ev.djName)}</div>
        <div class="muted" style="font-size:0.84rem;">${esc(ev.description)}</div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding-top:6px;">
          <span class="mono-xs">MIN SPEND: ${php(ev.minSpend)}</span>
          <div style="display:flex; gap:8px;">
            <button type="button" class="btn-ghost-pill mono-xs" onclick="openEventModal('${ev.id}')">EDIT</button>
            <button type="button" class="btn-ghost-pill mono-xs" style="color:#FF8A9B;" onclick="deleteClubEvent('${ev.id}')">DELETE</button>
          </div>
        </div>
      </div>
    `
    )
    .join("");

  // Populate Live Storefront Controls
  const s = st.settings;
  document.getElementById("ctrlHeaderBanner").value = s.headerBanner;
  document.getElementById("ctrlMarquee").value = s.marqueeText;
  const cutBtn = document.getElementById("ctrlCutsceneBtn");
  const cutLbl = document.getElementById("ctrlCutsceneLabel");
  cutBtn.classList.toggle("active", s.cutsceneMode === "ENABLED");
  cutBtn.textContent = s.cutsceneMode === "ENABLED" ? "ENABLED" : "FAST FADE";
  cutLbl.textContent = s.cutsceneMode === "ENABLED" ? "ENABLED (FULL 4-ACT INTRO)" : "FAST FADE (0.5S SETTLE)";

  const delBtn = document.getElementById("ctrlDeliveryBtn");
  const delLbl = document.getElementById("ctrlDeliveryLabel");
  delBtn.classList.toggle("active", s.acceptingDeliveries);
  delBtn.textContent = s.acceptingDeliveries ? "OPEN" : "PAUSED";
  delLbl.textContent = s.acceptingDeliveries ? "ACCEPTING 60-MIN DELIVERIES" : "ONLINE DELIVERIES PAUSED";
}

function toggleCutsceneSetting() {
  const next = Store.getState().settings.cutsceneMode === "ENABLED" ? "FAST_FADE" : "ENABLED";
  Store.updateSettings({ cutsceneMode: next }, uiState.adminUser?.email);
  toast(`Opening Cutscene set to ${next}`);
}

function toggleDeliverySetting() {
  const next = !Store.getState().settings.acceptingDeliveries;
  Store.updateSettings({ acceptingDeliveries: next }, uiState.adminUser?.email);
  toast(next ? "Storefront 60-min delivery OPEN" : "Storefront 60-min delivery PAUSED");
}

function saveStorefrontControls(e) {
  e.preventDefault();
  Store.updateSettings(
    {
      headerBanner: document.getElementById("ctrlHeaderBanner").value.trim(),
      marqueeText: document.getElementById("ctrlMarquee").value.trim()
    },
    uiState.adminUser?.email
  );
  toast("LIVE STOREFRONT BANNER & MARQUEE UPDATED");
}

function openEventModal(id = "") {
  document.getElementById("eventForm").reset();
  const ev = id ? Store.getState().events.find((x) => x.id === id) : null;
  document.getElementById("eventModalTitle").textContent = ev ? "Edit Club Night" : "Schedule Club Night";
  document.getElementById("evId").value = ev ? ev.id : "";
  document.getElementById("evTitle").value = ev ? ev.title : "";
  document.getElementById("evDj").value = ev ? ev.djName : "";
  document.getElementById("evDate").value = ev ? ev.date : "";
  document.getElementById("evTime").value = ev ? ev.doorTime : "22:00 – 04:00";
  document.getElementById("evMin").value = ev ? ev.minSpend : 22330;
  document.getElementById("evDesc").value = ev ? ev.description : "";
  document.getElementById("evFeatured").checked = ev ? ev.featured : true;
  document.getElementById("eventModal").classList.remove("hidden");
}

function closeEventModal() {
  document.getElementById("eventModal").classList.add("hidden");
}

function handleEventSubmit(e) {
  e.preventDefault();
  Store.upsertEvent(
    {
      id: document.getElementById("evId").value || undefined,
      title: document.getElementById("evTitle").value.trim(),
      djName: document.getElementById("evDj").value.trim(),
      date: document.getElementById("evDate").value.trim(),
      doorTime: document.getElementById("evTime").value.trim(),
      minSpend: Number(document.getElementById("evMin").value),
      description: document.getElementById("evDesc").value.trim(),
      featured: document.getElementById("evFeatured").checked
    },
    uiState.adminUser?.email
  );
  closeEventModal();
  toast("Club lineup updated");
}

function deleteClubEvent(id) {
  Store.deleteEvent(id, uiState.adminUser?.email);
  toast("Club night removed");
}

// ============================================================================
// 8. MODULE 6: GOOGLE KEYHOLDERS & VIP MEMBER CRM
// ============================================================================
function renderMembers() {
  const st = Store.getState();
  const q = (document.getElementById("crmSearchInput")?.value || "").toLowerCase().trim();
  const list = st.members.filter(
    (m) => !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q) || m.lockerNo.toLowerCase().includes(q)
  );

  document.getElementById("membersTableBody").innerHTML = list
    .map(
      (m) => `
      <tr style="${m.suspended ? "opacity:0.52;" : ""}">
        <td>
          <div class="order-customer">
            <img src="${esc(m.avatar)}" alt="" style="width:34px; height:34px;" />
            <div>
              <strong>${esc(m.name)}</strong> ${m.verified21 ? `<span class="nav-badge badge-absinthe mono-xs" style="margin-left:4px;">21+</span>` : ""}
              <div class="mono-xs muted" style="font-size:10px;">${esc(m.email)} &bull; ${esc(m.lastLogin)}</div>
            </div>
          </div>
        </td>
        <td>
          <select class="cmd-input" style="height:30px; font-size:11px;" onchange="changeMemberTier('${m.id}', this.value)">
            <option value="GUEST" ${m.tier === "GUEST" ? "selected" : ""}>GUEST</option>
            <option value="KEYHOLDER" ${m.tier === "KEYHOLDER" ? "selected" : ""}>KEYHOLDER</option>
            <option value="BLACK CARD" ${m.tier === "BLACK CARD" ? "selected" : ""}>BLACK CARD</option>
          </select>
        </td>
        <td>
          <input type="text" class="inline-price-input" style="width:116px;" value="${esc(m.lockerNo)}"
            onchange="assignMemberLocker('${m.id}', this.value)" aria-label="Locker number for ${esc(m.name)}" />
        </td>
        <td class="mono-num">${m.ordersCount}</td>
        <td class="mono-num accent-amber">${php(m.lifetimeSpend)}</td>
        <td>
          <button type="button" class="btn-ghost-pill mono-xs" style="${m.suspended ? "color:#C7FF4E;" : "color:#FF8A9B;"}"
            onclick="toggleMemberSuspend('${m.id}', ${!m.suspended})">
            ${m.suspended ? "RESTORE" : "SUSPEND"}
          </button>
        </td>
      </tr>
    `
    )
    .join("");
}

function changeMemberTier(id, tier) {
  Store.updateMember(id, { tier }, uiState.adminUser?.email);
  toast(`Member tier updated to ${tier}`);
}

function assignMemberLocker(id, lockerNo) {
  Store.updateMember(id, { lockerNo: lockerNo.trim() || "UNASSIGNED" }, uiState.adminUser?.email);
  toast(`Assigned ${lockerNo}`);
}

function toggleMemberSuspend(id, suspended) {
  Store.updateMember(id, { suspended }, uiState.adminUser?.email);
  toast(suspended ? "Member access suspended" : "Member access restored");
}

// ============================================================================
// 9. MODULE 7: AUDIT LOGS, PRICING RULES & 1-CLICK CSV EXPORTS
// ============================================================================
function renderAuditAndPricing() {
  const st = Store.getState();
  const s = st.settings;
  document.getElementById("ruleFreeThreshold").value = s.freeDeliveryThreshold;
  document.getElementById("ruleDeliveryFee").value = s.deliveryFee;
  document.getElementById("ruleVipMin").value = s.vipTableMin;
  document.getElementById("payGcash").checked = s.payments.gcash;
  document.getElementById("payCard").checked = s.payments.card;
  document.getElementById("payCod").checked = s.payments.cod;

  const logs = st.auditLogs.filter((l) => uiState.auditFilter === "ALL" || l.category === uiState.auditFilter);
  document.getElementById("auditLogList").innerHTML = logs
    .map(
      (l) => `
      <div class="activity-row">
        <span class="mono-xs muted">${esc(l.time)}</span>
        <span class="nav-badge mono-xs">${esc(l.category)}</span>
        <span><strong>${esc(l.action)}</strong> <span class="mono-xs accent-amber">(${esc(l.actor)})</span> &mdash; <span class="muted">${esc(l.details)}</span></span>
      </div>
    `
    )
    .join("");
}

function setAuditFilter(cat) {
  uiState.auditFilter = cat;
  document.querySelectorAll("#auditFilterBar .filter-pill").forEach((b) => b.classList.toggle("active", b.dataset.audit === cat));
  renderAuditAndPricing();
}

function savePricingRules(e) {
  e.preventDefault();
  Store.updateSettings(
    {
      freeDeliveryThreshold: Number(document.getElementById("ruleFreeThreshold").value),
      deliveryFee: Number(document.getElementById("ruleDeliveryFee").value),
      vipTableMin: Number(document.getElementById("ruleVipMin").value),
      payments: {
        gcash: document.getElementById("payGcash").checked,
        card: document.getElementById("payCard").checked,
        cod: document.getElementById("payCod").checked
      }
    },
    uiState.adminUser?.email
  );
  toast("GLOBAL PHP FINANCIAL RULES SAVED & SYNCED");
}

function exportCSV(kind) {
  const st = Store.getState();
  let rows = [];
  let filename = "rouge-export.csv";

  if (kind === "sales") {
    filename = "rouge-php-sales-report.csv";
    rows = [
      ["Order ID", "Time", "Customer", "Email", "Fulfillment", "Destination", "Payment", "Pay Status", "Stage", "Total PHP"],
      ...st.orders.map((o) => [o.id, o.createdAt, o.customerName, o.customerEmail, o.fulfillment, o.destination, o.paymentMethod, o.paymentStatus, o.status, o.total])
    ];
  } else if (kind === "inventory") {
    filename = "rouge-vault-inventory-php.csv";
    rows = [
      ["SKU", "Drink Name", "Category", "Price PHP", "ABV", "Volume", "Stock", "Visible", "Sales Tonight"],
      ...st.inventory.map((p) => [p.sku, p.name, p.category, p.price, p.abv, p.volume, p.stock, p.visible ? "VISIBLE" : "SOLD OUT", p.salesTonight])
    ];
  } else {
    filename = "rouge-vip-keyholders.csv";
    rows = [
      ["Name", "Email", "21+ Verified", "Tier", "Locker", "Orders", "Lifetime Spend PHP", "Status"],
      ...st.members.map((m) => [m.name, m.email, m.verified21 ? "YES" : "NO", m.tier, m.lockerNo, m.ordersCount, m.lifetimeSpend, m.suspended ? "SUSPENDED" : "ACTIVE"])
    ];
  }

  const csv = "\uFEFF" + rows.map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(`EXPORTED ${filename.toUpperCase()}`);
}

// ============================================================================
// 10. NOTIFICATION DRAWER & ⌘K COMMAND PALETTE
// ============================================================================
function toggleNotifDrawer(open) {
  const drawer = document.getElementById("notifDrawer");
  drawer.classList.toggle("open", open);
  drawer.setAttribute("aria-hidden", String(!open));
  if (open) renderNotifDrawer();
}

function renderNotifDrawer() {
  const list = Store.getState().notifications;
  document.getElementById("notifDrawerList").innerHTML = list
    .map(
      (n) => `
      <div class="event-admin-card" style="${n.unread ? "border-left:3px solid var(--crimson);" : ""}">
        <div style="display:flex; justify-content:space-between;">
          <span class="nav-badge ${n.type === "STOCK" ? "badge-crimson" : n.type === "ORDER" ? "badge-amber" : "badge-absinthe"} mono-xs">${esc(n.type)}</span>
          <span class="mono-xs muted">${esc(n.time)}</span>
        </div>
        <div style="font-size:0.86rem;">${esc(n.text)}</div>
      </div>
    `
    )
    .join("");
}

function markNotificationsRead() {
  Store.markAllNotificationsRead();
  renderNotifDrawer();
  toast("All notifications marked read");
}

function openCmdPalette() {
  document.getElementById("cmdPalette").classList.remove("hidden");
  const inp = document.getElementById("cmdPaletteInput");
  inp.value = "";
  renderCmdPaletteResults();
  setTimeout(() => inp.focus(), 40);
}

function closeCmdPalette() {
  document.getElementById("cmdPalette").classList.add("hidden");
}

function renderCmdPaletteResults() {
  const q = (document.getElementById("cmdPaletteInput")?.value || "").toLowerCase().trim();
  const st = Store.getState();
  const items = [
    { label: "01 — Tonight's Pulse Overview", tag: "MODULE", fn: () => switchModule("overview") },
    { label: "02 — Live Order Dispatch", tag: "MODULE", fn: () => switchModule("dispatch") },
    { label: "03 — Vault Inventory CRUD", tag: "MODULE", fn: () => switchModule("inventory") },
    { label: "04 — VIP Club Floor Plan", tag: "MODULE", fn: () => switchModule("floor") },
    { label: "05 — Club Nights & Storefront Sync", tag: "MODULE", fn: () => switchModule("lineup") },
    { label: "06 — Google Keyholders CRM", tag: "MODULE", fn: () => switchModule("crm") },
    { label: "07 — Audit Logs & CSV Exports", tag: "MODULE", fn: () => switchModule("audit") },
    ...st.orders.map((o) => ({ label: `Order #${o.id} — ${o.customerName} (${php(o.total)})`, tag: o.status, fn: () => { switchModule("dispatch"); openOrderDrawer(o.id); } })),
    ...st.tables.map((t) => ({ label: `Table ${t.code} (${t.zone}) — ${t.guestName || "Available"}`, tag: t.status, fn: () => { uiState.selectedTableCode = t.code; switchModule("floor"); } })),
    ...st.inventory.map((p) => ({ label: `${p.name} — ${php(p.price)} (${p.stock} left)`, tag: p.sku, fn: () => { switchModule("inventory"); openDrinkModal(p.id); } }))
  ].filter((i) => !q || i.label.toLowerCase().includes(q) || i.tag.toLowerCase().includes(q));

  const container = document.getElementById("cmdPaletteResults");
  window._paletteActions = items.slice(0, 12);
  container.innerHTML = window._paletteActions
    .map(
      (it, idx) => `
      <button type="button" class="palette-item" onclick="runPaletteAction(${idx})">
        <span>${esc(it.label)}</span>
        <span class="nav-badge mono-xs">${esc(it.tag)}</span>
      </button>
    `
    )
    .join("");
}

function runPaletteAction(idx) {
  closeCmdPalette();
  window._paletteActions?.[idx]?.fn();
}

// ============================================================================
// 11. UTILITIES & BOOTSTRAP
// ============================================================================
function toast(msg) {
  const stack = document.getElementById("adminToasts");
  if (!stack) return;
  const el = document.createElement("div");
  el.className = "toast-item";
  el.textContent = msg;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 3600);
}

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderAll() {
  if (!uiState.adminUser) return;
  renderTopBarAndBadges();
  renderOverview();
  renderDispatch();
  renderInventory();
  renderFloorPlan();
  renderLineupAndControls();
  renderMembers();
  renderAuditAndPricing();
}

document.addEventListener("DOMContentLoaded", () => {
  // Bind flavor slider readouts & color hex picker
  ["Smoky", "Bitter", "Citrus", "Botanical"].forEach((k) => {
    const inp = document.getElementById(`sl${k}`);
    if (inp) inp.addEventListener("input", () => (document.getElementById(`sl${k}Val`).textContent = inp.value));
  });
  const glowInp = document.getElementById("drinkGlow");
  if (glowInp) glowInp.addEventListener("input", () => (document.getElementById("drinkGlowHex").textContent = glowInp.value.toUpperCase()));

  // Global keyboard shortcuts (⌘K / Ctrl+K & ESC)
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      if (uiState.adminUser) {
        e.preventDefault();
        openCmdPalette();
      }
    }
    if (e.key === "Escape") {
      closeCmdPalette();
      closeDrinkModal();
      closeEventModal();
      closeOrderDrawer();
      toggleNotifDrawer(false);
      toggleMobileSidebar(false);
    }
  });

  Store.subscribe(() => renderAll());
  initAdminAuth();
});
