// ============================================================================
// ROUGE — IN-CLUB TABLE ORDERING STORE (CASH AT TABLE ONLY)
// 4-Table Supabase Sync: profiles, products, orders, order_items
// Strict Supabase Writes on Production • Zero Silent Fallbacks • Live Admin Realtime
// Currency: 100% Real-Money Philippine Peso (₱ PHP)
// ============================================================================

(() => {
  const STORE_KEY = "rouge_inclub_table_v5";
  const LEGACY_KEYS = ["rouge_inclub_table_v4", "rouge_inclub_table_v3", "rouge_store_v1"];
  const ADMIN_EMAILS = ["fredthomasmandaya123@gmail.com"];
  const STATUS_CYCLE = ["Pending", "Preparing", "Served & Paid"];
  const TABLE_OPTIONS = [
    "Table 1", "Table 2", "Table 3", "Table 4",
    "Table 5", "Table 6", "Table 7", "Table 8",
    "Table 9", "Table 10", "Table 11", "Table 12",
    "Bar Counter"
  ];
  const IS_LOCAL_HOST = ["localhost", "127.0.0.1"].includes(window.location.hostname);

  const phpFormatter = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0
  });

  function formatPHP(amount) {
    return phpFormatter.format(Math.round(Number(amount) || 0));
  }

  function formatTableBadge(tableNumber) {
    const raw = String(tableNumber || "Bar Counter").trim();
    const m = raw.match(/^table\s*(\d+)$/i);
    if (m) return `TABLE ${String(m[1]).padStart(2, "0")}`;
    return raw.toUpperCase();
  }

  function formatTableDisplay(tableNumber) {
    const raw = String(tableNumber || "Bar Counter").trim();
    const m = raw.match(/^table\s*(\d+)$/i);
    if (m) return `Table ${String(m[1]).padStart(2, "0")}`;
    return raw;
  }

  function isAdminEmail(email) {
    return ADMIN_EMAILS.includes(String(email || "").toLowerCase().trim());
  }

  function isAdminUser(user) {
    if (!user) return false;
    return user.role === "admin" || isAdminEmail(user.email);
  }

  function isUuid(val) {
    return (
      typeof val === "string" &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val)
    );
  }

  function isOrderActive(order) {
    const s = String(order?.status || "Pending").toLowerCase().trim();
    return s === "pending" || s === "preparing";
  }

  function defaultLocalProducts() {
    return [
      {
        id: "beer-01",
        name: "Rouge Gold Lager",
        specs: "4.8% ABV • 330ML BOTTLE",
        price_php: 385,
        stock: 24,
        image_url: "./Image_Websites_Assets/vinyl-gold-disc.jpg",
        is_available: true
      },
      {
        id: "beer-02",
        name: "Obsidian Draft Craft Beer",
        specs: "5.2% ABV • 500ML DRAFT",
        price_php: 415,
        stock: 20,
        image_url: "./Image_Websites_Assets/chilled-ice-bucket.jpg",
        is_available: true
      },
      {
        id: "beer-03",
        name: "Midnight Hazy Citrus IPA",
        specs: "6.4% ABV • 500ML PINT",
        price_php: 450,
        stock: 16,
        image_url: "./Image_Websites_Assets/quadro-whisky.jpg",
        is_available: true
      },
      {
        id: "beer-04",
        name: "Crimson Velvet Red Ale",
        specs: "5.6% ABV • 500ML DRAFT",
        price_php: 480,
        stock: 14,
        image_url: "./Image_Websites_Assets/cosmopolitan.jpg",
        is_available: true
      },
      {
        id: "beer-05",
        name: "Obsidian Nitro Stout",
        specs: "6.8% ABV • 440ML NITRO",
        price_php: 525,
        stock: 4,
        image_url: "./Image_Websites_Assets/crimson-table-toast.jpg",
        is_available: true
      },
      {
        id: "beer-06",
        name: "Chilled 6-Bottle Ice Bucket",
        specs: "5.0% ABV • 6×330ML ICE",
        price_php: 1980,
        stock: 3,
        image_url: "./Image_Websites_Assets/vinyl-tray-cocktails.jpg",
        is_available: true
      }
    ];
  }

  function defaultLocalSeedData() {
    const now = Date.now();
    return {
      nextOrderNum: 14,
      products: defaultLocalProducts(),
      orders: [
        {
          id: "ord-013",
          order_code: "#RG-013",
          user_id: "seed-marco",
          customer_name: "Marco Soriano",
          customer_email: "marco.soriano@gmail.com",
          table_number: "Table 3",
          payment_method: "Cash at Table",
          total_php: 1295,
          status: "Pending",
          created_at: new Date(now - 1000 * 60 * 7).toISOString(),
          items: [
            { product_id: "beer-01", name: "Rouge Gold Lager", quantity: 2, price_php: 385 },
            { product_id: "beer-05", name: "Obsidian Nitro Stout", quantity: 1, price_php: 525 }
          ]
        },
        {
          id: "ord-011",
          order_code: "#RG-011",
          user_id: "seed-camille",
          customer_name: "Camille Reyes",
          customer_email: "camille.reyes@gmail.com",
          table_number: "Bar Counter",
          payment_method: "Cash at Table",
          total_php: 960,
          status: "Served & Paid",
          created_at: new Date(now - 1000 * 60 * 52).toISOString(),
          items: [
            { product_id: "beer-04", name: "Crimson Velvet Red Ale", quantity: 2, price_php: 480 }
          ]
        }
      ]
    };
  }

  // Purge legacy localStorage demo keys on production so stale demo orders never appear
  if (!IS_LOCAL_HOST) {
    try {
      LEGACY_KEYS.concat([STORE_KEY]).forEach((k) => localStorage.removeItem(k));
    } catch {}
  }

  let data = null;
  let productsLoaded = IS_LOCAL_HOST;
  let activeAuthUser = null;
  let realtimeChannel = null;
  const seenRealtimeOrderIds = new Set();
  const listeners = new Set();

  function emit() {
    listeners.forEach((fn) => {
      try {
        fn(data);
      } catch (err) {
        console.warn("[RougeStore listener]", err);
      }
    });
  }

  function saveStore(next, notify = true) {
    data = next;
    // Production never persists fake/cached orders to localStorage — Supabase is the single source of truth.
    if (IS_LOCAL_HOST) {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(data));
      } catch {}
    }
    if (notify) emit();
  }

  function loadStore() {
    // Production starts with empty products (until Supabase UUID rows load) and ZERO fake orders
    if (!IS_LOCAL_HOST) {
      return {
        nextOrderNum: 100,
        products: [],
        orders: []
      };
    }

    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.orders)) {
          if (!parsed.nextOrderNum) parsed.nextOrderNum = parsed.orders.length + 14;
          return parsed;
        }
      }
    } catch {}

    const fresh = defaultLocalSeedData();
    saveStore(fresh, false);
    return fresh;
  }

  data = loadStore();

  if (IS_LOCAL_HOST) {
    window.addEventListener("storage", (e) => {
      if (e.key === STORE_KEY && e.newValue) {
        try {
          data = JSON.parse(e.newValue);
          emit();
        } catch {}
      }
    });
  }

  function generateOrderCode() {
    if (IS_LOCAL_HOST) {
      const num = data.nextOrderNum || 14;
      data.nextOrderNum = num + 1;
      return "#RG-" + String(num).padStart(3, "0");
    }
    // Collision-safe bar code across concurrent devices (e.g., #RG-4829)
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `#RG-${rand}`;
  }

  function mapSupabaseOrderRow(o) {
    const productMap = new Map(data.products.map((p) => [p.id, p.name]));
    return {
      id: o.id,
      order_code: o.order_code || `#RG-${String(o.id).slice(0, 4).toUpperCase()}`,
      user_id: o.user_id,
      customer_name: o.customer_name || "ROUGE Guest",
      table_number: o.table_number || "Bar Counter",
      payment_method: o.payment_method || "Cash at Table",
      total_php: Math.max(0, Math.round(Number(o.total_php) || 0)),
      status: o.status || "Pending",
      created_at: o.created_at || new Date().toISOString(),
      items: (o.order_items || []).map((it) => ({
        product_id: it.product_id,
        name: it.products?.name || productMap.get(it.product_id) || "Craft Beer",
        quantity: Math.max(1, Math.round(Number(it.quantity) || 1)),
        price_php: Math.max(0, Math.round(Number(it.price_php) || 0))
      }))
    };
  }

  // Safe profile upsert right on Google sign-in AND before placing an order so orders.user_id FK NEVER fails
  async function ensureProfile(user) {
    const sb = window.supabaseClient;
    if (!sb || !user || !isUuid(user.id)) return user?.role || "customer";

    const cleanName =
      user.name ||
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      (user.email ? user.email.split("@")[0] : "ROUGE Guest");

    try {
      const { error: upsertErr } = await sb.from("profiles").upsert(
        {
          id: user.id,
          email: user.email || null,
          full_name: cleanName,
          avatar_url: user.avatar || user.user_metadata?.avatar_url || null
        },
        { onConflict: "id" }
      );

      if (upsertErr) {
        console.error("[ROUGE ensureProfile upsert]", upsertErr.code, upsertErr.message);
      }

      const { data: row, error: selErr } = await sb
        .from("profiles")
        .select("id, role")
        .eq("id", user.id)
        .maybeSingle();

      if (selErr) {
        console.error("[ROUGE ensureProfile select]", selErr.code, selErr.message);
      }

      return row?.role === "admin" || isAdminEmail(user.email) ? "admin" : "customer";
    } catch (err) {
      console.error("[ROUGE ensureProfile]", err);
      return isAdminEmail(user.email) ? "admin" : "customer";
    }
  }

  // Always load real Postgres UUID products from Supabase public.products
  async function syncProductsFromSupabase() {
    const sb = window.supabaseClient;
    if (!sb) {
      productsLoaded = true;
      emit();
      return data.products;
    }

    try {
      const { data: remoteProducts, error } = await sb
        .from("products")
        .select("id, name, category, specs, price_php, stock, image_url, is_available, created_at")
        .eq("category", "Beer")
        .order("price_php", { ascending: true });

      if (error) {
        console.error("[ROUGE syncProducts]", error.code, error.message);
        productsLoaded = true;
        emit();
        return data.products;
      }

      if (Array.isArray(remoteProducts) && remoteProducts.length > 0) {
        data.products = remoteProducts.map((p) => ({
          id: p.id,
          name: p.name,
          specs: p.specs || "5.0% ABV • 500ML DRAFT",
          price_php: Math.max(0, Math.round(Number(p.price_php) || 0)),
          stock: Math.max(0, Math.round(Number(p.stock) || 0)),
          image_url: p.image_url || "./Image_Websites_Assets/chilled-ice-bucket.jpg",
          is_available: p.is_available !== false
        }));
      }
      productsLoaded = true;
      saveStore(data, true);
      return data.products;
    } catch (err) {
      console.error("[ROUGE syncProducts]", err);
      productsLoaded = true;
      emit();
      return data.products;
    }
  }

  // QUERY 1: CUSTOMER STOREFRONT ("My Orders") — strictly filtered by user_id
  async function fetchOrdersForCustomer(userId) {
    const sb = window.supabaseClient;
    if (!userId) {
      if (!IS_LOCAL_HOST) {
        data.orders = [];
        saveStore(data, true);
      }
      return [];
    }
    if (!sb || !isUuid(userId)) {
      return data.orders.filter((o) => o.user_id === userId);
    }

    const { data: rows, error } = await sb
      .from("orders")
      .select("*, order_items(*, products(name))")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      console.error("[ROUGE fetchOrdersForCustomer]", error.code, error.message);
      throw new Error(error.message);
    }

    data.orders = (rows || []).map(mapSupabaseOrderRow);
    data.orders.forEach((o) => seenRealtimeOrderIds.add(o.id));
    saveStore(data, true);
    return data.orders;
  }

  // QUERY 2: ADMIN DASHBOARD (#rougeAdminRoot) — ALL users' orders, NO .eq('user_id', ...) filter!
  async function fetchAllOrdersForAdmin() {
    const sb = window.supabaseClient;
    let actor =
      activeAuthUser ||
      (typeof window.getRougeCurrentUser === "function" ? window.getRougeCurrentUser() : null);

    // Check live Supabase session directly in case Admin opened before activeAuthUser settled
    if (sb && (!actor || !isUuid(actor.id))) {
      try {
        const { data: sessData } = await sb.auth.getSession();
        const su = sessData?.session?.user;
        if (su && (su.app_metadata?.role === "admin" || isAdminEmail(su.email))) {
          actor = { id: su.id, email: su.email, role: "admin" };
          activeAuthUser = actor;
        }
      } catch {}
    }

    if (!isAdminUser(actor)) {
      return [];
    }

    if (!sb || !isUuid(actor?.id)) {
      emit();
      return data.orders;
    }

    const { data: rows, error } = await sb
      .from("orders")
      .select("*, order_items(*, products(name))")
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      console.error("[ROUGE fetchAllOrdersForAdmin]", error.code, error.message);
      throw new Error(error.message);
    }

    data.orders = (rows || []).map(mapSupabaseOrderRow);
    data.orders.forEach((o) => seenRealtimeOrderIds.add(o.id));
    saveStore(data, true);
    return data.orders;
  }

  async function syncOrdersFromSupabase(user = activeAuthUser) {
    activeAuthUser = user || null;
    if (!user) {
      if (!IS_LOCAL_HOST) {
        data.orders = [];
        saveStore(data, true);
      }
      return [];
    }

    try {
      if (isAdminUser(user)) {
        return await fetchAllOrdersForAdmin();
      }
      return await fetchOrdersForCustomer(user.id);
    } catch (err) {
      console.error("[ROUGE syncOrdersFromSupabase]", err);
      return data.orders;
    }
  }

  async function syncFromSupabase(user = activeAuthUser) {
    await syncProductsFromSupabase();
    if (user) {
      await syncOrdersFromSupabase(user);
    } else if (!IS_LOCAL_HOST) {
      data.orders = [];
      emit();
    }
  }

  function stopRealtimeSync() {
    const sb = window.supabaseClient;
    if (sb && realtimeChannel) {
      try {
        sb.removeChannel(realtimeChannel);
      } catch {}
    }
    realtimeChannel = null;
  }

  // Live Supabase Realtime: when ANY customer inserts an order, pop it up live on Admin + toast!
  function startRealtimeSync(user) {
    activeAuthUser = user || null;
    stopRealtimeSync();
    const sb = window.supabaseClient;
    if (!sb || typeof sb.channel !== "function") return;

    let refreshTimer = null;
    const scheduleRefresh = (includeOrders) => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        syncProductsFromSupabase();
        if (includeOrders && activeAuthUser && isUuid(activeAuthUser.id)) {
          syncOrdersFromSupabase(activeAuthUser);
        }
      }, 220);
    };

    try {
      realtimeChannel = sb
        .channel("rouge-live-sync")
        .on("postgres_changes", { event: "*", schema: "public", table: "products" }, () => {
          scheduleRefresh(false);
        })
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, (payload) => {
          const newOrder = payload?.new;
          const isNewUnseen = newOrder?.id && !seenRealtimeOrderIds.has(newOrder.id);
          if (newOrder?.id) seenRealtimeOrderIds.add(newOrder.id);

          // Wait slightly so the customer's follow-up order_items INSERT has committed before fetching join
          setTimeout(async () => {
            if (activeAuthUser && isUuid(activeAuthUser.id)) {
              await syncOrdersFromSupabase(activeAuthUser);
              await syncProductsFromSupabase();
              if (isAdminUser(activeAuthUser) && isNewUnseen && typeof window.showRougeToast === "function") {
                const tbl = formatTableBadge(newOrder.table_number);
                const amt = formatPHP(newOrder.total_php);
                window.showRougeToast(`NEW ORDER • ${tbl} • ${amt}`, "new-order");
              }
            }
          }, 450);
        })
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "orders" }, () => {
          scheduleRefresh(true);
        })
        .on("postgres_changes", { event: "DELETE", schema: "public", table: "orders" }, () => {
          scheduleRefresh(true);
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "order_items" }, () => {
          scheduleRefresh(true);
        })
        .subscribe();
    } catch (err) {
      console.error("[ROUGE realtime]", err);
    }
  }

  function clearUserOrders() {
    activeAuthUser = null;
    seenRealtimeOrderIds.clear();
    stopRealtimeSync();
    if (!IS_LOCAL_HOST) {
      data.orders = [];
    }
    emit();
  }

  window.RougeStore = {
    IS_LOCAL_HOST,
    ADMIN_EMAILS,
    STATUS_CYCLE,
    TABLE_OPTIONS,
    formatPHP,
    formatTableBadge,
    formatTableDisplay,
    isAdminEmail,
    isAdminUser,
    isOrderActive,
    isUuid,
    isLiveSupabaseUser: (u) => Boolean(u && isUuid(u.id) && window.supabaseClient),
    isProductsLoaded: () => productsLoaded,
    getState: () => data,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    ensureProfile,
    syncFromSupabase,
    syncProductsFromSupabase,
    syncOrdersFromSupabase,
    fetchOrdersForCustomer,
    fetchAllOrdersForAdmin,
    startRealtimeSync,
    stopRealtimeSync,
    clearUserOrders,

    // --- PRODUCTS CRUD (Table: public.products) ---
    async upsertProduct(input) {
      const clean = {
        id: input.id || "beer-" + Date.now(),
        name: String(input.name || "Untitled Beer").trim(),
        specs: String(input.specs || "5.0% ABV • 500ML DRAFT").trim(),
        price_php: Math.max(0, Math.round(Number(input.price_php) || 0)),
        stock: Math.max(0, Math.round(Number(input.stock) || 0)),
        image_url: String(input.image_url || "./Image_Websites_Assets/chilled-ice-bucket.jpg").trim(),
        is_available: input.is_available !== false && Math.max(0, Math.round(Number(input.stock) || 0)) > 0
      };

      const sb = window.supabaseClient;
      if (sb && (!IS_LOCAL_HOST || (activeAuthUser && isUuid(activeAuthUser.id)))) {
        const payload = {
          name: clean.name,
          category: "Beer",
          specs: clean.specs,
          price_php: clean.price_php,
          stock: clean.stock,
          image_url: clean.image_url,
          is_available: clean.is_available
        };
        if (isUuid(clean.id)) {
          const { error } = await sb.from("products").update(payload).eq("id", clean.id);
          if (error) {
            console.error("[ROUGE upsertProduct update]", error.code, error.message);
            throw new Error(error.message);
          }
        } else {
          const { data: inserted, error } = await sb
            .from("products")
            .insert(payload)
            .select("id")
            .single();
          if (error) {
            console.error("[ROUGE upsertProduct insert]", error.code, error.message);
            throw new Error(error.message);
          }
          if (inserted?.id) clean.id = inserted.id;
        }
      }

      const idx = data.products.findIndex((p) => p.id === clean.id);
      if (idx >= 0) {
        data.products[idx] = { ...data.products[idx], ...clean };
      } else {
        data.products.unshift(clean);
      }
      saveStore(data, true);
      return clean;
    },

    async adjustStock(productId, delta) {
      const p = data.products.find((item) => item.id === productId);
      if (!p) return null;
      const nextStock = Math.max(0, (Number(p.stock) || 0) + delta);
      const nextAvail = nextStock === 0 ? false : delta > 0 ? true : p.is_available;

      const sb = window.supabaseClient;
      if (sb && isUuid(p.id) && (!IS_LOCAL_HOST || (activeAuthUser && isUuid(activeAuthUser.id)))) {
        const { error } = await sb
          .from("products")
          .update({ stock: nextStock, is_available: nextAvail })
          .eq("id", p.id);
        if (error) {
          console.error("[ROUGE adjustStock]", error.code, error.message);
          throw new Error(error.message);
        }
      }

      p.stock = nextStock;
      p.is_available = nextAvail;
      saveStore(data, true);
      return p;
    },

    async deleteProduct(productId) {
      const sb = window.supabaseClient;
      if (sb && isUuid(productId) && (!IS_LOCAL_HOST || (activeAuthUser && isUuid(activeAuthUser.id)))) {
        const { error } = await sb.from("products").delete().eq("id", productId);
        if (error) {
          if (error.code === "23503") {
            const { error: archErr } = await sb
              .from("products")
              .update({ is_available: false, stock: 0 })
              .eq("id", productId);
            if (archErr) {
              console.error("[ROUGE archiveProduct]", archErr.code, archErr.message);
              throw new Error(archErr.message);
            }
          } else {
            console.error("[ROUGE deleteProduct]", error.code, error.message);
            throw new Error(error.message);
          }
        }
      }

      data.products = data.products.filter((p) => p.id !== productId);
      saveStore(data, true);
    },

    // --- IN-CLUB TABLE ORDERS (STRICT SUPABASE WRITE ON PRODUCTION — ZERO SILENT FALLBACK) ---
    async placeOrder({ user, customerName, tableNumber, cartItems }) {
      if (!user || !user.id) {
        throw new Error("Please sign in with Google before placing an order.");
      }

      const sb = window.supabaseClient;
      const mustUseSupabase = !IS_LOCAL_HOST || Boolean(sb && isUuid(user.id));

      if (mustUseSupabase) {
        if (!sb) {
          throw new Error("Database connection unavailable. Please refresh and try again.");
        }

        // Verify live Supabase session so auth.uid() matches user_id
        const { data: sessionData, error: sessErr } = await sb.auth.getSession();
        const liveSessionUser = sessionData?.session?.user;
        if (sessErr || !liveSessionUser || !isUuid(liveSessionUser.id)) {
          console.error("[ROUGE placeOrder session]", sessErr?.code, sessErr?.message);
          throw new Error("Your Google session expired. Please sign in again to place your order.");
        }

        // Guarantee real Postgres UUID products are loaded before building order_items
        if (!data.products.length || data.products.some((p) => !isUuid(p.id))) {
          await syncProductsFromSupabase();
        }

        const resolvedItems = (cartItems || []).map((ci) => {
          let prod = data.products.find((p) => p.id === ci.product_id && isUuid(p.id));
          if (!prod && ci.name) {
            prod = data.products.find(
              (p) => p.name.toLowerCase() === String(ci.name).toLowerCase() && isUuid(p.id)
            );
          }
          if (!prod || !isUuid(prod.id)) {
            throw new Error(`Could not match "${ci.name || "selected beer"}" in live menu. Please refresh.`);
          }
          const qty = Math.max(1, Math.round(Number(ci.quantity) || 1));
          if (!prod.is_available || prod.stock <= 0) {
            throw new Error(`${prod.name} is currently sold out.`);
          }
          if (qty > prod.stock) {
            throw new Error(`Only ${prod.stock} left in stock for ${prod.name}.`);
          }
          return {
            product_id: prod.id,
            name: prod.name,
            quantity: qty,
            price_php: prod.price_php
          };
        });

        if (!resolvedItems.length) {
          throw new Error("Your cart is empty.");
        }

        const total_php = resolvedItems.reduce((sum, it) => sum + it.price_php * it.quantity, 0);
        const cleanCustomer = String(
          customerName ||
            liveSessionUser.user_metadata?.full_name ||
            liveSessionUser.user_metadata?.name ||
            user.name ||
            (liveSessionUser.email ? liveSessionUser.email.split("@")[0] : "ROUGE Guest")
        ).trim();
        const cleanTable = String(tableNumber || "").trim();
        if (!cleanTable) {
          throw new Error("Please select your table before sending your order.");
        }

        // Step 1: Safe profile upsert so orders.user_id -> profiles.id FK NEVER fails
        await ensureProfile({
          id: liveSessionUser.id,
          email: liveSessionUser.email,
          name: cleanCustomer,
          avatar: liveSessionUser.user_metadata?.avatar_url || user.avatar || null
        });

        // Step 2: Insert parent row into public.orders with retry on unique order_code collision
        let insertedOrder = null;
        let lastErr = null;
        for (let attempt = 0; attempt < 4; attempt++) {
          const order_code = generateOrderCode();
          const { data: row, error: ordErr } = await sb
            .from("orders")
            .insert({
              order_code,
              user_id: liveSessionUser.id,
              customer_name: cleanCustomer,
              table_number: cleanTable,
              payment_method: "Cash at Table",
              total_php,
              status: "Pending"
            })
            .select("*")
            .single();

          if (!ordErr && row?.id) {
            insertedOrder = row;
            break;
          }
          lastErr = ordErr;
          console.error("[ROUGE placeOrder orders insert]", ordErr?.code, ordErr?.message);
          if (ordErr?.code !== "23505") break;
        }

        if (!insertedOrder) {
          throw new Error(
            lastErr?.message
              ? `Order failed (${lastErr.code || "DB"}): ${lastErr.message}`
              : "Could not save your order to the bar. Please try again."
          );
        }

        // Step 3: Insert all cart lines into public.order_items using real Postgres UUIDs
        const itemRows = resolvedItems.map((it) => ({
          order_id: insertedOrder.id,
          product_id: it.product_id,
          quantity: it.quantity,
          price_php: it.price_php
        }));

        const { error: itemsErr } = await sb.from("order_items").insert(itemRows);
        if (itemsErr) {
          console.error("[ROUGE placeOrder order_items insert]", itemsErr.code, itemsErr.message);
          throw new Error(`Order items failed (${itemsErr.code || "DB"}): ${itemsErr.message}`);
        }

        // Step 4: Deduct stock safely via SECURITY DEFINER RPC decrement_product_stock
        for (const it of resolvedItems) {
          const { error: rpcErr } = await sb.rpc("decrement_product_stock", {
            p_product_id: it.product_id,
            p_qty: it.quantity
          });
          if (rpcErr) {
            console.error("[ROUGE decrement_product_stock]", rpcErr.code, rpcErr.message);
          }
        }

        const created = {
          id: insertedOrder.id,
          order_code: insertedOrder.order_code,
          user_id: liveSessionUser.id,
          customer_name: cleanCustomer,
          customer_email: String(liveSessionUser.email || "").toLowerCase().trim(),
          table_number: cleanTable,
          payment_method: "Cash at Table",
          total_php,
          status: insertedOrder.status || "Pending",
          created_at: insertedOrder.created_at || new Date().toISOString(),
          items: resolvedItems
        };

        seenRealtimeOrderIds.add(created.id);
        resolvedItems.forEach((it) => {
          const prod = data.products.find((p) => p.id === it.product_id);
          if (prod) {
            prod.stock = Math.max(0, prod.stock - it.quantity);
            if (prod.stock === 0) prod.is_available = false;
          }
        });
        data.orders = [created, ...data.orders.filter((o) => o.id !== created.id)];
        saveStore(data, true);

        // Refresh authoritative rows from Supabase in background
        syncProductsFromSupabase();
        syncOrdersFromSupabase(user);

        return created;
      }

      // Localhost-only offline dev path (non-UUID dev test accounts)
      const items = (cartItems || []).map((ci) => {
        const prod = data.products.find((p) => p.id === ci.product_id);
        if (!prod) throw new Error(`${ci.name || "Selected beer"} is no longer on the menu.`);
        const qty = Math.max(1, Math.round(Number(ci.quantity) || 1));
        if (!prod.is_available || prod.stock <= 0) throw new Error(`${prod.name} is currently sold out.`);
        if (qty > prod.stock) throw new Error(`Only ${prod.stock} left in stock for ${prod.name}.`);
        return { product_id: prod.id, name: prod.name, quantity: qty, price_php: prod.price_php };
      });

      if (!items.length) throw new Error("Your cart is empty.");

      const total_php = items.reduce((sum, it) => sum + it.price_php * it.quantity, 0);
      items.forEach((it) => {
        const prod = data.products.find((p) => p.id === it.product_id);
        if (prod) {
          prod.stock = Math.max(0, prod.stock - it.quantity);
          if (prod.stock === 0) prod.is_available = false;
        }
      });

      const order_code = generateOrderCode();
      const order = {
        id: "ord-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
        order_code,
        user_id: user.id,
        customer_name: String(customerName || user.name || "ROUGE Guest").trim(),
        customer_email: String(user.email || "").toLowerCase().trim(),
        table_number: String(tableNumber || "").trim(),
        payment_method: "Cash at Table",
        total_php,
        status: "Pending",
        created_at: new Date().toISOString(),
        items
      };

      data.orders.unshift(order);
      saveStore(data, true);
      return order;
    },

    async cycleOrderStatus(orderId) {
      const order = data.orders.find((o) => o.id === orderId || o.order_code === orderId);
      if (!order) return null;
      const idx = STATUS_CYCLE.indexOf(order.status);
      const nextStatus = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];

      const sb = window.supabaseClient;
      if (sb && isUuid(order.id) && (!IS_LOCAL_HOST || (activeAuthUser && isUuid(activeAuthUser.id)))) {
        const { error } = await sb
          .from("orders")
          .update({ status: nextStatus })
          .eq("id", order.id);
        if (error) {
          console.error("[ROUGE cycleOrderStatus]", error.code, error.message);
          throw new Error(error.message);
        }
      }

      order.status = nextStatus;
      saveStore(data, true);
      return order;
    },

    async deleteOrder(orderId, actingUser) {
      const actor =
        actingUser ||
        activeAuthUser ||
        (typeof window.getRougeCurrentUser === "function" ? window.getRougeCurrentUser() : null);

      if (!isAdminUser(actor)) {
        throw new Error("403 // Admin access required to remove orders.");
      }

      const order = data.orders.find((o) => o.id === orderId || o.order_code === orderId);
      if (!order) return null;

      // Smart Stock Rule: restore beer stock ONLY if order was NOT yet served & paid
      const shouldRestoreStock = isOrderActive(order);
      const restoredItems = [];

      const sb = window.supabaseClient;
      if (sb && isUuid(order.id) && (!IS_LOCAL_HOST || isUuid(actor.id))) {
        const { error: delErr } = await sb.from("orders").delete().eq("id", order.id);
        if (delErr) {
          console.error("[ROUGE deleteOrder]", delErr.code, delErr.message);
          throw new Error(delErr.message || "Could not remove order from database.");
        }

        if (shouldRestoreStock && Array.isArray(order.items)) {
          for (const it of order.items) {
            const qty = Math.max(0, Math.round(Number(it.quantity) || 0));
            if (qty <= 0) continue;
            const prod = data.products.find(
              (p) => p.id === it.product_id || p.name.toLowerCase() === String(it.name || "").toLowerCase()
            );
            if (prod && isUuid(prod.id)) {
              const nextStock = Math.max(0, (Number(prod.stock) || 0) + qty);
              const { error: stockErr } = await sb
                .from("products")
                .update({ stock: nextStock, is_available: nextStock > 0 })
                .eq("id", prod.id);
              if (stockErr) {
                console.error("[ROUGE restore stock]", stockErr.code, stockErr.message);
              }
            }
          }
        }
      }

      if (shouldRestoreStock && Array.isArray(order.items)) {
        order.items.forEach((it) => {
          const qty = Math.max(0, Math.round(Number(it.quantity) || 0));
          if (qty <= 0) return;
          const prod = data.products.find(
            (p) => p.id === it.product_id || p.name.toLowerCase() === String(it.name || "").toLowerCase()
          );
          if (prod) {
            prod.stock = Math.max(0, (Number(prod.stock) || 0) + qty);
            if (prod.stock > 0) prod.is_available = true;
            restoredItems.push({ name: prod.name, qty, stock: prod.stock });
          }
        });
      }

      data.orders = data.orders.filter((o) => o.id !== order.id);
      saveStore(data, true);

      return { order, restoredStock: shouldRestoreStock, restoredItems };
    },

    // Strict per-user isolation: ONLY orders belonging to currentUser.id
    getOrdersForUser(user) {
      if (!user || !user.id) return [];
      return data.orders.filter((o) => o.user_id === user.id);
    },

    getActiveOrdersForUser(user) {
      return this.getOrdersForUser(user).filter(isOrderActive);
    },

    getOrderHistoryForUser(user) {
      return this.getOrdersForUser(user).filter((o) => !isOrderActive(o));
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => syncProductsFromSupabase());
  } else {
    syncProductsFromSupabase();
  }
})();
