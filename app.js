// ============================================================================
// ROUGE MANILA — UNDERGROUND SONIC CLUB & CRAFT SPIRITS VAULT
// Liquid Caustic Canvas, Sticky Pour Ritual, 18-Item Anti-Grid Vault, Bar Tab
// ============================================================================

const FREE_DELIVERY_THRESHOLD = 120;
const DELIVERY_FEE = 14;

// 1. SECTION 2: THE POUR RITUAL (3 SIGNATURE SENSORY SHOWCASES)
const RITUAL_DRINKS = [
  {
    id: "bc-01",
    index: "01 / 03",
    name: "Smoked Hinoki Old Fashioned",
    batch: "28.5% ABV • 500ML • BATCH 014",
    price: 48,
    glow: "radial-gradient(circle at 50% 42%, rgba(212, 155, 75, 0.34), transparent 62%)",
    gaugeColor: "#D49B4B",
    image: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1000&q=85",
    story: "Japanese blended whisky rested twelve days over charred hinoki cypress and Okinawa black sugar. Opens with toasted cedar smoke and settles into velvet dark caramel across the palate.",
    glassware: "Heavy Crystal Rocks • 2-inch Clear Block",
    music: "Pairs with 114 BPM Tokyo jazz dub & low tungsten light",
    gauges: { smoky: 92, bitter: 58, citrus: 44, botanical: 48 }
  },
  {
    id: "bc-02",
    index: "02 / 03",
    name: "Blood Orange Velvet Negroni",
    batch: "24.5% ABV • 500ML • BATCH 021",
    price: 46,
    glow: "radial-gradient(circle at 50% 42%, rgba(217, 78, 40, 0.34), transparent 62%)",
    gaugeColor: "#D94E28",
    image: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=1000&q=85",
    story: "Dry copper-pot gin, Sicilian blood orange oleo, cacao-nib sweet vermouth, and bitter crimson aperitivo. Silky tension between bright zesty acidity and dry herbal bitterness.",
    glassware: "Chilled Double Old Fashioned • Flamed Orange Twist",
    music: "Pairs with 118 BPM deep house & velvet basslines",
    gauges: { smoky: 26, bitter: 88, citrus: 82, botanical: 76 }
  },
  {
    id: "bc-03",
    index: "03 / 03",
    name: "Electric Yuzu & Shiso Highball",
    batch: "19.0% ABV • 500ML • BATCH 009",
    price: 44,
    glow: "radial-gradient(circle at 50% 42%, rgba(199, 255, 78, 0.22), transparent 62%)",
    gaugeColor: "#C7FF4E",
    image: "https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=1000&q=85",
    story: "Cold-macerated Kochi yuzu peel, distilled red shiso leaf, and crisp barley shochu balanced for razor-clean high-carbonation pours. Aromatic, electric, and built for 02:00 AM clarity.",
    glassware: "Frosted Thin-Wall Collins • Spear Ice & Shiso Leaf",
    music: "Pairs with 124 BPM Shibuya vinyl grooves & no-flash strobe",
    gauges: { smoky: 15, bitter: 38, citrus: 95, botanical: 90 }
  }
];

