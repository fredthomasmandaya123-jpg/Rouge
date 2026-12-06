// ============================================================================
// ROUGE — IN-CLUB TABLE ORDERING STORE (CASH AT TABLE ONLY)
// 4-Table Supabase Sync: profiles, products, orders, order_items
// Strict Per-User Isolation • Zero Fake Production Orders • Supabase Realtime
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

  function defaultProducts() {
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
      products: defaultProducts(),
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

  // Purge legacy localStorage demo keys on production so stale demo orders never reappear
  if (!IS_LOCAL_HOST) {
    try {
      LEGACY_KEYS.concat([STORE_KEY]).forEach((k) => localStorage.removeItem(k));
    } catch {}
  }

  let data = null;
  let activeAuthUser = null;
  let realtimeChannel = null;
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
    // Only persist store snapshot to localStorage on localhost dev mode.
    // On production, Supabase is the single source of truth (zero stale demo orders).
    if (IS_LOCAL_HOST) {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(data));
      } catch {}
    }
    if (notify) emit();
  }

  function loadStore() {
    if (!IS_LOCAL_HOST) {
      return {
        nextOrderNum: 100,
        products: defaultProducts(),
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
    // Collision-safe short bar ticket code on production (e.g., #RG-4829)
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `#RG-${rand}`;
  }

  // Double-safeguard profile upsert so orders.user_id -> profiles.id FK NEVER fails for new Google users
  async function ensureProfile(user) {
    const sb = window.supabaseClient;
    if (!sb || !user || !isUuid(user.id)) return user?.role || "customer";

    try {
      const { data: existing, error: selErr } = await sb
        .from("profiles")
        .select("id, role")
        .eq("id", user.id)
        .maybeSingle();

      if (selErr) {
        console.warn("[ROUGE ensureProfile select]", selErr.message);
      }

      if (!existing) {
        const defaultRole = isAdminEmail(user.email) ? "admin" : "customer";
        const { error: insErr } = await sb.from("profiles").insert({
          id: user.id,
          email: user.email || null,
          full_name: user.name || (user.email ? user.email.split("@")[0] : "ROUGE Guest"),
          avatar_url: user.avatar || null,
          role: defaultRole
        });
        if (insErr && insErr.code !== "23505") {
          console.warn("[ROUGE ensureProfile insert]", insErr.message);
        }
        return defaultRole;
      }

      // Safe update of display metadata only (never mutates role from client)
      await sb
        .from("profiles")
        .update({
          email: user.email || null,
          full_name: user.name || (user.email ? user.email.split("@")[0] : "ROUGE Guest"),
          avatar_url: user.avatar || null
        })
        .eq("id", user.id);

      return existing.role === "admin" || isAdminEmail(user.email) ? "admin" : "customer";
    } catch (err) {
      console.warn("[ROUGE ensureProfile]", err);
      return isAdminEmail(user.email) ? "admin" : "customer";
    }
  }

  async function syncProductsFromSupabase() {
    const sb = window.supabaseClient;
    if (!sb) return;
    try {
      const { data: remoteProducts, error } = await sb
        .from("products")
        .select("id, name, category, specs, price_php, stock, image_url, is_available, created_at")
        .eq("category", "Beer")
        .order("price_php", { ascending: true });

      if (error) {
        console.warn("[ROUGE syncProducts]", error.message);
        return;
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
        saveStore(data, true);
      }
    } catch (err) {
      console.warn("[ROUGE syncProducts]", err);
    }
  }

  async function syncOrdersFromSupabase(user = activeAuthUser) {
    activeAuthUser = user || null;
    const sb = window.supabaseClient;

    // Production: NEVER show orders when signed out or without a real Supabase session
    if (!user) {
      if (!IS_LOCAL_HOST) {
        data.orders = [];
        saveStore(data, true);
      }
      return;
    }

    if (!sb || !isUuid(user.id)) return;

    try {
      const admin = isAdminUser(user);
      let query = sb
        .from("orders")
        .select(
          "id, order_code, user_id, customer_name, table_number, payment_method, total_php, status, created_at, order_items ( id, product_id, quantity, price_php, products ( name ) )"
        )
        .order("created_at", { ascending: false })
        .limit(100);

      // Strict per-user isolation on storefront (admin fetches all club orders)
      if (!admin) {
        query = query.eq("user_id", user.id);
      }

      const { data: remoteOrders, error } = await query;
      if (error) {
        console.warn("[ROUGE syncOrders]", error.message);
        return;
      }

      const productMap = new Map(data.products.map((p) => [p.id, p.name]));
      data.orders = (remoteOrders || []).map((o) => ({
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
      }));

      saveStore(data, true);
    } catch (err) {
      console.warn("[ROUGE syncOrders]", err);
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
      }, 180);
    };

    try {
      realtimeChannel = sb
        .channel("rouge-live-sync")
        .on("postgres_changes", { event: "*", schema: "public", table: "products" }, () => {
          scheduleRefresh(false);
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "orders" }, () => {
          scheduleRefresh(true);
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "order_items" }, () => {
          scheduleRefresh(true);
        })
        .subscribe();
    } catch (err) {
      console.warn("[ROUGE realtime]", err);
    }
  }

  function clearUserOrders() {
    activeAuthUser = null;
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
    getState: () => data,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    ensureProfile,
    syncFromSupabase,
    syncProductsFromSupabase,
    syncOrdersFromSupabase,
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
      if (sb && activeAuthUser && isUuid(activeAuthUser.id)) {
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
          if (error) throw new Error(error.message);
        } else {
          const { data: inserted, error } = await sb
            .from("products")
            .insert(payload)
            .select("id")
            .single();
          if (error) throw new Error(error.message);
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
      if (sb && isUuid(p.id) && activeAuthUser && isUuid(activeAuthUser.id)) {
        const { error } = await sb
          .from("products")
          .update({ stock: nextStock, is_available: nextAvail })
          .eq("id", p.id);
        if (error) throw new Error(error.message);
      }

      p.stock = nextStock;
      p.is_available = nextAvail;
      saveStore(data, true);
      return p;
    },

    async deleteProduct(productId) {
      const sb = window.supabaseClient;
      if (sb && isUuid(productId) && activeAuthUser && isUuid(activeAuthUser.id)) {
        const { error } = await sb.from("products").delete().eq("id", productId);
        if (error) {
          // If referenced by historical order_items (ON DELETE RESTRICT), archive it cleanly
          if (error.code === "23503") {
            const { error: archErr } = await sb
              .from("products")
              .update({ is_available: false, stock: 0 })
              .eq("id", productId);
            if (archErr) throw new Error(archErr.message);
          } else {
            throw new Error(error.message);
          }
        }
      }

      data.products = data.products.filter((p) => p.id !== productId);
      saveStore(data, true);
    },

    // --- IN-CLUB TABLE ORDERS (Cash at Table Only) ---
    async placeOrder({ user, customerName, tableNumber, cartItems }) {
      if (!user || !user.id) {
        throw new Error("Please sign in with Google before placing an order.");
      }

      const items = (cartItems || []).map((ci) => {
        const prod = data.products.find((p) => p.id === ci.product_id);
        if (!prod) {
          throw new Error(`${ci.name || "Selected beer"} is no longer on the menu.`);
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

      if (!items.length) {
        throw new Error("Your cart is empty.");
      }

      const total_php = items.reduce((sum, it) => sum + it.price_php * it.quantity, 0);
      const cleanCustomer = String(customerName || user.name || "ROUGE Guest").trim();
      const cleanTable = String(tableNumber || "").trim();
      if (!cleanTable) {
        throw new Error("Please select your table before sending your order.");
      }

      const sb = window.supabaseClient;
      const useRealDb = Boolean(sb && isUuid(user.id));

      if (useRealDb) {
        // Double-safeguard: guarantee profile row exists before orders FK insert
        await ensureProfile(user);

        // Ensure products are real Supabase UUIDs before inserting order_items
        if (items.some((it) => !isUuid(it.product_id))) {
          await syncProductsFromSupabase();
          items.forEach((it) => {
            if (!isUuid(it.product_id)) {
              const matched = data.products.find(
                (p) => p.name.toLowerCase() === it.name.toLowerCase() && isUuid(p.id)
              );
              if (matched) it.product_id = matched.id;
            }
          });
        }

        let insertedOrder = null;
        let lastErr = null;
        for (let attempt = 0; attempt < 3; attempt++) {
          const order_code = generateOrderCode();
          const { data: row, error: ordErr } = await sb
            .from("orders")
            .insert({
              order_code,
              user_id: user.id,
              customer_name: cleanCustomer,
              table_number: cleanTable,
              payment_method: "Cash at Table",
              total_php,
              status: "Pending"
            })
            .select("id, order_code, created_at")
            .single();

          if (!ordErr && row?.id) {
            insertedOrder = row;
            break;
          }
          lastErr = ordErr;
          if (ordErr?.code !== "23505") break; // retry only on order_code collision
        }

        if (!insertedOrder) {
          throw new Error(lastErr?.message || "Could not create your table order. Please try again.");
        }

        const itemRows = items
          .filter((it) => isUuid(it.product_id))
          .map((it) => ({
            order_id: insertedOrder.id,
            product_id: it.product_id,
            quantity: it.quantity,
            price_php: it.price_php
          }));

        if (itemRows.length) {
          const { error: itemsErr } = await sb.from("order_items").insert(itemRows);
          if (itemsErr) {
            throw new Error(itemsErr.message || "Could not save beer items (check stock and try again).");
          }
        }

        const created = {
          id: insertedOrder.id,
          order_code: insertedOrder.order_code,
          user_id: user.id,
          customer_name: cleanCustomer,
          customer_email: String(user.email || "").toLowerCase().trim(),
          table_number: cleanTable,
          payment_method: "Cash at Table",
          total_php,
          status: "Pending",
          created_at: insertedOrder.created_at || new Date().toISOString(),
          items
        };

        // Optimistically update local product stock & prepend order, then sync authoritative DB rows
        items.forEach((it) => {
          const prod = data.products.find((p) => p.id === it.product_id);
          if (prod) {
            prod.stock = Math.max(0, prod.stock - it.quantity);
            if (prod.stock === 0) prod.is_available = false;
          }
        });
        data.orders = [created, ...data.orders.filter((o) => o.id !== created.id)];
        saveStore(data, true);

        // Background refresh from Supabase to ensure exact stock & order state
        syncProductsFromSupabase();
        syncOrdersFromSupabase(user);

        return created;
      }

      // Localhost offline dev flow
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
        customer_name: cleanCustomer,
        customer_email: String(user.email || "").toLowerCase().trim(),
        table_number: cleanTable,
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
      if (sb && isUuid(order.id) && activeAuthUser && isUuid(activeAuthUser.id)) {
        const { error } = await sb
          .from("orders")
          .update({ status: nextStatus })
          .eq("id", order.id);
        if (error) throw new Error(error.message);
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
      if (sb && isUuid(order.id) && isUuid(actor.id)) {
        const { error: delErr } = await sb.from("orders").delete().eq("id", order.id);
        if (delErr) {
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
                console.warn("[ROUGE restore stock]", stockErr.message);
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
