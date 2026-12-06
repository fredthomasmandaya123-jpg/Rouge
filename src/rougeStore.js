// ============================================================================
// ROUGE — IN-CLUB TABLE ORDERING STORE (CASH AT TABLE ONLY)
// 4-Table Supabase Sync: profiles, products, orders, order_items
// Currency: 100% Real-Money Philippine Peso (₱ PHP)
// ============================================================================

(() => {
  const STORE_KEY = "rouge_inclub_table_v4";
  const ADMIN_EMAILS = ["fredthomasmandaya123@gmail.com"];
  const STATUS_CYCLE = ["Pending", "Preparing", "Served & Paid"];
  const TABLE_OPTIONS = [
    "Table 1", "Table 2", "Table 3", "Table 4",
    "Table 5", "Table 6", "Table 7", "Table 8",
    "Table 9", "Table 10", "Table 11", "Table 12",
    "Bar Counter"
  ];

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

  function isAdminUser(user) {
    if (!user) return false;
    const email = String(user.email || "").toLowerCase().trim();
    return user.role === "admin" || ADMIN_EMAILS.includes(email);
  }

  function isUuid(val) {
    return typeof val === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
  }

  function defaultSeedData() {
    const now = Date.now();
    return {
      nextOrderNum: 14,
      products: [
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
      ],
      orders: [
        {
          id: "ord-013",
          order_code: "#RG-013",
          user_id: "seed-u1",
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
          id: "ord-012",
          order_code: "#RG-012",
          user_id: "seed-u2",
          customer_name: "Elena Vance",
          customer_email: "guest.visitor@gmail.com",
          table_number: "Table 7",
          payment_method: "Cash at Table",
          total_php: 1980,
          status: "Preparing",
          created_at: new Date(now - 1000 * 60 * 21).toISOString(),
          items: [
            { product_id: "beer-06", name: "Chilled 6-Bottle Ice Bucket", quantity: 1, price_php: 1980 }
          ]
        },
        {
          id: "ord-011",
          order_code: "#RG-011",
          user_id: "seed-u3",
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

  let data = null;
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
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch {}
    if (notify) emit();
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.orders)) {
          if (!parsed.nextOrderNum) parsed.nextOrderNum = parsed.orders.length + 11;
          return parsed;
        }
      }
    } catch {}
    const fresh = defaultSeedData();
    saveStore(fresh, false);
    return fresh;
  }

  data = loadStore();

  window.addEventListener("storage", (e) => {
    if (e.key === STORE_KEY && e.newValue) {
      try {
        data = JSON.parse(e.newValue);
        emit();
      } catch {}
    }
  });

  async function syncFromSupabase() {
    const sb = window.supabaseClient;
    if (!sb) return;
    try {
      const { data: remoteProducts, error } = await sb
        .from("products")
        .select("id, name, specs, price_php, stock, image_url, is_available")
        .order("created_at", { ascending: true });

      if (!error && Array.isArray(remoteProducts) && remoteProducts.length > 0) {
        const isPureBeerCatalog = remoteProducts.every(
          (p) => !/Champagne|Whisky|Cosmopolitan|Spritz|Gin/i.test(String(p.name || ""))
        );
        if (isPureBeerCatalog) {
          const isInitialSeed = data.products.every((p) => String(p.id).startsWith("beer-"));
          if (isInitialSeed) {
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
        }
      }
    } catch {}
  }

  window.RougeStore = {
    ADMIN_EMAILS,
    STATUS_CYCLE,
    TABLE_OPTIONS,
    formatPHP,
    formatTableBadge,
    formatTableDisplay,
    isAdminUser,
    getState: () => data,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    // --- PRODUCTS CRUD (Table: public.products) ---
    upsertProduct(input) {
      const clean = {
        id: input.id || "beer-" + Date.now(),
        name: String(input.name || "Untitled Beer").trim(),
        specs: String(input.specs || "5.0% ABV • 500ML DRAFT").trim(),
        price_php: Math.max(0, Math.round(Number(input.price_php) || 0)),
        stock: Math.max(0, Math.round(Number(input.stock) || 0)),
        image_url: String(input.image_url || "./Image_Websites_Assets/chilled-ice-bucket.jpg").trim(),
        is_available: input.is_available !== false
      };

      const idx = data.products.findIndex((p) => p.id === clean.id);
      if (idx >= 0) {
        data.products[idx] = { ...data.products[idx], ...clean };
      } else {
        data.products.unshift(clean);
      }
      saveStore(data, true);

      const sb = window.supabaseClient;
      if (sb) {
        const payload = {
          name: clean.name,
          specs: clean.specs,
          price_php: clean.price_php,
          stock: clean.stock,
          image_url: clean.image_url,
          is_available: clean.is_available
        };
        if (isUuid(clean.id)) {
          sb.from("products").update(payload).eq("id", clean.id).then(() => {}).catch(() => {});
        } else {
          sb.from("products").insert(payload).then(() => {}).catch(() => {});
        }
      }
      return clean;
    },

    adjustStock(productId, delta) {
      const p = data.products.find((item) => item.id === productId);
      if (!p) return;
      p.stock = Math.max(0, (Number(p.stock) || 0) + delta);
      if (p.stock === 0) p.is_available = false;
      else if (delta > 0 && !p.is_available) p.is_available = true;
      saveStore(data, true);

      const sb = window.supabaseClient;
      if (sb && isUuid(p.id)) {
        sb.from("products")
          .update({ stock: p.stock, is_available: p.is_available })
          .eq("id", p.id)
          .then(() => {})
          .catch(() => {});
      }
    },

    deleteProduct(productId) {
      data.products = data.products.filter((p) => p.id !== productId);
      saveStore(data, true);

      const sb = window.supabaseClient;
      if (sb && isUuid(productId)) {
        sb.from("products").delete().eq("id", productId).then(() => {}).catch(() => {});
      }
    },

    // --- IN-CLUB TABLE ORDERS (Cash at Table Only) ---
    placeOrder({ user, customerName, tableNumber, cartItems }) {
      const items = (cartItems || []).map((ci) => {
        const prod = data.products.find((p) => p.id === ci.product_id);
        return {
          product_id: ci.product_id,
          name: prod ? prod.name : ci.name,
          quantity: Math.max(1, Math.round(Number(ci.quantity) || 1)),
          price_php: prod ? prod.price_php : Math.round(Number(ci.price_php) || 0)
        };
      });

      const total_php = items.reduce((sum, it) => sum + it.price_php * it.quantity, 0);

      // Deduct beer stock
      items.forEach((it) => {
        const prod = data.products.find((p) => p.id === it.product_id);
        if (prod) {
          prod.stock = Math.max(0, prod.stock - it.quantity);
          if (prod.stock === 0) prod.is_available = false;
        }
      });

      const num = data.nextOrderNum || 14;
      data.nextOrderNum = num + 1;
      const order_code = "#RG-" + String(num).padStart(3, "0");

      const order = {
        id: "ord-" + String(num).padStart(3, "0"),
        order_code,
        user_id: user?.id || null,
        customer_name: String(customerName || user?.name || "ROUGE Guest").trim(),
        customer_email: String(user?.email || "").toLowerCase().trim(),
        table_number: String(tableNumber || "").trim(),
        payment_method: "Cash at Table",
        total_php,
        status: "Pending",
        created_at: new Date().toISOString(),
        items
      };

      data.orders.unshift(order);
      saveStore(data, true);

      const sb = window.supabaseClient;
      if (sb && isUuid(order.user_id)) {
        sb.from("orders")
          .insert({
            order_code: order.order_code,
            user_id: order.user_id,
            customer_name: order.customer_name,
            table_number: order.table_number,
            payment_method: order.payment_method,
            total_php: order.total_php,
            status: order.status
          })
          .select("id")
          .single()
          .then(({ data: inserted }) => {
            if (inserted?.id) {
              const rows = order.items
                .filter((it) => isUuid(it.product_id))
                .map((it) => ({
                  order_id: inserted.id,
                  product_id: it.product_id,
                  quantity: it.quantity,
                  price_php: it.price_php
                }));
              if (rows.length) {
                sb.from("order_items").insert(rows).then(() => {}).catch(() => {});
              }
            }
          })
          .catch(() => {});
      }

      return order;
    },

    cycleOrderStatus(orderId) {
      const order = data.orders.find((o) => o.id === orderId || o.order_code === orderId);
      if (!order) return null;
      const idx = STATUS_CYCLE.indexOf(order.status);
      const nextStatus = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
      order.status = nextStatus;
      saveStore(data, true);

      const sb = window.supabaseClient;
      if (sb && isUuid(order.id)) {
        sb.from("orders").update({ status: nextStatus }).eq("id", order.id).then(() => {}).catch(() => {});
      }
      return order;
    },

    getOrdersForUser(user) {
      if (!user) return [];
      const email = String(user.email || "").toLowerCase().trim();
      return data.orders.filter(
        (o) =>
          (user.id && o.user_id === user.id) ||
          (email && String(o.customer_email || "").toLowerCase() === email)
      );
    },

    syncFromSupabase
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", syncFromSupabase);
  } else {
    syncFromSupabase();
  }
})();
