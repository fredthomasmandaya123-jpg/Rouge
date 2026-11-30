// ============================================================================
// ROUGE COMMAND — SHARED DUAL-MODE DATA STORE (SUPABASE + LOCALSTORAGE SYNC)
// Powers both index.html (Storefront) & admin.html (ROUGE COMMAND Ops Center)
// Exclusively Philippine Peso (₱ PHP) — Real-Money Conversion (1 USD = ₱63.81)
// ============================================================================

(() => {
  const STORE_KEY = "rouge_command_store_v1";
  const ADMIN_WHITELIST = ["fredthomasmandaya123@gmail.com"];

  const phpFmt = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });

  function formatPHP(amount) {
    return phpFmt.format(Math.round(Number(amount) || 0));
  }

  function avatarSvg(initials, accent = "#C81D35") {
    return (
      "data:image/svg+xml;utf8," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" rx="40" fill="#181616"/><circle cx="40" cy="40" r="37" fill="${accent}" fill-opacity="0.18" stroke="${accent}" stroke-width="1.8"/><text x="40" y="48" text-anchor="middle" fill="#F4F0E8" font-family="Georgia,serif" font-size="24" font-weight="600">${initials}</text></svg>`
      )
    );
  }

  function nowTimeLabel() {
    const d = new Date();
    return d.toLocaleTimeString("en-PH", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }

  function defaultSeedData() {
    const A = window.ROUGE_ASSETS || {
      DRINK_1: "./Image_Websites_Assets/quadro-whisky.jpg",
      DRINK_2: "./Image_Websites_Assets/cosmopolitan.jpg",
      DRINK_3: "./Image_Websites_Assets/pink-champagne.jpg",
      DRINK_4: "./Image_Websites_Assets/vinyl-tray-cocktails.jpg",
      DRINK_5: "./Image_Websites_Assets/whiskey-bottle-art.jpg",
      DRINK_6: "./Image_Websites_Assets/grapefruit-coupe-art.jpg",
      DRINK_7: "./Image_Websites_Assets/chilled-ice-bucket.jpg",
      DRINK_8: "./Image_Websites_Assets/spirits-tasting-sheet.jpg",
      CLUB_1: "./Image_Websites_Assets/club-crowd-energy.jpg",
      CLUB_2: "./Image_Websites_Assets/rouge-bar-interior.jpg",
      CLUB_3: "./Image_Websites_Assets/vinyl-gold-disc.jpg",
      CLUB_4: "./Image_Websites_Assets/holographic-cd-case.jpg",
      CLUB_5: "./Image_Websites_Assets/crimson-table-toast.jpg",
      WINE_WATERCOLOR: "./Image_Websites_Assets/wine-watercolor.jpg",
      THUMB_GIN: "./Image_Websites_Assets/gin-bottle-thumb.jpg",
      THUMB_MARTINI: "./Image_Websites_Assets/cheetah-martini-thumb.jpg"
    };

    return {
      settings: {
        doorsOpen: true,
        headerBanner: "TONIGHT: DOORS 22:00 • 21+ • CEBU",
        marqueeText: "NO FLASH • GOOD ICE • LATE HOURS • FRIDAY: DJ KENJI SATO • SATURDAY: VINYL SESSION • ",
        cutsceneMode: "ENABLED", // "ENABLED" | "FAST_FADE"
        acceptingDeliveries: true,
        freeDeliveryThreshold: 5100,
        deliveryFee: 150,
        vipTableMin: 22330,
        payments: { gcash: true, card: true, cod: true }
      },
      inventory: [
        {
          id: "bc-01",
          sku: "RG-BC-014",
          name: "House-Aged Bottled Cocktail 500ml",
          category: "Bottled Cocktails",
          price: 3065,
          abv: "28.5% ABV",
          volume: "500ML",
          batch: "BATCH 014",
          stock: 14,
          visible: true,
          glowHex: "#D49B4B",
          image: A.DRINK_1,
          gauges: { smoky: 92, bitter: 58, citrus: 44, botanical: 48 },
          salesTonight: 19
        },
        {
          id: "rs-03",
          sku: "RG-RS-019",
          name: "Quadro Whisky — Mizunara Cask",
          category: "Rare Spirits",
          price: 7655,
          abv: "46.0% ABV",
          volume: "700ML",
          batch: "CASK 019",
          stock: 4,
          visible: true,
          glowHex: "#D49B4B",
          image: A.DRINK_1,
          gauges: { smoky: 74, bitter: 40, citrus: 38, botanical: 68 },
          salesTonight: 8
        },
        {
          id: "rs-01",
          sku: "RG-CH-042",
          name: "Pink Champagne Aesthetic — Cuvée",
          category: "Rare Spirits",
          price: 11485,
          abv: "12.5% ABV",
          volume: "750ML",
          batch: "CUVÉE 042",
          stock: 3,
          visible: true,
          glowHex: "#E6A4B4",
          image: A.DRINK_3,
          gauges: { smoky: 8, bitter: 28, citrus: 84, botanical: 82 },
          salesTonight: 6
        },
        {
          id: "bc-05",
          sku: "RG-CS-021",
          name: "Cosmopolitan — Crimson Coupe",
          category: "Bottled Cocktails",
          price: 895,
          abv: "24.5% ABV",
          volume: "120ML",
          batch: "BATCH 021",
          stock: 28,
          visible: true,
          glowHex: "#C81D35",
          image: A.DRINK_2,
          gauges: { smoky: 18, bitter: 62, citrus: 92, botanical: 74 },
          salesTonight: 31
        },
        {
          id: "cp-03",
          sku: "RG-BR-006",
          name: "Ice-Cold Craft Beer (Frosted Amber)",
          category: "Cold Beer",
          price: 385,
          abv: "6.2% ABV",
          volume: "330ML",
          batch: "KEG 08",
          stock: 42,
          visible: true,
          glowHex: "#D49B4B",
          image: A.DRINK_7,
          gauges: { smoky: 24, bitter: 58, citrus: 64, botanical: 54 },
          salesTonight: 54
        },
        {
          id: "upsell-crystal-ice",
          sku: "RG-IC-001",
          name: "Hand-Carved Crystal Ice Cubes (6 Blocks)",
          category: "Club Packs",
          price: 765,
          abv: "0.0% ABV",
          volume: "6 BLOCKS",
          batch: "DAILY CUT",
          stock: 19,
          visible: true,
          glowHex: "#C7FF4E",
          image: A.DRINK_7,
          gauges: { smoky: 0, bitter: 0, citrus: 0, botanical: 0 },
          salesTonight: 24
        },
        {
          id: "bc-04",
          sku: "RG-NG-011",
          name: "Blood Orange Velvet Negroni 500ml",
          category: "Bottled Cocktails",
          price: 3125,
          abv: "24.5% ABV",
          volume: "500ML",
          batch: "BATCH 011",
          stock: 9,
          visible: true,
          glowHex: "#D94E28",
          image: A.DRINK_4,
          gauges: { smoky: 26, bitter: 88, citrus: 82, botanical: 76 },
          salesTonight: 11
        },
        {
          id: "zp-01",
          sku: "RG-ZP-003",
          name: "Pink Grapefruit & Gentian 0.0 Spritz",
          category: "Zero-Proof",
          price: 2170,
          abv: "0.0% ABV",
          volume: "500ML",
          batch: "LOT 04",
          stock: 11,
          visible: true,
          glowHex: "#E6A4B4",
          image: A.DRINK_6,
          gauges: { smoky: 20, bitter: 78, citrus: 92, botanical: 90 },
          salesTonight: 7
        }
      ],
      orders: [
        {
          id: "RG-0419",
          customerName: "Elena Vance",
          customerEmail: "elena.vance@gmail.com",
          avatar: avatarSvg("EV", "#C81D35"),
          fulfillment: "delivery",
          destination: "IT Park, Cebu City (60-Min Chilled)",
          paymentMethod: "GCASH",
          paymentStatus: "PAID",
          status: "NEW",
          hasCrystalIce: true,
          items: [
            { name: "House-Aged Bottled Cocktail 500ml", qty: 2, price: 3065 },
            { name: "Hand-Carved Crystal Ice Cubes (6 Blocks)", qty: 1, price: 765 }
          ],
          subtotal: 6895,
          deliveryFee: 0,
          total: 6895,
          createdAt: "23:42"
        },
        {
          id: "RG-0418",
          customerName: "Marco Villanueva",
          customerEmail: "marco.v@gmail.com",
          avatar: avatarSvg("MV", "#D49B4B"),
          fulfillment: "pickup",
          destination: "TABLE B2 • VELVET BOOTH",
          paymentMethod: "CARD",
          paymentStatus: "PAID",
          status: "POURING",
          hasCrystalIce: true,
          items: [
            { name: "Pink Champagne Aesthetic — Cuvée", qty: 2, price: 11485 },
            { name: "Hand-Carved Crystal Ice Cubes (6 Blocks)", qty: 1, price: 765 }
          ],
          subtotal: 23735,
          deliveryFee: 0,
          total: 23735,
          createdAt: "23:28"
        },
        {
          id: "RG-0417",
          customerName: "Camille Soriano",
          customerEmail: "camille.soriano@gmail.com",
          avatar: avatarSvg("CS", "#E6A4B4"),
          fulfillment: "delivery",
          destination: "Banilad, Cebu (60-Min Chilled)",
          paymentMethod: "GCASH",
          paymentStatus: "PENDING",
          status: "OUT",
          hasCrystalIce: false,
          items: [
            { name: "Quadro Whisky — Mizunara Cask", qty: 1, price: 7655 },
            { name: "Ice-Cold Craft Beer (Frosted Amber)", qty: 4, price: 385 }
          ],
          subtotal: 9195,
          deliveryFee: 0,
          total: 9195,
          createdAt: "23:11"
        },
        {
          id: "RG-0416",
          customerName: "Rafael Tan",
          customerEmail: "rafael.tan@gmail.com",
          avatar: avatarSvg("RT", "#C7FF4E"),
          fulfillment: "pickup",
          destination: "TABLE C1 • PRIVATE CELLAR",
          paymentMethod: "CARD",
          paymentStatus: "PAID",
          status: "COMPLETED",
          hasCrystalIce: true,
          items: [
            { name: "Pink Champagne Aesthetic — Cuvée", qty: 3, price: 11485 },
            { name: "Quadro Whisky — Mizunara Cask", qty: 2, price: 7655 },
            { name: "Hand-Carved Crystal Ice Cubes (6 Blocks)", qty: 2, price: 765 }
          ],
          subtotal: 51295,
          deliveryFee: 0,
          total: 51295,
          createdAt: "22:45"
        },
        {
          id: "RG-0415",
          customerName: "Sofia Reyes",
          customerEmail: "sofia.reyes@gmail.com",
          avatar: avatarSvg("SR", "#D94E28"),
          fulfillment: "delivery",
          destination: "Cebu Business Park (60-Min Chilled)",
          paymentMethod: "CASH",
          paymentStatus: "PENDING",
          status: "NEW",
          hasCrystalIce: false,
          items: [
            { name: "Cosmopolitan — Crimson Coupe", qty: 3, price: 895 },
            { name: "Ice-Cold Craft Beer (Frosted Amber)", qty: 4, price: 385 }
          ],
          subtotal: 4225,
          deliveryFee: 150,
          total: 4375,
          createdAt: "23:49"
        },
        {
          id: "RG-0414",
          customerName: "Liam Cheng",
          customerEmail: "liam.cheng@gmail.com",
          avatar: avatarSvg("LC", "#D49B4B"),
          fulfillment: "pickup",
          destination: "TABLE B4 • VELVET BOOTH",
          paymentMethod: "CARD",
          paymentStatus: "PAID",
          status: "COMPLETED",
          hasCrystalIce: true,
          items: [
            { name: "House-Aged Bottled Cocktail 500ml", qty: 4, price: 3065 },
            { name: "Quadro Whisky — Mizunara Cask", qty: 1, price: 7655 },
            { name: "Hand-Carved Crystal Ice Cubes (6 Blocks)", qty: 1, price: 765 }
          ],
          subtotal: 20680,
          deliveryFee: 0,
          total: 20680,
          createdAt: "22:20"
        },
        {
          id: "RG-0413",
          customerName: "Isabella Lim",
          customerEmail: "isabella.lim@gmail.com",
          avatar: avatarSvg("IL", "#E6A4B4"),
          fulfillment: "pickup",
          destination: "TABLE M2 • MAIN FLOOR",
          paymentMethod: "GCASH",
          paymentStatus: "PAID",
          status: "COMPLETED",
          hasCrystalIce: false,
          items: [
            { name: "Blood Orange Velvet Negroni 500ml", qty: 2, price: 3125 },
            { name: "Pink Champagne Aesthetic — Cuvée", qty: 2, price: 11485 },
            { name: "Ice-Cold Craft Beer (Frosted Amber)", qty: 8, price: 385 }
          ],
          subtotal: 32300,
          deliveryFee: 0,
          total: 32300,
          createdAt: "22:08"
        }
      ],
      tables: [
        { code: "M1", zone: "MAIN FLOOR", capacity: 4, status: "SEATED", guestName: "Paolo Dizon", partySize: 4, arrivalTime: "22:15", minSpend: 15315, currentSpend: 12450, bottles: ["House-Aged Bottled Cocktail 500ml", "Ice-Cold Craft Beer x4"] },
        { code: "M2", zone: "MAIN FLOOR", capacity: 4, status: "SEATED", guestName: "Isabella Lim", partySize: 4, arrivalTime: "22:08", minSpend: 15315, currentSpend: 18900, bottles: ["Pink Champagne Aesthetic — Cuvée", "Blood Orange Velvet Negroni"] },
        { code: "M3", zone: "MAIN FLOOR", capacity: 4, status: "RESERVED", guestName: "Chloe Mendoza", partySize: 3, arrivalTime: "00:15", minSpend: 15315, currentSpend: 0, bottles: ["Cosmopolitan — Crimson Coupe x3"] },
        { code: "M4", zone: "MAIN FLOOR", capacity: 4, status: "AVAILABLE", guestName: "", partySize: 0, arrivalTime: "", minSpend: 15315, currentSpend: 0, bottles: [] },

        { code: "B1", zone: "VELVET BOOTH", capacity: 6, status: "SEATED", guestName: "Anton Sy", partySize: 6, arrivalTime: "22:30", minSpend: 22330, currentSpend: 26800, bottles: ["Quadro Whisky — Mizunara Cask x2", "Pink Champagne Aesthetic — Cuvée"] },
        { code: "B2", zone: "VELVET BOOTH", capacity: 6, status: "SEATED", guestName: "Marco Villanueva", partySize: 5, arrivalTime: "23:10", minSpend: 22330, currentSpend: 23735, bottles: ["Pink Champagne Aesthetic — Cuvée x2", "Crystal Ice Cubes"] },
        { code: "B3", zone: "VELVET BOOTH", capacity: 6, status: "RESERVED", guestName: "Elena Vance", partySize: 4, arrivalTime: "00:30", minSpend: 22330, currentSpend: 6895, bottles: ["House-Aged Bottled Cocktail 500ml x2"] },
        { code: "B4", zone: "VELVET BOOTH", capacity: 6, status: "SEATED", guestName: "Liam Cheng", partySize: 6, arrivalTime: "22:20", minSpend: 22330, currentSpend: 20680, bottles: ["House-Aged Bottled Cocktail 500ml x4", "Quadro Whisky"] },
        { code: "B5", zone: "VELVET BOOTH", capacity: 8, status: "AVAILABLE", guestName: "", partySize: 0, arrivalTime: "", minSpend: 22330, currentSpend: 0, bottles: [] },

        { code: "C1", zone: "PRIVATE CELLAR", capacity: 10, status: "SEATED", guestName: "Rafael Tan", partySize: 9, arrivalTime: "22:40", minSpend: 41475, currentSpend: 51295, bottles: ["Pink Champagne Aesthetic — Cuvée x3", "Quadro Whisky x2"] },
        { code: "C2", zone: "PRIVATE CELLAR", capacity: 8, status: "RESERVED", guestName: "Kenji Watanabe", partySize: 7, arrivalTime: "00:00", minSpend: 41475, currentSpend: 22970, bottles: ["Pink Champagne Aesthetic — Cuvée x2"] },
        { code: "C3", zone: "PRIVATE CELLAR", capacity: 8, status: "AVAILABLE", guestName: "", partySize: 0, arrivalTime: "", minSpend: 41475, currentSpend: 0, bottles: [] }
      ],
      events: [
        {
          id: "ev-01",
          title: "FRI — RESIDENT NIGHT",
          djName: "DJ KENJI SATO",
          date: "FRI 28 NOV",
          doorTime: "22:00 – 04:00",
          minSpend: 20420,
          description: "118 BPM deep house, Tokyo dub plates, and smoked hinoki highballs over hand-sawed crystal blocks.",
          featured: true
        },
        {
          id: "ev-02",
          title: "SAT — VINYL AFTERHOURS",
          djName: "CAMILLE LAURENT",
          date: "SAT 29 NOV",
          doorTime: "22:00 – 04:00",
          minSpend: 22330,
          description: "Four hours of French boogie, broken beat, and rare cellar pours until sunrise.",
          featured: true
        },
        {
          id: "ev-03",
          title: "THU — JAZZ KISSA SESSIONS",
          djName: "HIROSHI TAKEDA",
          date: "THU 04 DEC",
          doorTime: "21:30 – 03:00",
          minSpend: 15315,
          description: "Warm tube amplification, rare Blue Note pressings, and Mizunara single-cask flights.",
          featured: false
        }
      ],
      members: [
        {
          id: "mem-01",
          name: "Fred Thomas Mandaya",
          email: "fredthomasmandaya123@gmail.com",
          avatar: avatarSvg("FM", "#C7FF4E"),
          verified21: true,
          ordersCount: 14,
          lifetimeSpend: 168420,
          lockerNo: "LOCKER #001",
          tier: "BLACK CARD",
          suspended: false,
          lastLogin: "Online now"
        },
        {
          id: "mem-02",
          name: "Rafael Tan",
          email: "rafael.tan@gmail.com",
          avatar: avatarSvg("RT", "#D49B4B"),
          verified21: true,
          ordersCount: 11,
          lifetimeSpend: 214950,
          lockerNo: "LOCKER #004",
          tier: "BLACK CARD",
          suspended: false,
          lastLogin: "22:41"
        },
        {
          id: "mem-03",
          name: "Elena Vance",
          email: "elena.vance@gmail.com",
          avatar: avatarSvg("EV", "#C81D35"),
          verified21: true,
          ordersCount: 7,
          lifetimeSpend: 64320,
          lockerNo: "LOCKER #014",
          tier: "KEYHOLDER",
          suspended: false,
          lastLogin: "23:40"
        },
        {
          id: "mem-04",
          name: "Marco Villanueva",
          email: "marco.v@gmail.com",
          avatar: avatarSvg("MV", "#D49B4B"),
          verified21: true,
          ordersCount: 5,
          lifetimeSpend: 58900,
          lockerNo: "LOCKER #019",
          tier: "KEYHOLDER",
          suspended: false,
          lastLogin: "23:24"
        },
        {
          id: "mem-05",
          name: "Camille Soriano",
          email: "camille.soriano@gmail.com",
          avatar: avatarSvg("CS", "#E6A4B4"),
          verified21: true,
          ordersCount: 3,
          lifetimeSpend: 24860,
          lockerNo: "UNASSIGNED",
          tier: "GUEST",
          suspended: false,
          lastLogin: "23:09"
        },
        {
          id: "mem-06",
          name: "Sofia Reyes",
          email: "sofia.reyes@gmail.com",
          avatar: avatarSvg("SR", "#D94E28"),
          verified21: true,
          ordersCount: 2,
          lifetimeSpend: 11420,
          lockerNo: "UNASSIGNED",
          tier: "GUEST",
          suspended: false,
          lastLogin: "23:48"
        }
      ],
      notifications: [
        { id: "nt-1", type: "ORDER", text: "New Bar Tab #RG-0419 from Elena Vance (₱6,895 • 60-Min Delivery)", time: "23:42", unread: true },
        { id: "nt-2", type: "STOCK", text: "LOW STOCK ALERT: Pink Champagne Aesthetic — Cuvée down to 3 bottles", time: "23:31", unread: true },
        { id: "nt-3", type: "STOCK", text: "LOW STOCK ALERT: Quadro Whisky — Mizunara Cask down to 4 bottles", time: "23:15", unread: true },
        { id: "nt-4", type: "AUTH", text: "Google Keyholder sign-in: sofia.reyes@gmail.com (21+ Verified)", time: "23:48", unread: true },
        { id: "nt-5", type: "FLOOR", text: "Table C1 (Private Cellar) exceeded ₱41,475 minimum spend (₱51,295)", time: "22:50", unread: false }
      ],
      auditLogs: [
        { id: "al-1", time: "23:49:12", actor: "sofia.reyes@gmail.com", category: "ORDER", action: "ORDER_CREATED", details: "#RG-0415 placed (₱4,375 • 60-Min Delivery • CASH)" },
        { id: "al-2", time: "23:48:04", actor: "sofia.reyes@gmail.com", category: "AUTH", action: "GOOGLE_SIGN_IN", details: "OAuth session verified (21+ Cebu)" },
        { id: "al-3", time: "23:42:19", actor: "elena.vance@gmail.com", category: "ORDER", action: "ORDER_CREATED", details: "#RG-0419 paid via GCASH (₱6,895 + Crystal Ice)" },
        { id: "al-4", time: "23:31:05", actor: "system@rouge.cebu", category: "INVENTORY", action: "LOW_STOCK_TRIGGER", details: "Pink Champagne Aesthetic stock reached 3 units (< 5)" },
        { id: "al-5", time: "22:45:40", actor: "fredthomasmandaya123@gmail.com", category: "FLOOR", action: "TABLE_CHECK_IN", details: "Checked in Rafael Tan (9 guests) at Private Cellar C1" },
        { id: "al-6", time: "22:00:00", actor: "fredthomasmandaya123@gmail.com", category: "SETTINGS", action: "DOORS_OPENED", details: "Live storefront club status switched to DOORS OPEN" }
      ],
      hourlyRevenue: [
        { label: "21:00", delivery: 8400, table: 14200, bottles: 9 },
        { label: "22:00", delivery: 14600, table: 34800, bottles: 18 },
        { label: "23:00", delivery: 21450, table: 52100, bottles: 29 },
        { label: "00:00", delivery: 18900, table: 46500, bottles: 25 },
        { label: "01:00", delivery: 12300, table: 38200, bottles: 19 },
        { label: "02:00", delivery: 7800, table: 24900, bottles: 13 }
      ],
      weeklyRevenue: [
        { label: "MON", delivery: 24500, table: 31000, bottles: 22 },
        { label: "TUE", delivery: 28100, table: 36400, bottles: 26 },
        { label: "WED", delivery: 33200, table: 48900, bottles: 35 },
        { label: "THU", delivery: 41600, table: 82400, bottles: 51 },
        { label: "FRI", delivery: 54900, table: 126500, bottles: 76 },
        { label: "SAT", delivery: 62300, table: 148200, bottles: 89 },
        { label: "SUN", delivery: 38400, table: 69100, bottles: 44 }
      ]
    };
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const seed = defaultSeedData();
        return {
          ...seed,
          ...parsed,
          settings: { ...seed.settings, ...(parsed.settings || {}), payments: { ...seed.settings.payments, ...(parsed.settings?.payments || {}) } }
        };
      }
    } catch {}
    const fresh = defaultSeedData();
    saveStore(fresh, false);
    return fresh;
  }

  let data = null;
  const listeners = new Set();

  function emit() {
    listeners.forEach((fn) => {
      try {
        fn(data);
      } catch {}
    });
  }

  function saveStore(next = data, notify = true) {
    data = next;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch {}
    if (notify) emit();
  }

  data = loadStore();

  function pushAudit(actor, category, action, details) {
    data.auditLogs.unshift({
      id: "al-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5),
      time: nowTimeLabel(),
      actor: actor || "admin@rouge.cebu",
      category,
      action,
      details
    });
    if (data.auditLogs.length > 150) data.auditLogs.length = 150;

    // Best-effort mirror to Supabase when authenticated
    const sb = window.supabaseClient;
    if (sb) {
      sb.from("rouge_audit_logs")
        .insert({ actor_email: actor || "admin@rouge.cebu", category, action, details })
        .then(() => {})
        .catch(() => {});
    }
  }

  function pushNotification(type, text) {
    data.notifications.unshift({
      id: "nt-" + Date.now(),
      type,
      text,
      time: nowTimeLabel().slice(0, 5),
      unread: true
    });
    if (data.notifications.length > 40) data.notifications.length = 40;
  }

  // Listen for live updates across browser tabs (Storefront <-> ROUGE COMMAND)
  window.addEventListener("storage", (e) => {
    if (e.key === STORE_KEY && e.newValue) {
      try {
        data = JSON.parse(e.newValue);
        emit();
      } catch {}
    }
  });

  // Optional Supabase Realtime bridge
  function initSupabaseSync() {
    const sb = window.supabaseClient;
    if (!sb) return;
    try {
      sb.channel("rouge-command-live")
        .on("postgres_changes", { event: "*", schema: "public", table: "rouge_orders" }, (payload) => {
          if (payload.eventType === "INSERT" && payload.new) {
            const o = payload.new;
            if (!data.orders.some((x) => x.id === o.order_code)) {
              data.orders.unshift({
                id: o.order_code,
                customerName: o.customer_name || "Google Guest",
                customerEmail: o.customer_email || "",
                avatar: o.customer_avatar || avatarSvg("RG", "#C81D35"),
                fulfillment: o.fulfillment_mode,
                destination: o.destination_label || "Cebu City",
                paymentMethod: o.payment_method || "GCASH",
                paymentStatus: o.payment_status || "PAID",
                status: o.dispatch_status || "NEW",
                hasCrystalIce: Boolean(o.has_crystal_ice),
                items: Array.isArray(o.items) ? o.items : [],
                subtotal: o.subtotal_php || 0,
                deliveryFee: o.delivery_fee_php || 0,
                total: o.total_php || 0,
                createdAt: nowTimeLabel().slice(0, 5)
              });
              pushNotification("ORDER", `Live Supabase order #${o.order_code} (${formatPHP(o.total_php)})`);
              saveStore(data, true);
            }
          }
        })
        .subscribe();
    } catch {}
  }

  window.RougeStore = {
    ADMIN_WHITELIST,
    formatPHP,
    avatarSvg,
    getState: () => data,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    isAdminUser(user) {
      if (!user) return false;
      const email = String(user.email || "").toLowerCase().trim();
      return user.role === "admin" || ADMIN_WHITELIST.includes(email);
    },
    updateSettings(patch, actor) {
      data.settings = {
        ...data.settings,
        ...patch,
        payments: { ...data.settings.payments, ...(patch.payments || {}) }
      };
      pushAudit(actor, "SETTINGS", "SETTINGS_UPDATED", Object.keys(patch).join(", "));
      saveStore(data, true);

      const sb = window.supabaseClient;
      if (sb) {
        sb.from("rouge_settings")
          .upsert({
            id: "global",
            doors_open: data.settings.doorsOpen,
            header_banner: data.settings.headerBanner,
            marquee_text: data.settings.marqueeText,
            cutscene_mode: data.settings.cutsceneMode,
            accepting_deliveries: data.settings.acceptingDeliveries,
            free_delivery_threshold_php: data.settings.freeDeliveryThreshold,
            delivery_fee_php: data.settings.deliveryFee,
            vip_table_min_php: data.settings.vipTableMin,
            payment_gcash: data.settings.payments.gcash,
            payment_card: data.settings.payments.card,
            payment_cod: data.settings.payments.cod
          })
          .then(() => {})
          .catch(() => {});
      }
    },
    recordStorefrontOrder(orderInput) {
      const order = {
        id: orderInput.id || "RG-" + Math.floor(1000 + Math.random() * 9000),
        customerName: orderInput.customerName || "Google Keyholder",
        customerEmail: orderInput.customerEmail || "guest@gmail.com",
        avatar: orderInput.avatar || avatarSvg("GK", "#C81D35"),
        fulfillment: orderInput.fulfillment || "delivery",
        destination: orderInput.destination || (orderInput.fulfillment === "pickup" ? "ROUGE CEBU TABLE" : "Cebu City (60-Min Chilled)"),
        paymentMethod: orderInput.paymentMethod || "GCASH",
        paymentStatus: orderInput.paymentStatus || "PAID",
        status: "NEW",
        hasCrystalIce: Boolean(orderInput.hasCrystalIce),
        items: orderInput.items || [],
        subtotal: orderInput.subtotal || 0,
        deliveryFee: orderInput.deliveryFee || 0,
        total: orderInput.total || 0,
        createdAt: nowTimeLabel().slice(0, 5)
      };
      data.orders.unshift(order);
      pushNotification("ORDER", `New Bar Tab #${order.id} from ${order.customerName} (${formatPHP(order.total)})`);
      pushAudit(order.customerEmail, "ORDER", "ORDER_CREATED", `#${order.id} (${formatPHP(order.total)} • ${order.fulfillment})`);
      saveStore(data, true);

      const sb = window.supabaseClient;
      if (sb) {
        sb.from("rouge_orders")
          .insert({
            order_code: order.id,
            customer_name: order.customerName,
            customer_email: order.customerEmail,
            fulfillment_mode: order.fulfillment,
            destination_label: order.destination,
            items: order.items,
            has_crystal_ice: order.hasCrystalIce,
            subtotal_php: order.subtotal,
            delivery_fee_php: order.deliveryFee,
            total_php: order.total,
            payment_method: order.paymentMethod,
            payment_status: order.paymentStatus,
            dispatch_status: "NEW",
            age_confirmed_21: true
          })
          .then(() => {})
          .catch(() => {});
      }
      return order;
    },
    recordStorefrontReservation(resInput) {
      const targetTable =
        data.tables.find((t) => t.zone === resInput.zone && t.status === "AVAILABLE") ||
        data.tables.find((t) => t.status === "AVAILABLE");
      if (targetTable) {
        targetTable.status = "RESERVED";
        targetTable.guestName = resInput.guestName;
        targetTable.partySize = parseInt(resInput.partySize, 10) || 4;
        targetTable.arrivalTime = "22:30";
        targetTable.minSpend = resInput.minSpend || data.settings.vipTableMin;
        targetTable.bottles = resInput.bottles || [];
      }
      pushNotification("FLOOR", `New VIP Table reservation: ${resInput.guestName} (${resInput.zone} • ${resInput.night})`);
      pushAudit(resInput.guestContact || "guest", "FLOOR", "TABLE_RESERVED", `${resInput.guestName} booked ${resInput.zone} (${formatPHP(resInput.minSpend)})`);
      saveStore(data, true);

      const sb = window.supabaseClient;
      if (sb) {
        sb.from("rouge_table_reservations")
          .insert({
            pass_code: resInput.passCode || "ROUGE-VIP-" + Math.random().toString(36).slice(2, 6).toUpperCase(),
            table_code: targetTable ? targetTable.code : "B1",
            guest_name: resInput.guestName,
            guest_contact: resInput.guestContact || "",
            event_night: resInput.night || "FRI 28 NOV",
            party_size: String(resInput.partySize || "4 Guests"),
            table_zone: resInput.zone || "BOOTH",
            min_spend_php: resInput.minSpend || 22330,
            preordered_bottle_skus: resInput.bottleIds || [],
            status: "RESERVED"
          })
          .then(() => {})
          .catch(() => {});
      }
    },
    recordGoogleSignIn(user) {
      if (!user || !user.email) return;
      const existing = data.members.find((m) => m.email.toLowerCase() === user.email.toLowerCase());
      if (existing) {
        existing.lastLogin = "Online now";
        existing.name = user.name || existing.name;
      } else {
        const initials = (user.name || "GK").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
        data.members.unshift({
          id: "mem-" + Date.now(),
          name: user.name || "Google Guest",
          email: user.email,
          avatar: user.avatar || avatarSvg(initials, "#C81D35"),
          verified21: true,
          ordersCount: 0,
          lifetimeSpend: 0,
          lockerNo: "UNASSIGNED",
          tier: "GUEST",
          suspended: false,
          lastLogin: "Online now"
        });
      }
      pushNotification("AUTH", `Google Keyholder sign-in: ${user.email}`);
      pushAudit(user.email, "AUTH", "GOOGLE_SIGN_IN", `${user.name} signed in via Google OAuth`);
      saveStore(data, true);
    },
    advanceOrderStatus(orderId, nextStatus, actor) {
      const order = data.orders.find((o) => o.id === orderId);
      if (!order) return;
      order.status = nextStatus;
      pushAudit(actor, "ORDER", "ORDER_STATUS_CHANGED", `#${orderId} → ${nextStatus}`);
      saveStore(data, true);
    },
    updateOrderPayment(orderId, paymentStatus, actor) {
      const order = data.orders.find((o) => o.id === orderId);
      if (!order) return;
      order.paymentStatus = paymentStatus;
      if (paymentStatus === "REFUNDED") order.status = "CANCELLED";
      pushAudit(actor, "ORDER", "PAYMENT_UPDATED", `#${orderId} marked ${paymentStatus}`);
      saveStore(data, true);
    },
    adjustStock(productId, delta, actor) {
      const item = data.inventory.find((p) => p.id === productId);
      if (!item) return;
      item.stock = Math.max(0, (item.stock || 0) + delta);
      if (item.stock < 5) {
        pushNotification("STOCK", `LOW STOCK ALERT: ${item.name} down to ${item.stock} units`);
      }
      pushAudit(actor, "INVENTORY", "STOCK_ADJUSTED", `${item.name} stock → ${item.stock}`);
      saveStore(data, true);
    },
    toggleProductVisible(productId, actor) {
      const item = data.inventory.find((p) => p.id === productId);
      if (!item) return;
      item.visible = !item.visible;
      pushAudit(actor, "INVENTORY", "VISIBILITY_TOGGLED", `${item.name} → ${item.visible ? "VISIBLE" : "SOLD OUT"}`);
      saveStore(data, true);
    },
    updateProductPrice(productId, newPrice, actor) {
      const item = data.inventory.find((p) => p.id === productId);
      if (!item) return;
      const oldPrice = item.price;
      item.price = Math.max(0, Math.round(Number(newPrice) || 0));
      pushAudit(actor, "INVENTORY", "PRICE_UPDATED", `${item.name}: ${formatPHP(oldPrice)} → ${formatPHP(item.price)}`);
      saveStore(data, true);
    },
    upsertProduct(prod, actor) {
      const idx = data.inventory.findIndex((p) => p.id === prod.id);
      if (idx >= 0) {
        data.inventory[idx] = { ...data.inventory[idx], ...prod };
        pushAudit(actor, "INVENTORY", "PRODUCT_UPDATED", `${prod.name} (${formatPHP(prod.price)})`);
      } else {
        const created = {
          ...prod,
          id: prod.id || "sku-" + Date.now(),
          sku: prod.sku || "RG-" + Math.floor(100 + Math.random() * 899),
          visible: true,
          salesTonight: 0
        };
        data.inventory.unshift(created);
        pushAudit(actor, "INVENTORY", "PRODUCT_ADDED", `${created.name} (${formatPHP(created.price)})`);
      }
      saveStore(data, true);
    },
    updateTable(code, patch, actor) {
      const t = data.tables.find((x) => x.code === code);
      if (!t) return;
      Object.assign(t, patch);
      pushAudit(actor, "FLOOR", "TABLE_UPDATED", `Table ${code} (${t.zone}) → ${t.status} (${t.guestName || "Open"})`);
      saveStore(data, true);
    },
    upsertEvent(ev, actor) {
      const idx = data.events.findIndex((e) => e.id === ev.id);
      if (idx >= 0) {
        data.events[idx] = { ...data.events[idx], ...ev };
        pushAudit(actor, "SETTINGS", "EVENT_UPDATED", `${ev.title} (${ev.djName})`);
      } else {
        data.events.push({ ...ev, id: "ev-" + Date.now() });
        pushAudit(actor, "SETTINGS", "EVENT_CREATED", `${ev.title} (${ev.djName})`);
      }
      saveStore(data, true);
    },
    deleteEvent(eventId, actor) {
      const ev = data.events.find((e) => e.id === eventId);
      data.events = data.events.filter((e) => e.id !== eventId);
      if (ev) pushAudit(actor, "SETTINGS", "EVENT_DELETED", ev.title);
      saveStore(data, true);
    },
    updateMember(memberId, patch, actor) {
      const m = data.members.find((x) => x.id === memberId);
      if (!m) return;
      Object.assign(m, patch);
      pushAudit(actor, "CRM", "MEMBER_UPDATED", `${m.email} → ${m.tier} / ${m.lockerNo}${m.suspended ? " [SUSPENDED]" : ""}`);
      saveStore(data, true);
    },
    markAllNotificationsRead() {
      data.notifications.forEach((n) => (n.unread = false));
      saveStore(data, true);
    },
    resetDemoData() {
      const fresh = defaultSeedData();
      saveStore(fresh, true);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSupabaseSync);
  } else {
    initSupabaseSync();
  }
})();