// 2. SECTION 3: THE SPIRITS VAULT — EXACTLY 18 ITEMS MATCHING TAB COUNTS
// Counts: Bottled Cocktails [06], Rare Spirits [05], Club Packs [04], Zero-Proof [03] = 18 Total
const VAULT_PRODUCTS = [
  // BOTTLED COCKTAILS [06]
  {
    id: "bc-01",
    name: "Smoked Hinoki Old Fashioned",
    category: "Bottled Cocktails",
    tag: "WHISKY • HINOKI • BLACK SUGAR",
    abv: "28.5% ABV",
    volume: "500ML • BATCH 014",
    price: 48,
    wide: true,
    badge: "BARTENDER'S CUT",
    image: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1100&q=85",
    hoverImage: "https://images.unsplash.com/photo-1527281400683-1aae777175f8?auto=format&fit=crop&w=1100&q=85",
    ritual: "Pour 85ml over a hand-carved crystal block. Express an orange zest strip and rest 20 seconds.",
    music: "114 BPM Tokyo dub jazz",
    gauges: { smoky: 92, bitter: 58, citrus: 44, botanical: 48 }
  },
  {
    id: "bc-02",
    name: "Blood Orange Velvet Negroni",
    category: "Bottled Cocktails",
    tag: "GIN • BLOOD ORANGE • CACAO",
    abv: "24.5% ABV",
    volume: "500ML • BATCH 021",
    price: 46,
    wide: false,
    badge: "",
    image: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=900&q=85",
    hoverImage: "https://images.unsplash.com/photo-1575037614876-c38a4d44f5b8?auto=format&fit=crop&w=900&q=85",
    ritual: "Serve chilled at 3°C over a single clear cube with a dehydrated blood orange wheel.",
    music: "118 BPM deep house",
    gauges: { smoky: 26, bitter: 88, citrus: 82, botanical: 76 }
  },
  {
    id: "bc-03",
    name: "Electric Yuzu & Shiso Highball",
    category: "Bottled Cocktails",
    tag: "SHOCHU • KOCHI YUZU • SHISO",
    abv: "19.0% ABV",
    volume: "500ML • BATCH 009",
    price: 44,
    wide: false,
    badge: "",
    image: "https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=900&q=85",
    hoverImage: "https://images.unsplash.com/photo-1563223771-5fe4038fbfc9?auto=format&fit=crop&w=900&q=85",
    ritual: "Top 70ml concentrate with chilled triple-filtered soda over a crystal spear.",
    music: "124 BPM Shibuya vinyl",
    gauges: { smoky: 15, bitter: 38, citrus: 95, botanical: 90 }
  },
  {
    id: "bc-04",
    name: "Oaxaca Hibiscus Mezcalita",
    category: "Bottled Cocktails",
    tag: "MEZCAL • HIBISCUS • CHILI",
    abv: "22.0% ABV",
    volume: "500ML • BATCH 011",
    price: 49,
    wide: false,
    badge: "",
    image: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=900&q=85",
    hoverImage: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=900&q=85",
    ritual: "Shake briskly with cracked ice and strain into a half-rimmed volcanic salt rocks glass.",
    music: "116 BPM percussive afro-house",
    gauges: { smoky: 86, bitter: 45, citrus: 78, botanical: 62 }
  },
  {
    id: "bc-05",
    name: "Black Sesame Espresso Martini",
    category: "Bottled Cocktails",
    tag: "VODKA • RISTRETTO • SESAME",
    abv: "21.5% ABV",
    volume: "500ML • BATCH 018",
    price: 45,
    wide: false,
    badge: "",
    image: "https://images.unsplash.com/photo-1545438102-799c3991ffb2?auto=format&fit=crop&w=900&q=85",
    hoverImage: "https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=900&q=85",
    ritual: "Hard shake 90ml with ice for 12 seconds to lift toasted sesame micro-crema into a coupe.",
    music: "120 BPM Parisian nu-disco",
    gauges: { smoky: 48, bitter: 76, citrus: 18, botanical: 34 }
  },
  {
    id: "bc-06",
    name: "Clarified Fig & Cognac Milk Punch",
    category: "Bottled Cocktails",
    tag: "COGNAC • BLACK FIG • OOLONG",
    abv: "23.0% ABV",
    volume: "500ML • BATCH 006",
    price: 56,
    wide: false,
    badge: "",
    image: "https://images.unsplash.com/photo-1575037614876-c38a4d44f5b8?auto=format&fit=crop&w=900&q=85",
    hoverImage: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=900&q=85",
    ritual: "Serve neat from the freezer in a stemmed Nick & Nora glass—crystal clear and weightless.",
    music: "105 BPM midnight ambient soul",
    gauges: { smoky: 35, bitter: 42, citrus: 54, botanical: 74 }
  },

  // RARE SPIRITS [05]
  {
    id: "rs-01",
    name: "Atelier Mizunara Cask Single Malt",
    category: "Rare Spirits",
    tag: "JAPANESE OAK • SANDALWOOD • FIG",
    abv: "46.0% ABV",
    volume: "700ML • CASK 042",
    price: 145,
    wide: true,
    badge: "BARTENDER'S CUT",
    image: "https://images.unsplash.com/photo-1527281400683-1aae777175f8?auto=format&fit=crop&w=1100&q=85",
    hoverImage: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1100&q=85",
    ritual: "Enjoy neat in a Glencairn glass with two drops of cold spring water to open incense aromatics.",
    music: "Late-night modal jazz on vinyl",
    gauges: { smoky: 74, bitter: 40, citrus: 38, botanical: 68 }
  },
  {
    id: "rs-02",
    name: "Kyoto Copper-Pot Sansho Gin",
    category: "Rare Spirits",
    tag: "JUNIPER • SANSHO • YUZU PEEL",
    abv: "43.5% ABV",
    volume: "700ML • LOT 08",
    price: 78,
    wide: false,
    badge: "",
    image: "https://images.unsplash.com/photo-1563223771-5fe4038fbfc9?auto=format&fit=crop&w=900&q=85",
    hoverImage: "https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=900&q=85",
    ritual: "Build a bone-dry 5:1 Martini with frozen glassware and a lemon oil mist.",
    music: "118 BPM Berlin minimal",
    gauges: { smoky: 12, bitter: 52, citrus: 88, botanical: 96 }
  },
  {
    id: "rs-03",
    name: "Tobalá Wild Agave Mezcal",
    category: "Rare Spirits",
    tag: "WILD AGAVE • ROASTED PINE • MINERAL",
    abv: "47.2% ABV",
    volume: "750ML • 180 BOTTLES",
    price: 118,
    wide: false,
    badge: "",
    image: "https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=900&q=85",
    hoverImage: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=900&q=85",
    ritual: "Sip slowly from a clay copita alongside charred blood orange slices.",
    music: "112 BPM slow-burn downtempo",
    gauges: { smoky: 95, bitter: 36, citrus: 62, botanical: 78 }
  },
  {
    id: "rs-04",
    name: "Domaine Rouge Natural Pinot Noir",
    category: "Rare Spirits",
    tag: "UNFILTERED • WILD CHERRY • EARTH",
    abv: "13.0% ABV",
    volume: "750ML • VINTAGE 2022",
    price: 68,
    wide: false,
    badge: "",
    image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=900&q=85",
    hoverImage: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=900&q=85",
    ritual: "Serve slightly cellar-chilled (14°C) in a wide Burgundy bowl.",
    music: "French soul & analog Rhodes",
    gauges: { smoky: 28, bitter: 44, citrus: 32, botanical: 72 }
  },
  {
    id: "rs-05",
    name: "Single Barrel Cask Rum — 12 Yr",
    category: "Rare Spirits",
    tag: "MOLASSES • DARK CACAO • CLOVE",
    abv: "51.0% ABV",
    volume: "700ML • BARREL 19",
    price: 108,
    wide: false,
    badge: "",
    image: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=900&q=85",
    hoverImage: "https://images.unsplash.com/photo-1527281400683-1aae777175f8?auto=format&fit=crop&w=900&q=85",
    ritual: "Pour neat over a single slow-melt sphere after midnight.",
    music: "Dub reggae & warm sub-bass",
    gauges: { smoky: 76, bitter: 48, citrus: 30, botanical: 60 }
  },

  // CLUB PACKS [04]
  {
    id: "cp-01",
    name: "Midnight Table Pack (3 Bottles + Ice)",
    category: "Club Packs",
    tag: "NEGRONI • OLD FASHIONED • YUZU",
    abv: "24.0% AVG",
    volume: "3 × 500ML + CRYSTAL ICE",
    price: 185,
    wide: false,
    badge: "",
    image: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=900&q=85",
    hoverImage: "https://images.unsplash.com/photo-1575037614876-c38a4d44f5b8?auto=format&fit=crop&w=900&q=85",
    ritual: "Complete house hosting kit for 6–8 guests with insulated black thermal cooler & garnish tin.",
    music: "Full Friday night club soundtrack",
    gauges: { smoky: 75, bitter: 72, citrus: 80, botanical: 78 }
  },
  {
    id: "cp-02",
    name: "Vinyl & Negroni Collector Vault",
    category: "Club Packs",
    tag: "500ML NEGRONI • 180G HOUSE LP",
    abv: "24.5% ABV",
    volume: "LIMITED 100 COPIES",
    price: 112,
    wide: true,
    badge: "BARTENDER'S CUT",
    image: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1100&q=85",
    hoverImage: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=1100&q=85",
    ritual: "Drop the needle on Side A of ROUGE Vol. 04 while stirring two velvet negronis.",
    music: "Includes numbered 180g pressing",
    gauges: { smoky: 30, bitter: 88, citrus: 82, botanical: 76 }
  },
  {
    id: "cp-03",
    name: "Afterhours Tasting Flight (4 × 200ml)",
    category: "Club Packs",
    tag: "CURATED QUARTET • TASTING DECK",
    abv: "23.5% AVG",
    volume: "4 × 200ML WAX-SEALED",
    price: 88,
    wide: false,
    badge: "",
    image: "https://images.unsplash.com/photo-1575037614876-c38a4d44f5b8?auto=format&fit=crop&w=900&q=85",
    hoverImage: "https://images.unsplash.com/photo-1545438102-799c3991ffb2?auto=format&fit=crop&w=900&q=85",
    ritual: "Four pocket-sized pours of our signature list with QR vinyl pairing cards.",
    music: "4 curated room playlists",
    gauges: { smoky: 68, bitter: 66, citrus: 72, botanical: 70 }
  },
  {
    id: "cp-04",
    name: "Host's Crystal Glassware & Ice Kit",
    category: "Club Packs",
    tag: "2 ROCKS GLASSES • 12 ICE BLOCKS",
    abv: "ACCESSORY",
    volume: "HAND-BLOWN CRYSTAL",
    price: 94,
    wide: false,
    badge: "",
    image: "https://images.unsplash.com/photo-1527281400683-1aae777175f8?auto=format&fit=crop&w=900&q=85",
    hoverImage: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=900&q=85",
    ritual: "Two weighted obsidian-base crystal tumblers paired with 12 clear directional ice cubes.",
    music: "Built for quiet listening rooms",
    gauges: { smoky: 0, bitter: 0, citrus: 0, botanical: 0 }
  },

  // ZERO-PROOF [03]
  {
    id: "zp-01",
    name: "Smoked Gentian & Blood Orange Spritz",
    category: "Zero-Proof",
    tag: "0.0% • GENTIAN ROOT • SMOKE",
    abv: "0.0% ABV",
    volume: "500ML • BOTANICAL",
    price: 34,
    wide: false,
    badge: "",
    image: "https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=900&q=85",
    hoverImage: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=900&q=85",
    ritual: "Complex aperitivo bite distilled without alcohol. Pour over clear ice with rosemary.",
    music: "118 BPM sunset warm-up",
    gauges: { smoky: 42, bitter: 82, citrus: 86, botanical: 92 }
  },
  {
    id: "zp-02",
    name: "Hinoki & Bergamot Distilled Tonic",
    category: "Zero-Proof",
    tag: "0.0% • CYPRESS • BERGAMOT",
    abv: "0.0% ABV",
    volume: "500ML • BOTANICAL",
    price: 32,
    wide: false,
    badge: "",
    image: "https://images.unsplash.com/photo-1563223771-5fe4038fbfc9?auto=format&fit=crop&w=900&q=85",
    hoverImage: "https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=900&q=85",
    ritual: "Steam-distilled Japanese cedar and Calabrian bergamot—crisp, aromatic, and dry.",
    music: "Daytime vinyl & late-night driving",
    gauges: { smoky: 36, bitter: 45, citrus: 90, botanical: 96 }
  },
  {
    id: "zp-03",
    name: "Roasted Oolong & Black Cherry Elixir",
    category: "Zero-Proof",
    tag: "0.0% • OOLONG • TART CHERRY",
    abv: "0.0% ABV",
    volume: "500ML • BOTANICAL",
    price: 36,
    wide: false,
    badge: "",
    image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=900&q=85",
    hoverImage: "https://images.unsplash.com/photo-1545438102-799c3991ffb2?auto=format&fit=crop&w=900&q=85",
    ritual: "Tannic, wine-like dark fruit complexity cold-steeped 24 hours in roasted Taiwanese oolong.",
    music: "110 BPM nocturnal soul",
    gauges: { smoky: 54, bitter: 64, citrus: 35, botanical: 84 }
  }
];

