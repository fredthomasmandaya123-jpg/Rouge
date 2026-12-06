// ============================================================================
// ROUGE — LEAN 4-TABLE DUAL-MODE DATA STORE (SUPABASE + LOCALSTORAGE SYNC)
// Tables: profiles, products, orders, order_items
// Currency: 100% Real-Money Philippine Peso (₱ PHP)
// ============================================================================

(() => {
  const STORE_KEY = "rouge_minimal_store_v2";
  const ADMIN_EMAILS = ["fredthomasmandaya123@gmail.com"];

  const phpFormatter = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0
  });

  function formatPHP(amount) {
    return phpFormatter.format(Math.round(Number(amount) || 0));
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
      products: [
        {
          id: "prod-beer-01",
          name: "Obsidian Draft Craft Beer",
          category: "Beer",
          price_php: 385,
          stock: 24,
          image_url: "./Image_Websites_Assets/chilled-ice-bucket.jpg",
          is_available: true
        },
        {
          id: "prod-beer-02",
          name: "Cebu Amber Cold-Pour Lager",
          category: "Beer",
          price_php: 415,
          stock: 18,
          image_url: "./Image_Websites_Assets/vinyl-gold-disc.jpg",
          is_available: true
        },
        {
          id: "prod-cock-01",
          name: "Crimson Coupe Cosmopolitan",
          category: "Cocktail",
          price_php: 895,
          stock: 14,
          image_url: "./Image_Websites_Assets/cosmopolitan.jpg",
          is_available: true
        },
        {
          id: "prod-cock-02",
          name: "Ruby Grapefruit Velvet Spritz",
          category: "Cocktail",
          price_php: 895,
          stock: 12,
          image_url: "./Image_Websites_Assets/grapefruit-coupe-art.jpg",
          is_available: true
        },
        {
          id: "prod-cock-03",
          name: "House-Aged Bottled Cocktail 500ml",
          category: "Cocktail",
          price_php: 3065,
          stock: 10,
          image_url: "./Image_Websites_Assets/vinyl-tray-cocktails.jpg",
          is_available: true
        },
        {
          id: "prod-cock-04",
          name: "Smoked Boulevardier Flight",
          category: "Cocktail",
          price_php: 1915,
          stock: 4,
          image_url: "./Image_Websites_Assets/crimson-table-toast.jpg",
          is_available: true
        },
        {
          id: "prod-spir-01",
          name: "Quadro Whisky — Mizunara Cask",
          category: "Spirit",
          price_php: 7655,
          stock: 4,
          image_url: "./Image_Websites_Assets/quadro-whisky.jpg",
          is_available: true
        },
        {
          id: "prod-spir-02",
          name: "Pink Champagne Cuvée 750ml",
          category: "Spirit",
          price_php: 11485,
          stock: 3,
          image_url: "./Image_Websites_Assets/pink-champagne.jpg",
          is_available: true
        },
        {
          id: "prod-spir-03",
          name: "Botanical Velvet Dry Gin 700ml",
          category: "Spirit",
          price_php: 4980,
          stock: 9,
          image_url: "./Image_Websites_Assets/gin-bottle-thumb.jpg",
          is_available: true
        }
      ],
      orders: [
        {
          id: "RG-1042",
          user_id: "seed-u1",
          customer_name: "Marco Soriano",
          customer_email: "marco.soriano@gmail.com",
          delivery_address: "IT Park, Apas, Cebu City",
          contact_note: "Lobby drop-off, call on arrival",
          total_php: 3835,
          status: "Pending",
          created_at: new Date(now - 1000 * 60 * 14).toISOString(),
          items: [
            { product_id: "prod-cock-03", name: "House-Aged Bottled Cocktail 500ml", quantity: 1, price_php: 3065 },
            { product_id: "prod-beer-01", name: "Obsidian Draft Craft Beer", quantity: 2, price_php: 385 }
          ]
        },
        {
          id: "RG-1041",
          user_id: "seed-u2",
          customer_name: "Elena Vance",
          customer_email: "guest.visitor@gmail.com",
          delivery_address: "Banilad Town Centre, Cebu",
          contact_note: "Extra cold pack please",
          total_php: 9445,
          status: "Preparing",
          created_at: new Date(now - 1000 * 60 * 48).toISOString(),
          items: [
            { product_id: "prod-spir-01", name: "Quadro Whisky — Mizunara Cask", quantity: 1, price_php: 7655 },
            { product_id: "prod-cock-01", name: "Crimson Coupe Cosmopolitan", quantity: 2, price_php: 895 }
          ]
        },
        {
          id: "RG-1040",
          user_id: "seed-u3",
          customer_name: "Camille Reyes",
          customer_email: "camille.reyes@gmail.com",
          delivery_address: "Cebu Business Park, Ayala",
          contact_note: "Leave at condo concierge",
          total_php: 11485,
          status: "Delivered",
          created_at: new Date(now - 1000 * 60 * 135).toISOString(),
          items: [
            { product_id: "prod-spir-02", name: "Pink Champagne Cuvée 750ml", quantity: 1, price_php: 11485 }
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

  // Optional Supabase 4-table sync when connected
  async function syncFromSupabase() {
    const sb = window.supabaseClient;
    if (!sb) return;
    try {
      const { data: remoteProducts, error } = await sb
        .from("products")
        .select("id, name, category, price_php, stock, image_url, is_available")
        .order("created_at", { ascending: true });

      if (!error && Array.isArray(remoteProducts) && remoteProducts.length > 0) {
        const clean = remoteProducts
          .filter((p) => p && p.name && ["Beer", "Cocktail", "Spirit"].includes(p.category))
          .map((p) => ({
            id: p.id,
            name: p.name,
            category: p.category,
            price_php: Math.max(0, Math.round(Number(p.price_php) || 0)),
            stock: Math.max(0, Math.round(Number(p.stock) || 0)),
            image_url: p.image_url || "./Image_Websites_Assets/cosmopolitan.jpg",
            is_available: p.is_available !== false
          }));
        if (clean.length > 0) {
          // Only adopt remote products if user has not customized local state yet
          const isInitialSeed = data.products.every((p) => String(p.id).startsWith("prod-"));
          if (isInitialSeed) {
            data.products = clean;
            saveStore(data, true);
          }
        }
      }
    } catch {}
  }

  window.RougeStore = {
    ADMIN_EMAILS,
    formatPHP,
    isAdminUser,
    getState: () => data,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    // --- PRODUCTS CRUD (Table: public.products) ---
    upsertProduct(input) {
      const clean = {
        id: input.id || "prod-" + Date.now(),
        name: String(input.name || "Untitled Drink").trim(),
        category: ["Beer", "Cocktail", "Spirit"].includes(input.category) ? input.category : "Cocktail",
        price_php: Math.max(0, Math.round(Number(input.price_php) || 0)),
        stock: Math.max(0, Math.round(Number(input.stock) || 0)),
        image_url: String(input.image_url || "./Image_Websites_Assets/cosmopolitan.jpg").trim(),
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
          category: clean.category,
          price: clean.price_php,
          price_php: clean.price_php,
          stock: clean.stock,
          image_url: clean.image_url,
          is_active: clean.is_available,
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
          .update({ stock: p.stock, is_available: p.is_available, is_active: p.is_available })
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

    // --- ORDERS & ORDER_ITEMS (Tables: public.orders + public.order_items) ---
    placeOrder({ user, customerName, deliveryAddress, contactNote, cartItems }) {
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

      // Deduct stock cleanly
      items.forEach((it) => {
        const prod = data.products.find((p) => p.id === it.product_id);
        if (prod) {
          prod.stock = Math.max(0, prod.stock - it.quantity);
          if (prod.stock === 0) prod.is_available = false;
        }
      });

      const order = {
        id: "RG-" + Math.floor(1043 + Math.random() * 8900),
        user_id: user?.id || null,
        customer_name: String(customerName || user?.name || "ROUGE Guest").trim(),
        customer_email: String(user?.email || "").toLowerCase().trim(),
        delivery_address: String(deliveryAddress || "").trim(),
        contact_note: String(contactNote || "").trim(),
        total_php,
        status: "Pending",
        created_at: new Date().toISOString(),
        items
      };

      data.orders.unshift(order);
      saveStore(data, true);

      // Sync to Supabase orders + order_items if authenticated with real UUID
      const sb = window.supabaseClient;
      if (sb && isUuid(order.user_id)) {
        sb.from("orders")
          .insert({
            user_id: order.user_id,
            customer_name: order.customer_name,
            delivery_address: order.delivery_address,
            contact_note: order.contact_note,
            total_php: order.total_php,
            total_amount: order.total_php,
            status: order.status,
            items: order.items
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

    updateOrderStatus(orderId, nextStatus) {
      if (!["Pending", "Preparing", "Delivered"].includes(nextStatus)) return;
      const order = data.orders.find((o) => o.id === orderId);
      if (!order) return;
      order.status = nextStatus;
      saveStore(data, true);

      const sb = window.supabaseClient;
      if (sb && isUuid(order.id)) {
        sb.from("orders").update({ status: nextStatus }).eq("id", order.id).then(() => {}).catch(() => {});
      }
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