const CRYSTAL_ICE_ITEM = {
  id: "upsell-crystal-ice",
  name: "Hand-Carved Crystal Ice Cubes (6 Blocks)",
  category: "Bartender Essential",
  tag: "CLEAR SLOW-MELT • 2-INCH",
  abv: "0.0% ABV",
  price: 12,
  image: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=400&q=80"
};

// ============================================================================
// 3. STATE MANAGEMENT
// ============================================================================
function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

const state = {
  ageVerified: true,
  activeCategory: "all",
  fulfillment: "delivery", // "delivery" | "pickup"
  cart: safeRead("rouge_flagship_tab", []),
  booking: {
    night: "FRI 28 NOV — Resident Night",
    party: "4 Guests",
    zone: "BOOTH",
    minSpend: 380,
    bottles: []
  },
  activeRitualIdx: 0,
  conciergeContext: "Guestlist",
  soundPlaying: false
};

// ============================================================================
// 4. DARK LIQUID CAUSTIC CANVAS (THRESHOLD HERO BACKGROUND)
// ============================================================================
function initCausticCanvas() {
  const canvas = document.getElementById("causticCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let t = 0;

  function resize() {
    w = canvas.width = canvas.offsetWidth || window.innerWidth;
    h = canvas.height = canvas.offsetHeight || window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  function frame() {
    t += 0.0045;
    ctx.fillStyle = "#0C0B0B";
    ctx.fillRect(0, 0, w, h);

    // Three slow-moving obsidian liquid caustic orbs (vermilion, amber, smoke)
    const orbs = [
      {
        x: w * (0.5 + 0.22 * Math.sin(t * 0.9)),
        y: h * (0.44 + 0.14 * Math.cos(t * 0.7)),
        r: Math.max(w, h) * 0.42,
        color: "rgba(217, 78, 40, 0.14)"
      },
      {
        x: w * (0.48 + 0.26 * Math.cos(t * 0.65)),
        y: h * (0.55 + 0.16 * Math.sin(t * 0.8)),
        r: Math.max(w, h) * 0.38,
        color: "rgba(212, 155, 75, 0.11)"
      },
      {
        x: w * (0.52 + 0.18 * Math.sin(t * 1.1 + 2)),
        y: h * (0.36 + 0.12 * Math.cos(t * 0.95 + 1)),
        r: Math.max(w, h) * 0.3,
        color: "rgba(244, 240, 232, 0.04)"
      }
    ];

    for (const o of orbs) {
      const grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
      grad.addColorStop(0, o.color);
      grad.addColorStop(1, "rgba(12, 11, 11, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// ============================================================================
// 5. CUSTOM MAGNETIC CURSOR & 3D KEYHOLDER CARD TILT
// ============================================================================
function initCursorAndPhysics() {
  const cursor = document.getElementById("customCursor");
  const label = document.getElementById("cursorLabel");
  if (cursor && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;

    document.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.classList.add("visible");

      const target = e.target.closest("[data-cursor]");
      if (target) {
        cursor.classList.add("expanded");
        label.textContent = target.getAttribute("data-cursor");
      } else {
        cursor.classList.remove("expanded");
        label.textContent = "";
      }
    });

    document.addEventListener("mouseleave", () => cursor.classList.remove("visible"));

    function loop() {
      curX += (mouseX - curX) * 0.18;
      curY += (mouseY - curY) * 0.18;
      cursor.style.left = `${curX}px`;
      cursor.style.top = `${curY}px`;
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  // 3D Tilt on Keyholder Membership Card
  const card = document.getElementById("keyholderCard");
  const glare = document.getElementById("keyholderGlare");
  if (card) {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotY = (px - 0.5) * 16;
      const rotX = (0.5 - py) * 14;
      card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      if (glare) {
        glare.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(244, 240, 232, 0.22), transparent 55%)`;
      }
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg)";
    });
  }
}

// ============================================================================
// 6. SCROLL CHOREOGRAPHY (THRESHOLD DOCKING + REVEALS + RITUAL OBSERVER)
// ============================================================================
function initScrollChoreography() {
  const header = document.getElementById("siteHeader");
  const emblem = document.getElementById("heroEmblem");

  function onScroll() {
    const y = window.scrollY;
    const vh = window.innerHeight || 800;

    // Dock wordmark into sticky header once past threshold
    header.classList.toggle("scrolled", y > vh * 0.55);

    // Subtle scale/fade of centerpiece logo as user scrolls away from 100dvh threshold
    if (emblem && y < vh) {
      const ratio = Math.min(1, y / (vh * 0.85));
      emblem.style.transform = `translateY(${ratio * -36}px) scale(${1 - ratio * 0.18})`;
      emblem.style.opacity = String(Math.max(0.08, 1 - ratio * 1.15));
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Masked text line reveals
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  document.querySelectorAll(".mask-reveal").forEach((el) => revealObserver.observe(el));
}

// ============================================================================
// 7. SECTION 2: THE POUR RITUAL RENDERER & INTERSECTION SYNC
// ============================================================================
function renderPourRitual() {
  const col = document.getElementById("ritualStepsCol");
  col.innerHTML = RITUAL_DRINKS.map(
    (drink, idx) => `
      <article
        class="ritual-step ${idx === 0 ? "active" : ""}"
        data-ritual-idx="${idx}"
        onclick="activateRitualDrink(${idx})"
      >
        <span class="mono-xs accent-amber">${escapeHtml(drink.index)} &mdash; SIGNATURE HOUSE RITUAL</span>
        <h3>${escapeHtml(drink.name)}</h3>
        <p class="ritual-sensory-copy">${escapeHtml(drink.story)}</p>

        <div class="ritual-specs-grid">
          <div class="ritual-spec">
            <span class="mono-xs muted">GLASSWARE &amp; ICE</span>
            <strong>${escapeHtml(drink.glassware)}</strong>
          </div>
          <div class="ritual-spec">
            <span class="mono-xs muted">SONIC PAIRING</span>
            <strong>${escapeHtml(drink.music)}</strong>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem;">
          <span class="mono-xs muted">${escapeHtml(drink.batch)}</span>
          <button
            type="button"
            class="btn-magnetic btn-vermilion"
            onclick="event.stopPropagation(); addToBarTab('${drink.id}')"
            data-cursor="ADD +"
          >
            ADD TO BAR TAB &mdash; $${drink.price}
          </button>
        </div>
      </article>
    `
  ).join("");

  // Sync sticky left showcase as user scrolls through right narrative cards
  const ritualObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const idx = Number(entry.target.getAttribute("data-ritual-idx"));
          activateRitualDrink(idx);
        }
      });
    },
    { rootMargin: "-35% 0px -35% 0px", threshold: 0.1 }
  );

  document.querySelectorAll(".ritual-step").forEach((step) => ritualObserver.observe(step));
  activateRitualDrink(0);
}

function activateRitualDrink(idx) {
  const drink = RITUAL_DRINKS[idx];
  if (!drink) return;
  state.activeRitualIdx = idx;

  document.querySelectorAll(".ritual-step").forEach((el, i) => {
    el.classList.toggle("active", i === idx);
  });

  document.getElementById("ritualBatchTag").textContent = drink.batch;
  document.getElementById("ritualIndexTag").textContent = drink.index;
  document.getElementById("ritualAmbientGlow").style.background = drink.glow;

  const imgEl = document.getElementById("ritualStageImg");
  if (imgEl.src !== drink.image) {
    imgEl.src = drink.image;
    imgEl.alt = drink.name;
  }

  const gaugeMap = [
    ["Smoky", drink.gauges.smoky],
    ["Bitter", drink.gauges.bitter],
    ["Citrus", drink.gauges.citrus],
    ["Botanical", drink.gauges.botanical]
  ];
  gaugeMap.forEach(([key, val]) => {
    const fill = document.getElementById(`gauge${key}`);
    const num = document.getElementById(`gauge${key}Val`);
    if (fill) {
      fill.style.width = `${val}%`;
      fill.style.background = drink.gaugeColor;
    }
    if (num) num.textContent = String(val);
  });
}

// ============================================================================
// 8. SECTION 3: THE SPIRITS VAULT (ANTI-GRID & QUICK-VIEW)
// ============================================================================
function setVaultCategory(cat) {
  state.activeCategory = cat;
  document.querySelectorAll(".vault-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.cat === cat);
  });
  renderVaultGrid();
}

function setFulfillmentMode(mode) {
  state.fulfillment = mode;
  document.querySelectorAll("[data-fulfill]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.fulfill === mode);
  });
  renderBarTab();
}

function renderVaultGrid() {
  const grid = document.getElementById("vaultGrid");
  const list =
    state.activeCategory === "all"
      ? VAULT_PRODUCTS
      : VAULT_PRODUCTS.filter((p) => p.category === state.activeCategory);

  grid.innerHTML = list
    .map((p) => {
      const wideClass = p.wide && state.activeCategory === "all" ? "featured-wide" : "";
      return `
        <article class="vault-card ${wideClass}">
          <div class="vault-card-media" onclick="openQuickView('${p.id}')" data-cursor="POUR">
            <img class="primary-img" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" />
            <img class="hover-img" src="${escapeHtml(p.hoverImage)}" alt="${escapeHtml(p.name)} pour view" loading="lazy" />

            <div class="vault-media-badges">
              ${p.badge ? `<span class="cut-badge mono-xs">${escapeHtml(p.badge)}</span>` : `<span></span>`}
              <span class="abv-badge mono-xs">${escapeHtml(p.abv)}</span>
            </div>

            <div class="vault-hover-actions" onclick="event.stopPropagation()">
              <button type="button" class="btn-quick-add" onclick="addToBarTab('${p.id}')" data-cursor="ADD +">
                QUICK ADD +
              </button>
              <button type="button" class="btn-tasting" onclick="openQuickView('${p.id}')" data-cursor="NOTES">
                TASTING NOTES
              </button>
            </div>
          </div>

          <div class="vault-card-body">
            <div class="vault-card-top">
              <h3>${escapeHtml(p.name)}</h3>
              <span class="vault-price">$${p.price}</span>
            </div>
            <span class="vault-tasting-tag mono-xs">${escapeHtml(p.tag)}</span>
            <span class="mono-xs muted" style="font-size:0.65rem;">${escapeHtml(p.volume)}</span>
          </div>
        </article>
      `;
    })
    .join("");
}

function openQuickView(productId) {
  const p = VAULT_PRODUCTS.find((item) => item.id === productId);
  if (!p) return;

  const content = document.getElementById("quickViewContent");
  content.innerHTML = `
    <div class="qv-photo">
      <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" />
    </div>
    <div class="qv-details">
      <span class="mono-xs accent-amber">${escapeHtml(p.category)} &bull; ${escapeHtml(p.abv)} &bull; ${escapeHtml(p.volume)}</span>
      <h3 id="qvTitle">${escapeHtml(p.name)}</h3>
      <p class="mono-xs muted" style="margin:0 0 1rem;">${escapeHtml(p.tag)}</p>
      <p style="font-size:0.94rem; color:rgba(244,240,232,0.85); margin:0 0 1.25rem;">${escapeHtml(p.ritual)}</p>

      <div class="flavor-gauges" style="margin-bottom:1.35rem;">
        <div class="gauge-row"><span class="mono-xs">SMOKY</span><div class="gauge-track"><div class="gauge-fill" style="width:${p.gauges.smoky}%;"></div></div><span class="mono-xs muted">${p.gauges.smoky}</span></div>
        <div class="gauge-row"><span class="mono-xs">BITTER</span><div class="gauge-track"><div class="gauge-fill" style="width:${p.gauges.bitter}%;"></div></div><span class="mono-xs muted">${p.gauges.bitter}</span></div>
        <div class="gauge-row"><span class="mono-xs">CITRUS</span><div class="gauge-track"><div class="gauge-fill" style="width:${p.gauges.citrus}%;"></div></div><span class="mono-xs muted">${p.gauges.citrus}</span></div>
        <div class="gauge-row"><span class="mono-xs">BOTANICAL</span><div class="gauge-track"><div class="gauge-fill" style="width:${p.gauges.botanical}%;"></div></div><span class="mono-xs muted">${p.gauges.botanical}</span></div>
      </div>

      <p class="mono-xs muted" style="margin:0 0 1.4rem;">SONIC PAIRING: ${escapeHtml(p.music)}</p>

      <button
        type="button"
        class="btn-magnetic btn-vermilion"
        style="width:100%; justify-content:center;"
        onclick="addToBarTab('${p.id}'); closeQuickView();"
      >
        ADD TO BAR TAB &mdash; $${p.price}
      </button>
    </div>
  `;

  document.getElementById("quickViewModal").classList.remove("hidden");
}

function closeQuickView() {
  document.getElementById("quickViewModal").classList.add("hidden");
}

// ============================================================================
// 9. SECTION 6: SLIDE-OVER "BAR TAB" LEDGER CART
// ============================================================================
function addToBarTab(productId) {
  const prod =
    productId === CRYSTAL_ICE_ITEM.id
      ? CRYSTAL_ICE_ITEM
      : VAULT_PRODUCTS.find((p) => p.id === productId);
  if (!prod) return;

  const existing = state.cart.find((c) => c.id === prod.id);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      id: prod.id,
      name: prod.name,
      tag: prod.tag,
      price: prod.price,
      image: prod.image,
      qty: 1
    });
  }

  localStorage.setItem("rouge_flagship_tab", JSON.stringify(state.cart));
  renderBarTab();
  toggleBarTab(true);
  showToast(`Added ${prod.name} ($${prod.price}) to your Bar Tab.`);
}

function addCrystalIceUpsell() {
  addToBarTab(CRYSTAL_ICE_ITEM.id);
}

function updateTabQty(itemId, delta) {
  const idx = state.cart.findIndex((c) => c.id === itemId);
  if (idx === -1) return;
  const next = state.cart[idx].qty + delta;
  if (next <= 0) state.cart.splice(idx, 1);
  else state.cart[idx].qty = next;

  localStorage.setItem("rouge_flagship_tab", JSON.stringify(state.cart));
  renderBarTab();
}

function renderBarTab() {
  const listEl = document.getElementById("barTabItems");
  const headerCount = document.getElementById("headerTabCount");
  const mobileCount = document.getElementById("mobileTabCount");
  const mobileTotal = document.getElementById("mobileTabTotal");
  const subtotalEl = document.getElementById("tabSubtotal");
  const deliveryLabel = document.getElementById("tabDeliveryLabel");
  const deliveryFeeEl = document.getElementById("tabDeliveryFee");
  const grandTotalEl = document.getElementById("tabGrandTotal");
  const progressText = document.getElementById("iceProgressText");
  const progressPct = document.getElementById("iceProgressPct");
  const progressFill = document.getElementById("iceProgressFill");
  const upsellBox = document.getElementById("iceUpsellBox");

  const totalQty = state.cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
  const isPickup = state.fulfillment === "pickup";
  const freeDelivery = isPickup || subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD;
  const fee = freeDelivery ? 0 : DELIVERY_FEE;
  const grand = subtotal + fee;

  headerCount.textContent = String(totalQty);
  mobileCount.textContent = String(totalQty);
  mobileTotal.textContent = `$${grand.toFixed(2)}`;
  subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  deliveryLabel.textContent = isPickup ? "CHILLED AT TABLE SERVICE" : "60-MIN CHILLED COURIER";
  deliveryFeeEl.textContent = subtotal === 0 ? "$0.00" : freeDelivery ? "COMPLIMENTARY" : `$${fee.toFixed(2)}`;
  grandTotalEl.textContent = `$${grand.toFixed(2)}`;

  const pct = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));
  progressFill.style.width = `${pct}%`;
  progressPct.textContent = `${pct}%`;
  if (subtotal >= FREE_DELIVERY_THRESHOLD) {
    progressText.textContent = "COMPLIMENTARY DELIVERY + THERMAL ICE PACK UNLOCKED";
    progressText.style.color = "#C7FF4E";
  } else {
    progressText.textContent = `ADD $${FREE_DELIVERY_THRESHOLD - subtotal} FOR FREE DELIVERY + THERMAL ICE PACK`;
    progressText.style.color = "";
  }

  // Hide crystal ice upsell if already added
  const hasIce = state.cart.some((i) => i.id === CRYSTAL_ICE_ITEM.id);
  upsellBox.classList.toggle("hidden", hasIce);

  if (state.cart.length === 0) {
    listEl.innerHTML = `<p class="mono-xs muted" style="text-align:center; padding:3rem 1rem;">YOUR BAR TAB IS EMPTY.<br/>SELECT A BOTTLE FROM THE VAULT TO BEGIN.</p>`;
    return;
  }

  listEl.innerHTML = state.cart
    .map(
      (item) => `
      <div class="tab-line-item">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" />
        <div class="tab-item-info">
          <div class="tab-item-top">
            <strong>${escapeHtml(item.name)}</strong>
            <span class="mono-xs accent-amber">$${(item.price * item.qty).toFixed(2)}</span>
          </div>
          <span class="mono-xs muted" style="font-size:0.64rem;">${escapeHtml(item.tag)}</span>
          <div class="tab-stepper">
            <button type="button" onclick="updateTabQty('${item.id}', -1)" aria-label="Decrease quantity">&minus;</button>
            <span class="mono-xs">${item.qty}</span>
            <button type="button" onclick="updateTabQty('${item.id}', 1)" aria-label="Increase quantity">+</button>
          </div>
        </div>
      </div>
    `
    )
    .join("");
}

function toggleBarTab(open) {
  const drawer = document.getElementById("barTabDrawer");
  drawer.classList.toggle("open", open);
  drawer.setAttribute("aria-hidden", String(!open));
}

function handleTabCheckout(event) {
  event.preventDefault();
  if (state.cart.length === 0) {
    showToast("Your Bar Tab is empty.");
    return;
  }
  if (!document.getElementById("tabAgeCheck").checked) {
    showToast("21+ legal drinking age confirmation is required.");
    return;
  }

  const refCode = "RG-TAB-" + Math.random().toString(36).slice(2, 6).toUpperCase();
  const modeText =
    state.fulfillment === "pickup" ? "chilled at your ROUGE Manila table tonight" : "dispatched via 60-min chilled courier";

  state.cart = [];
  localStorage.removeItem("rouge_flagship_tab");
  renderBarTab();
  toggleBarTab(false);
  showToast(`Bar Tab ${refCode} settled — ${modeText}.`);
}

// ============================================================================
// 10. SECTION 5: VELVET ROPE TABLE BOOKING, GUESTLIST & LOCKER MODALS
// ============================================================================
function selectBookingChip(group, btnEl) {
  const parent = btnEl.parentElement;
  parent.querySelectorAll(".arch-chip").forEach((c) => c.classList.remove("active"));
  btnEl.classList.add("active");

  if (group === "night") state.booking.night = btnEl.dataset.night;
  if (group === "party") state.booking.party = btnEl.dataset.party;
  if (group === "zone") {
    state.booking.zone = btnEl.dataset.zone;
    state.booking.minSpend = Number(btnEl.dataset.min || 380);
    document.getElementById("bookingMinDisplay").textContent = `$${state.booking.minSpend} • ${state.booking.zone}`;
  }
}

function togglePreorderBottle(btnEl) {
  const id = btnEl.dataset.bottleId;
  const active = btnEl.classList.toggle("active");
  if (active) {
    if (!state.booking.bottles.includes(id)) state.booking.bottles.push(id);
  } else {
    state.booking.bottles = state.booking.bottles.filter((b) => b !== id);
  }
}

function jumpToTableBooking(nightLabel) {
  const chips = document.querySelectorAll("#nightChips .arch-chip");
  chips.forEach((c) => {
    if (c.dataset.night === nightLabel) selectBookingChip("night", c);
  });
  document.getElementById("velvet-rope").scrollIntoView({ behavior: "smooth" });
  showToast(`Selected ${nightLabel} — complete your booth reservation below.`);
}

function handleTableReservation(event) {
  event.preventDefault();
  const name = document.getElementById("bookingName").value.trim();
  const code = "ROUGE-VIP-" + Math.random().toString(36).slice(2, 6).toUpperCase();

  // If user pre-selected bottles, queue them into the Bar Tab set to table pickup
  if (state.booking.bottles.length > 0) {
    setFulfillmentMode("pickup");
    state.booking.bottles.forEach((id) => {
      const prod = VAULT_PRODUCTS.find((p) => p.id === id);
      if (prod && !state.cart.some((c) => c.id === prod.id)) {
        state.cart.push({ id: prod.id, name: prod.name, tag: prod.tag, price: prod.price, image: prod.image, qty: 1 });
      }
    });
    localStorage.setItem("rouge_flagship_tab", JSON.stringify(state.cart));
    renderBarTab();
  }

  document.getElementById("tableBookingForm").reset();
  showToast(`Pass ${code} confirmed for ${name} (${state.booking.zone} • ${state.booking.party} • ${state.booking.night}).`);
}

function openGuestlistModal(eventTitle) {
  state.conciergeContext = eventTitle;
  document.getElementById("conciergeEyebrow").textContent = "GUESTLIST // NO-CAMERA FLOOR";
  document.getElementById("conciergeTitle").textContent = eventTitle;
  document.getElementById("conciergeDesc").textContent = "Guestlist closes at 23:30 sharp. Entry remains subject to room capacity and 21+ verification at the velvet rope.";
  document.getElementById("conciergeSubmitBtn").textContent = "CONFIRM GUESTLIST SPOT";
  document.getElementById("conciergeModal").classList.remove("hidden");
}

function openLockerModal() {
  state.conciergeContext = "Keyholder Private Locker Application";
  document.getElementById("conciergeEyebrow").textContent = "KEYHOLDER // CHARRED OAK CELLAR";
  document.getElementById("conciergeTitle").textContent = "Apply for a Private Bottle Locker";
  document.getElementById("conciergeDesc").textContent = "Only 60 lockers exist in the Manila vault. Our concierge reviews applications weekly.";
  document.getElementById("conciergeSubmitBtn").textContent = "SUBMIT LOCKER APPLICATION";
  document.getElementById("conciergeModal").classList.remove("hidden");
}

function closeConciergeModal() {
  document.getElementById("conciergeModal").classList.add("hidden");
}

function handleConciergeSubmit(event) {
  event.preventDefault();
  const name = document.getElementById("conciergeName").value.trim();
  document.getElementById("conciergeForm").reset();
  closeConciergeModal();
  showToast(`${state.conciergeContext} received for ${name}. Confirmation dispatched.`);
}

function handleNewsletterSubmit(event) {
  event.preventDefault();
  const email = document.getElementById("newsletterEmail").value.trim();
  document.getElementById("newsletterForm").reset();
  showToast(`Added ${email} to ROUGE Secret Drops.`);
}

// ============================================================================
// 11. THRESHOLD 21+ PILL, MENU OVERLAY & OPTIONAL 118 BPM VINYL AMBIENCE
// ============================================================================
function toggleAgePill() {
  state.ageVerified = !state.ageVerified;
  const pill = document.getElementById("ageVerifyPill");
  const text = document.getElementById("ageVerifyText");
  pill.classList.toggle("verified", state.ageVerified);
  pill.setAttribute("aria-pressed", String(state.ageVerified));
  text.textContent = state.ageVerified
    ? "21+ LEGAL DRINKING AGE CONFIRMED • VELVET ROPE OPEN"
    : "CLICK TO CONFIRM 21+ LEGAL DRINKING AGE FOR ENTRY";
}

function toggleMenuOverlay(open) {
  document.getElementById("menuOverlay").classList.toggle("hidden", !open);
}

let soundCtx = null;
let soundTimer = null;
function toggleAmbientVinyl() {
  const btn = document.getElementById("ambientSoundBtn");
  const status = document.getElementById("ambientSoundStatus");
  state.soundPlaying = !state.soundPlaying;
  btn.classList.toggle("active", state.soundPlaying);

  if (state.soundPlaying) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) {
      if (!soundCtx) soundCtx = new Ctx();
      if (soundCtx.state === "suspended") soundCtx.resume();
      const chords = [
        [146.83, 220.0, 261.63, 329.63],
        [130.81, 196.0, 246.94, 293.66],
        [116.54, 174.61, 207.65, 261.63]
      ];
      let step = 0;
      const playChord = () => {
        const now = soundCtx.currentTime;
        chords[step % chords.length].forEach((f) => {
          const osc = soundCtx.createOscillator();
          const gain = soundCtx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(f, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(0.018, now + 0.25);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
          osc.connect(gain);
          gain.connect(soundCtx.destination);
          osc.start(now);
          osc.stop(now + 2.5);
        });
        step++;
      };
      playChord();
      soundTimer = setInterval(playChord, 2500);
    }
    status.textContent = "ON — SPINNING 118 BPM ROOM LOOP";
    showToast("Room soundscape active.");
  } else {
    if (soundTimer) clearInterval(soundTimer);
    soundTimer = null;
    status.textContent = "OFF — PLAY 118 BPM VINYL LOOP";
  }
}

// ============================================================================
// 12. UTILITIES & BOOTSTRAP
// ============================================================================
function showToast(message) {
  const stack = document.getElementById("toastStack");
  const el = document.createElement("div");
  el.className = "toast-item";
  el.textContent = message;
  stack.appendChild(el);
  setTimeout(() => el.remove(), 4200);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

document.addEventListener("DOMContentLoaded", () => {
  initCausticCanvas();
  renderPourRitual();
  renderVaultGrid();
  renderBarTab();
  initScrollChoreography();
  initCursorAndPhysics();

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      toggleBarTab(false);
      toggleMenuOverlay(false);
      closeQuickView();
      closeConciergeModal();
    }
  });
});
