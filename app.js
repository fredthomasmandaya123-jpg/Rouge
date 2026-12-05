// ============================================================================
// ROUGE MANILA — UNDERGROUND SONIC CLUB & CRAFT SPIRITS VAULT
// 4-Act Cutscene, Centralized Local Assets, Color-Matched Ambient Lighting,
// 18-Item Anti-Grid Vault, Alabaster Cellar Tasting Card & Slide-Over Bar Tab
// ============================================================================

const A = window.ROUGE_ASSETS;
// Real-money PHP currency conversion (1 USD = ₱63.81 PHP, rounded to nearest ₱5)
const FREE_DELIVERY_THRESHOLD = 5100; // $80 -> ₱5,100
const DELIVERY_FEE = 895;             // $14 -> ₱895

const phpFormatter = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0
});

function formatPHP(amount) {
  return phpFormatter.format(Math.round(Number(amount) || 0));
}
window.formatPHP = formatPHP;

// 1. SECTION 2: THE POUR RITUAL (3 SIGNATURE SENSORY SHOWCASES)
// Color-matched ambient backlights:
// - quadro-whisky.jpg   -> Warm Aged Amber (#D49B4B)
// - cosmopolitan.jpg    -> Vermilion / Cranberry Glow (#D94E28)
// - pink-champagne.jpg  -> Champagne Rose Gold (#E6A4B4)
const RITUAL_DRINKS = [
  {
    id: "bc-01",
    index: "01 / 03",
    name: "Smoked Hinoki Old Fashioned",
    batch: "28.5% ABV • 500ML • BATCH 014",
    price: 3065, // $48 -> ₱3,065
    glow: "radial-gradient(circle at 50% 42%, rgba(212, 155, 75, 0.42), transparent 64%)",
    glowLabel: "AMBIENT // WARM AGED AMBER",
    gaugeColor: "#D49B4B",
    image: A.DRINK_1,
    paperArt: false,
    story:
      "Japanese blended whisky rested twelve days over charred hinoki cypress and Okinawa black sugar. Opens with toasted cedar smoke and settles into velvet dark caramel across the palate.",
    glassware: "Heavy Crystal Rocks • 2-inch Clear Block",
    music: "Pairs with 114 BPM Tokyo jazz dub & low tungsten light",
    gauges: { smoky: 92, bitter: 58, citrus: 44, botanical: 48 }
  },
  {
    id: "bc-02",
    index: "02 / 03",
    name: "Crimson Velvet Cosmopolitan",
    batch: "24.5% ABV • 500ML • BATCH 021",
    price: 2935, // $46 -> ₱2,935
    glow: "radial-gradient(circle at 50% 42%, rgba(217, 78, 40, 0.42), transparent 64%)",
    glowLabel: "AMBIENT // VERMILION CRANBERRY",
    gaugeColor: "#D94E28",
    image: A.DRINK_2,
    paperArt: false,
    story:
      "Small-batch wheat spirit infused with Sicilian blood orange oleo, cold-pressed wild cranberry reduction, and dry orange curacao. Razor-clean acidity wrapped in scarlet silk.",
    glassware: "Frozen Nick & Nora Coupe • Expressed Lemon Coin",
    music: "Pairs with 118 BPM deep house & velvet basslines",
    gauges: { smoky: 18, bitter: 62, citrus: 92, botanical: 74 }
  },
  {
    id: "bc-03",
    index: "03 / 03",
    name: "Rose Gold Champagne Spritz",
    batch: "14.5% ABV • 750ML • BATCH 009",
    price: 3445, // $54 -> ₱3,445
    glow: "radial-gradient(circle at 50% 42%, rgba(230, 164, 180, 0.40), transparent 64%)",
    glowLabel: "AMBIENT // CHAMPAGNE ROSE GOLD",
    gaugeColor: "#E6A4B4",
    image: A.DRINK_3,
    paperArt: true,
    story:
      "Premier Cru Brut Rosé layered over white peach eau-de-vie, wild strawberry distillate, and crushed pink peppercorn. Luminous, floral, and engineered for midnight toasts.",
    glassware: "Hand-Blown Tulip Flute • Chilled to 4°C",
    music: "Pairs with 124 BPM Shibuya vinyl grooves & rose tungsten",
    gauges: { smoky: 10, bitter: 34, citrus: 88, botanical: 90 }
  }
];

// 2. SECTION 3: THE SPIRITS VAULT — EXACTLY 18 ITEMS MATCHING TAB COUNTS
// Counts: Bottled Cocktails [06], Rare Spirits [05], Club Packs [04], Zero-Proof [03] = 18 Total
// All prices in real Philippine Peso (1 USD = ₱63.81, rounded to nearest ₱5)
const VAULT_PRODUCTS = [
  // BOTTLED COCKTAILS [06]
  {
    id: "bc-01",
    name: "Smoked Hinoki Old Fashioned",
    category: "Bottled Cocktails",
    tag: "WHISKY • HINOKI • BLACK SUGAR",
    abv: "28.5% ABV",
    volume: "500ML • BATCH 014",
    price: 3065, // $48 -> ₱3,065
    wide: true,
    badge: "BARTENDER'S CUT",
    image: A.DRINK_1,       // quadro-whisky.jpg (155 KB)
    hoverImage: A.DRINK_4,  // vinyl-tray-cocktails.jpg (95 KB)
    thumb: A.DRINK_1,
    ritual: "Pour 85ml over a hand-carved crystal block. Express an orange zest strip and rest 20 seconds.",
    music: "114 BPM Tokyo dub jazz",
    gauges: { smoky: 92, bitter: 58, citrus: 44, botanical: 48 }
  },
  {
    id: "bc-02",
    name: "Crimson Velvet Cosmopolitan",
    category: "Bottled Cocktails",
    tag: "VODKA • CRANBERRY • BLOOD ORANGE",
    abv: "24.5% ABV",
    volume: "500ML • BATCH 021",
    price: 2935, // $46 -> ₱2,935
    wide: false,
    badge: "",
    image: A.DRINK_2,       // cosmopolitan.jpg (107 KB)
    hoverImage: A.CLUB_5,   // crimson-table-toast.jpg (87 KB)
    thumb: A.DRINK_2,
    ritual: "Serve chilled at 3°C in a frozen stemmed coupe with a flamed lemon oil twist.",
    music: "118 BPM deep house",
    gauges: { smoky: 18, bitter: 62, citrus: 92, botanical: 74 }
  },
  {
    id: "bc-03",
    name: "Rose Gold Champagne Spritz",
    category: "Bottled Cocktails",
    tag: "BRUT ROSÉ • WHITE PEACH • PEPPERCORN",
    abv: "14.5% ABV",
    volume: "750ML • BATCH 009",
    price: 3445, // $54 -> ₱3,445
    wide: false,
    badge: "",
    image: A.DRINK_3,       // pink-champagne.jpg (145 KB — alabaster matte)
    hoverImage: A.DRINK_6,  // grapefruit-coupe-art.jpg (69 KB — alabaster matte)
    thumb: A.DRINK_3,
    ritual: "Chill to 4°C and pour into a tall tulip flute over one pink grapefruit twist.",
    music: "124 BPM Shibuya vinyl",
    gauges: { smoky: 10, bitter: 34, citrus: 88, botanical: 90 }
  },
  {
    id: "bc-04",
    name: "Blood Orange Velvet Negroni",
    category: "Bottled Cocktails",
    tag: "GIN • BLOOD ORANGE • CACAO",
    abv: "24.5% ABV",
    volume: "500ML • BATCH 011",
    price: 3125, // $49 -> ₱3,125
    wide: false,
    badge: "",
    image: A.DRINK_4,       // vinyl-tray-cocktails.jpg (95 KB)
    hoverImage: A.DRINK_2,  // cosmopolitan.jpg (107 KB)
    thumb: A.THUMB_MARTINI, // 60 KB compact cart thumb
    ritual: "Stir briefly over a clear 2-inch block and garnish with a dehydrated blood orange wheel.",
    music: "116 BPM percussive afro-house",
    gauges: { smoky: 26, bitter: 88, citrus: 82, botanical: 76 }
  },
  {
    id: "bc-05",
    name: "Ruby Grapefruit Vesper Coupe (Glass)",
    category: "Bottled Cocktails",
    tag: "SIGNATURE POUR • DRY GIN • RUBY GRAPEFRUIT",
    abv: "25.0% ABV",
    volume: "120ML • SINGLE CHILLED GLASS",
    price: 895, // $14 -> ₱895
    wide: false,
    badge: "",
    image: A.DRINK_6,       // grapefruit-coupe-art.jpg (69 KB — alabaster matte)
    hoverImage: A.DRINK_3,  // pink-champagne.jpg (145 KB)
    thumb: A.THUMB_MARTINI, // 60 KB compact cart thumb
    ritual: "Serve freezer-chilled in a frosted coupe with a fresh pink grapefruit half-wheel.",
    music: "120 BPM Parisian nu-disco",
    gauges: { smoky: 12, bitter: 54, citrus: 94, botanical: 86 }
  },
  {
    id: "bc-06",
    name: "Midnight Cherry & Amaro Manhattan",
    category: "Bottled Cocktails",
    tag: "RYE • AMARO • MARASCHINO",
    abv: "27.0% ABV",
    volume: "500ML • BATCH 006",
    price: 3575, // $56 -> ₱3,575
    wide: false,
    badge: "",
    image: A.CLUB_2,        // rouge-bar-interior.jpg (105 KB)
    hoverImage: A.DRINK_1,  // quadro-whisky.jpg (155 KB)
    thumb: A.DRINK_4,
    ritual: "Pour neat from the cellar into a chilled Nick & Nora glass with two Luxardo cherries.",
    music: "105 BPM midnight ambient soul",
    gauges: { smoky: 58, bitter: 78, citrus: 34, botanical: 68 }
  },

  // RARE SPIRITS [05]
  {
    id: "rs-01",
    name: "Premier Cru Rose Gold Champagne",
    category: "Rare Spirits",
    tag: "PINOT NOIR • WILD STRAWBERRY • BRIOCHE",
    abv: "12.5% ABV",
    volume: "750ML • CUVÉE 042",
    price: 11485, // $180 -> ₱11,485
    wide: true,
    badge: "BARTENDER'S CUT",
    image: A.DRINK_3,       // pink-champagne.jpg (145 KB — alabaster matte)
    hoverImage: A.CLUB_1,   // club-crowd-energy.jpg (127 KB)
    thumb: A.DRINK_3,
    ritual: "Sabre or uncork chilled at 6°C into hand-blown flutes for table service.",
    music: "Late-night modal jazz on vinyl",
    gauges: { smoky: 8, bitter: 28, citrus: 84, botanical: 82 }
  },
  {
    id: "rs-02",
    name: "Charcoal-Mellowed Single Barrel Whiskey",
    category: "Rare Spirits",
    tag: "CHARRED OAK • VANILLA • TOASTED CORN",
    abv: "47.0% ABV",
    volume: "700ML • RICKHOUSE 08",
    price: 5870, // $92 -> ₱5,870
    wide: false,
    badge: "",
    image: A.DRINK_5,       // whiskey-bottle-art.jpg (76 KB — alabaster matte)
    hoverImage: A.DRINK_1,  // quadro-whisky.jpg (155 KB)
    thumb: A.DRINK_5,
    ritual: "Enjoy neat in a heavy crystal tumbler with two drops of cold spring water.",
    music: "114 BPM analog dub & bass",
    gauges: { smoky: 82, bitter: 44, citrus: 28, botanical: 52 }
  },
  {
    id: "rs-03",
    name: "Atelier Mizunara Cask Single Malt",
    category: "Rare Spirits",
    tag: "JAPANESE OAK • SANDALWOOD • FIG",
    abv: "46.0% ABV",
    volume: "700ML • CASK 019",
    price: 7655, // $120 -> ₱7,655
    wide: false,
    badge: "",
    image: A.DRINK_1,       // quadro-whisky.jpg (155 KB)
    hoverImage: A.DRINK_5,  // whiskey-bottle-art.jpg (76 KB)
    thumb: A.DRINK_1,
    ritual: "Sip slowly over a single directional crystal cube as incense aromatics unfold.",
    music: "112 BPM slow-burn downtempo",
    gauges: { smoky: 74, bitter: 40, citrus: 38, botanical: 68 }
  },
  {
    id: "rs-04",
    name: "Kyoto Copper-Pot Botanical Dry Gin",
    category: "Rare Spirits",
    tag: "JUNIPER • CORIANDER • BLUE CITRUS",
    abv: "43.5% ABV",
    volume: "700ML • LOT 08",
    price: 4975, // $78 -> ₱4,975
    wide: false,
    badge: "",
    image: A.DRINK_8,       // spirits-tasting-sheet.jpg (95 KB — alabaster matte)
    hoverImage: A.DRINK_4,  // vinyl-tray-cocktails.jpg (95 KB)
    thumb: A.THUMB_GIN,     // 41 KB strictly compact cart thumb
    ritual: "Build a bone-dry 5:1 Martini with frozen glassware and a lemon oil mist.",
    music: "118 BPM Berlin minimal",
    gauges: { smoky: 12, bitter: 52, citrus: 88, botanical: 96 }
  },
  {
    id: "rs-05",
    name: "Domaine Rouge Cellar White Reserve",
    category: "Rare Spirits",
    tag: "UNFILTERED • WHITE PEACH • MINERAL",
    abv: "13.0% ABV",
    volume: "750ML • VINTAGE 2022",
    price: 4720, // $74 -> ₱4,720
    wide: false,
    badge: "",
    image: A.WINE_WATERCOLOR, // wine-watercolor.jpg (99 KB — alabaster matte)
    hoverImage: A.CLUB_2,     // rouge-bar-interior.jpg (105 KB)
    thumb: A.WINE_WATERCOLOR,
    ritual: "Serve cellar-chilled (10°C) in a wide Burgundy bowl alongside raw oysters.",
    music: "French soul & analog Rhodes",
    gauges: { smoky: 14, bitter: 32, citrus: 76, botanical: 84 }
  },

  // CLUB PACKS [04]
  {
    id: "cp-01",
    name: "Midnight Table Pack (3 Bottles + Ice)",
    category: "Club Packs",
    tag: "COSMO • OLD FASHIONED • CHAMPAGNE",
    abv: "22.5% AVG",
    volume: "3 × 500ML + CRYSTAL ICE",
    price: 11805, // $185 -> ₱11,805
    wide: false,
    badge: "",
    image: A.CLUB_5,        // crimson-table-toast.jpg (87 KB)
    hoverImage: A.CLUB_1,   // club-crowd-energy.jpg (127 KB)
    thumb: A.CLUB_5,
    ritual: "Complete house hosting kit for 6–8 guests with insulated black thermal cooler & garnish tin.",
    music: "Full Friday night club soundtrack",
    gauges: { smoky: 75, bitter: 72, citrus: 80, botanical: 78 }
  },
  {
    id: "cp-02",
    name: "Sonic Archive Collector Vault (LP + Disc)",
    category: "Club Packs",
    tag: "500ML COSMO • LIMITED ROOM PRESSING",
    abv: "24.5% ABV",
    volume: "LIMITED 100 COPIES",
    price: 7530, // $118 -> ₱7,530
    wide: true,
    badge: "BARTENDER'S CUT",
    image: A.CLUB_4,        // holographic-cd-case.jpg (138 KB)
    hoverImage: A.CLUB_3,   // vinyl-gold-disc.jpg (106 KB)
    thumb: A.CLUB_4,
    ritual: "Drop the needle on Side A of ROUGE Vol. 04 while pouring two chilled cosmopolitans.",
    music: "Includes numbered acrylic archive pressing",
    gauges: { smoky: 30, bitter: 68, citrus: 86, botanical: 76 }
  },
  {
    id: "cp-03",
    name: "Ice-Cold Dark Amber Craft Beer",
    category: "Club Packs",
    tag: "FROSTED 330ML • TOASTED MALT • CRISP",
    abv: "6.2% ABV",
    volume: "330ML • SUB-ZERO CHILLED",
    price: 385, // $6 -> ₱385
    wide: false,
    badge: "",
    image: A.DRINK_7,       // chilled-ice-bucket.jpg (77 KB — alabaster matte)
    hoverImage: A.CLUB_5,   // crimson-table-toast.jpg (87 KB)
    thumb: A.DRINK_7,
    ritual: "Delivered frosted straight from our sub-zero vault for an immediate midnight cold pour.",
    music: "120 BPM rooftop warm-up",
    gauges: { smoky: 24, bitter: 58, citrus: 64, botanical: 54 }
  },
  {
    id: "cp-04",
    name: "Vinyl & Tasting Flight Index (4 × 200ml)",
    category: "Club Packs",
    tag: "CURATED QUARTET • SOMMELIER DECK",
    abv: "23.5% AVG",
    volume: "4 × 200ML WAX-SEALED",
    price: 6000, // $94 -> ₱6,000
    wide: false,
    badge: "",
    image: A.CLUB_3,        // vinyl-gold-disc.jpg (106 KB)
    hoverImage: A.DRINK_8,  // spirits-tasting-sheet.jpg (95 KB)
    thumb: A.CLUB_3,
    ritual: "Four pocket-sized pours of our signature list with QR vinyl pairing cards.",
    music: "4 curated room playlists",
    gauges: { smoky: 68, bitter: 66, citrus: 72, botanical: 70 }
  },

  // ZERO-PROOF [03]
  {
    id: "zp-01",
    name: "Pink Grapefruit & Gentian 0.0 Spritz",
    category: "Zero-Proof",
    tag: "0.0% • RUBY GRAPEFRUIT • GENTIAN",
    abv: "0.0% ABV",
    volume: "500ML • BOTANICAL",
    price: 2170, // $34 -> ₱2,170
    wide: false,
    badge: "",
    image: A.DRINK_6,       // grapefruit-coupe-art.jpg (69 KB — alabaster matte)
    hoverImage: A.DRINK_2,  // cosmopolitan.jpg (107 KB)
    thumb: A.THUMB_GIN,     // 41 KB strictly compact cart thumb
    ritual: "Complex aperitivo bite distilled without alcohol. Pour over clear ice with rosemary.",
    music: "118 BPM sunset warm-up",
    gauges: { smoky: 20, bitter: 78, citrus: 92, botanical: 90 }
  },
  {
    id: "zp-02",
    name: "Botanical Juniper & Bergamot 0.0 Tonic",
    category: "Zero-Proof",
    tag: "0.0% • CYPRESS • BERGAMOT",
    abv: "0.0% ABV",
    volume: "500ML • BOTANICAL",
    price: 2040, // $32 -> ₱2,040
    wide: false,
    badge: "",
    image: A.DRINK_8,       // spirits-tasting-sheet.jpg (95 KB — alabaster matte)
    hoverImage: A.DRINK_7,  // chilled-ice-bucket.jpg (77 KB)
    thumb: A.THUMB_GIN,     // 41 KB strictly compact cart thumb
    ritual: "Steam-distilled Japanese cedar and Calabrian bergamot—crisp, aromatic, and dry.",
    music: "Daytime vinyl & late-night driving",
    gauges: { smoky: 36, bitter: 45, citrus: 90, botanical: 96 }
  },
  {
    id: "zp-03",
    name: "Smoked Cherry & White Tea 0.0 Elixir",
    category: "Zero-Proof",
    tag: "0.0% • OOLONG • TART CHERRY",
    abv: "0.0% ABV",
    volume: "500ML • BOTANICAL",
    price: 2295, // $36 -> ₱2,295
    wide: false,
    badge: "",
    image: A.DRINK_4,       // vinyl-tray-cocktails.jpg (95 KB)
    hoverImage: A.CLUB_5,   // crimson-table-toast.jpg (87 KB)
    thumb: A.THUMB_MARTINI, // 60 KB compact cart thumb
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
  price: 765, // $12 -> ₱765
  image: A.DRINK_7,
  thumb: A.THUMB_GIN // 41 KB compact 64x80 cart thumb
};

const CELLAR_FLIGHT_ITEM = {
  id: "cellar-tasting-flight",
  name: "Private Cellar 3-Pour Tasting Flight",
  category: "Cellar Invitation",
  tag: "CELLAR WHITE • HINOKI WHISKY • ROSE CHAMPAGNE",
  abv: "18.5% AVG",
  price: 7020, // $110 -> ₱7,020
  image: A.WINE_WATERCOLOR,
  thumb: A.WINE_WATERCOLOR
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

const CART_STORAGE_KEY = "rouge_flagship_tab_php_v3";

const state = {
  ageVerified: true,
  activeCategory: "all",
  fulfillment: "delivery", // "delivery" | "pickup"
  cart: safeRead(CART_STORAGE_KEY, []),
  booking: {
    night: "FRI 28 NOV — Resident Night",
    party: "4 Guests",
    zone: "BOOTH",
    minSpend: 22330,
    bottles: []
  },
  activeRitualIdx: 0,
  conciergeContext: "Guestlist",
  soundPlaying: false
};

// ============================================================================
// 4. "THE SPARK OF ROUGE" — 4-ACT 3.8s OPENING CUTSCENE & LOGO OVERRIDE
//    Act I   (0.0s - 0.7s): Obsidian fresco + 1px pulsing crimson beam + eyebrow
//    Act II  (0.7s - 2.1s): Left cocktail & right beer hands glide inward + smoke
//    Act III (2.1s - 3.0s): Central ignition flare + ROUGE clip-path + light sweep
//    Act IV  (3.0s - 3.8s): 48px hairline + description + CTAs + header awaken
// ============================================================================
let cutsceneTimers = [];
let cutsceneActive = false;
let creationReady = false;

function initLogoOverride() {
  const imgOverride = document.getElementById("heroLogoImg");
  const svgEmblem = document.getElementById("heroWordmarkSvg");
  if (window.LOGO_IMG_SRC && imgOverride && svgEmblem) {
    imgOverride.src = window.LOGO_IMG_SRC;
    imgOverride.classList.remove("hidden");
    svgEmblem.classList.add("hidden");
  }
}

function handleHandFallback(imgEl) {
  if (!imgEl) return;
  imgEl.classList.add("hidden");
  const svgFallback = imgEl.parentElement && imgEl.parentElement.querySelector(".hand-svg-fallback");
  if (svgFallback) svgFallback.classList.remove("hidden");
}

function clearCutsceneTimers() {
  cutsceneTimers.forEach((id) => clearTimeout(id));
  cutsceneTimers = [];
}

function setHeroStage(stageClass) {
  const hero = document.getElementById("threshold");
  if (!hero) return;
  hero.classList.remove("stage-act-1", "stage-act-2", "stage-act-3", "stage-act-4", "stage-ready");
  if (stageClass) hero.classList.add(stageClass);
}

function finishOpeningCutscene() {
  clearCutsceneTimers();
  cutsceneActive = false;
  creationReady = true;
  setHeroStage("stage-ready");

  const header = document.getElementById("siteHeader");
  if (header) {
    header.classList.remove("intro-hidden");
    header.classList.add("intro-awake");
  }
  document.body.classList.remove("cutscene-locked");
}

function runOpeningCutscene(forcePlay = false) {
  const hero = document.getElementById("threshold");
  const header = document.getElementById("siteHeader");
  const flare = document.getElementById("ignitionFlare");
  const sweep = document.getElementById("rougeLightSweep");
  if (!hero) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion && !forcePlay) {
    finishOpeningCutscene();
    return;
  }

  clearCutsceneTimers();
  cutsceneActive = true;
  creationReady = false;
  document.body.classList.add("cutscene-locked");

  if (header) {
    header.classList.remove("intro-awake");
    header.classList.add("intro-hidden");
  }
  if (flare) flare.classList.remove("flash");
  if (sweep) sweep.classList.remove("sweep");

  // Reset physics layer transforms before replay
  ["rougeHandLeftPhysics", "rougeHandRightPhysics", "heroEmblem"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.style.transform = "";
      el.style.opacity = "";
    }
  });

  // ACT I (0.0s - 0.7s): The Pitch & Hairline
  setHeroStage("stage-act-1");

  // ACT II (0.7s - 2.1s): The Reaching Hands
  cutsceneTimers.push(
    setTimeout(() => {
      setHeroStage("stage-act-2");
    }, 700)
  );

  // ACT III (2.1s - 3.0s): The ROUGE Ignition + Diagonal Specular Light Sweep
  cutsceneTimers.push(
    setTimeout(() => {
      setHeroStage("stage-act-3");
      if (flare) {
        void flare.offsetWidth;
        flare.classList.add("flash");
      }
      if (sweep) {
        void sweep.offsetWidth;
        sweep.classList.add("sweep");
      }
    }, 2100)
  );

  // ACT IV (3.0s - 3.8s): Description, Dual Pills & Header Awakening
  cutsceneTimers.push(
    setTimeout(() => {
      setHeroStage("stage-act-4");
      if (header) {
        header.classList.remove("intro-hidden");
        header.classList.add("intro-awake");
      }
    }, 3000)
  );

  // Unlock scrolling & engage live 3D parallax at 3.8s
  cutsceneTimers.push(
    setTimeout(() => {
      finishOpeningCutscene();
    }, 3800)
  );
}

function skipOpeningCutscene() {
  finishOpeningCutscene();
}

function replayCutscene() {
  if (typeof window.replayPeepholeIntro === "function") {
    window.replayPeepholeIntro(false);
    return;
  }
  toggleMenuOverlay(false);
  window.scrollTo({ top: 0, behavior: "instant" });
  runOpeningCutscene(true);
}

// Handoff hooks invoked cleanly by src/peepholeCutscene.js for Act IV (2.6s -> 4.5s)
window.resetCreationHeroForPeephole = function resetCreationHeroForPeephole() {
  clearCutsceneTimers();
  cutsceneActive = true;
  creationReady = false;
  const header = document.getElementById("siteHeader");
  const flare = document.getElementById("ignitionFlare");
  const sweep = document.getElementById("rougeLightSweep");
  const glassGlint = document.getElementById("glintGlassLeft");
  const watchGlint = document.getElementById("glintWatchRight");
  if (header) {
    header.classList.remove("intro-awake");
    header.classList.add("intro-hidden");
  }
  if (flare) flare.classList.remove("flash");
  if (sweep) sweep.classList.remove("sweep");
  if (glassGlint) glassGlint.classList.remove("spark");
  if (watchGlint) watchGlint.classList.remove("spark");
  ["rougeHandLeftPhysics", "rougeHandRightPhysics", "heroEmblem"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.style.transform = "";
      el.style.opacity = "";
    }
  });
  setHeroStage("stage-act-1");
};

window.startCreationAct4Sequence = function startCreationAct4Sequence(timing = {}) {
  clearCutsceneTimers();
  const handsAt = timing.handsAt ?? 0;
  const logoAt = timing.logoAt ?? 700;
  const uiAt = timing.uiAt ?? 1300;
  const readyAt = timing.readyAt ?? 1900;

  const header = document.getElementById("siteHeader");
  const flare = document.getElementById("ignitionFlare");
  const sweep = document.getElementById("rougeLightSweep");

  // 2.6s - 3.5s: Reaching hands glide inward
  cutsceneTimers.push(
    setTimeout(() => {
      setHeroStage("stage-act-2");
    }, handsAt)
  );

  // 3.3s - 3.9s: Center spark + crystal glass & watch bezel micro glints + ROUGE clip-path + diagonal light glint
  cutsceneTimers.push(
    setTimeout(() => {
      setHeroStage("stage-act-3");
      if (flare) {
        void flare.offsetWidth;
        flare.classList.add("flash");
      }
      if (sweep) {
        void sweep.offsetWidth;
        sweep.classList.add("sweep");
      }
      const glassGlint = document.getElementById("glintGlassLeft");
      const watchGlint = document.getElementById("glintWatchRight");
      [glassGlint, watchGlint].forEach((g) => {
        if (g) {
          g.classList.remove("spark");
          void g.offsetWidth;
          g.classList.add("spark");
        }
      });
    }, logoAt)
  );

  // 3.9s - 4.5s: 48px crimson hairline + description + dual CTAs + top nav awakening
  cutsceneTimers.push(
    setTimeout(() => {
      setHeroStage("stage-act-4");
      if (header) {
        header.classList.remove("intro-hidden");
        header.classList.add("intro-awake");
      }
    }, uiAt)
  );

  // 4.5s: Unlock scroll & engage live 3D parallax
  cutsceneTimers.push(
    setTimeout(() => {
      finishOpeningCutscene();
    }, readyAt)
  );
};

window.finishCreationHeroImmediately = function finishCreationHeroImmediately() {
  finishOpeningCutscene();
};

// ============================================================================
// 5. ATMOSPHERIC SMOKE & CONDENSATION CANVAS (CAPPED AT 32 PARTICLES, 60FPS)
// ============================================================================
function initSmokeCanvas() {
  const canvas = document.getElementById("smokeCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const MAX_PARTICLES = 32;
  let w = 0;
  let h = 0;
  const particles = [];

  function spawnParticle(randomY = false) {
    const x = Math.random() * (w || window.innerWidth);
    const ratioX = x / Math.max(1, w || window.innerWidth);
    // Warm crimson mist on left, amber lager condensation on right, alabaster center
    let tint = "244, 240, 232";
    if (ratioX < 0.36) tint = "200, 29, 53";
    else if (ratioX > 0.64) tint = "212, 155, 75";

    return {
      x,
      y: randomY ? Math.random() * (h || window.innerHeight) : (h || window.innerHeight) + 20 + Math.random() * 80,
      vx: (Math.random() - 0.5) * 0.24,
      vy: -(0.22 + Math.random() * 0.42),
      r: 22 + Math.random() * 58,
      alpha: 0.02 + Math.random() * 0.045,
      tint,
      phase: Math.random() * Math.PI * 2
    };
  }

  function resize() {
    w = canvas.width = canvas.offsetWidth || window.innerWidth;
    h = canvas.height = canvas.offsetHeight || window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  for (let i = 0; i < MAX_PARTICLES; i++) {
    particles.push(spawnParticle(true));
  }

  let smokeVisible = true;
  const heroSection = document.getElementById("threshold");
  if (heroSection && "IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        smokeVisible = entries[0] ? entries[0].isIntersecting : true;
        if (smokeVisible) requestAnimationFrame(frame);
      },
      { threshold: 0.02 }
    );
    obs.observe(heroSection);
  }

  function frame() {
    if (!smokeVisible) return;
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.phase += 0.008;
      p.x += p.vx + Math.sin(p.phase) * 0.18;
      p.y += p.vy;

      if (p.y < -p.r * 1.5) {
        particles[i] = spawnParticle(false);
        continue;
      }

      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      grad.addColorStop(0, `rgba(${p.tint}, ${p.alpha})`);
      grad.addColorStop(1, `rgba(${p.tint}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// ============================================================================
// 6. INTERACTIVE HERO PHYSICS: 3D MOUSE PARALLAX, SCROLL CURTAIN PARTING & HOVER TOAST
// ============================================================================
function initCreationPhysics() {
  const hero = document.getElementById("threshold");
  const leftPhys = document.getElementById("rougeHandLeftPhysics");
  const rightPhys = document.getElementById("rougeHandRightPhysics");
  const emblem = document.getElementById("heroEmblem");
  const shopCta = document.getElementById("shopHeroCta");
  if (!hero || !leftPhys || !rightPhys || !emblem) return;

  const isDesktopPointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  let targetNx = 0;
  let targetNy = 0;
  let curNx = 0;
  let curNy = 0;

  let toastTarget = 0;
  let toastCur = 0;

  if (isDesktopPointer) {
    window.addEventListener(
      "mousemove",
      (e) => {
        targetNx = (e.clientX / window.innerWidth) * 2 - 1;
        targetNy = (e.clientY / window.innerHeight) * 2 - 1;
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", () => {
      targetNx = 0;
      targetNy = 0;
    });
  }

  // Hover "Toast" Micro-Response on SHOP COCKTAILS & BEER
  if (shopCta) {
    shopCta.addEventListener("mouseenter", () => {
      if (!creationReady) return;
      toastTarget = 1;
      hero.classList.add("toast-active");
    });
    shopCta.addEventListener("mouseleave", () => {
      toastTarget = 0;
      hero.classList.remove("toast-active");
    });
    shopCta.addEventListener("focus", () => {
      if (!creationReady) return;
      toastTarget = 1;
      hero.classList.add("toast-active");
    });
    shopCta.addEventListener("blur", () => {
      toastTarget = 0;
      hero.classList.remove("toast-active");
    });
  }

  function tick() {
    if (creationReady) {
      // Smooth lerp = 0.08
      curNx += (targetNx - curNx) * 0.08;
      curNy += (targetNy - curNy) * 0.08;
      toastCur += (toastTarget - toastCur) * 0.1;

      const vh = window.innerHeight || 900;
      const vw = window.innerWidth || 1440;
      const mobile = vw < 768;

      // Scroll-Driven "Curtain Parting" from 0vh to 85vh
      const scrollRatio = Math.min(1, Math.max(0, window.scrollY / (vh * 0.85)));
      const handOpacity = 1 - scrollRatio * 0.85; // 1 -> 0.15
      const curtainShiftPx = (mobile ? 18 : 28) * (vw / 100) * scrollRatio;

      // Hover "Toast" nudges both hands 14px closer toward ROUGE
      const toastNudge = 14 * toastCur;

      // 3D Mouse Parallax (desktop only)
      const leftPx = (mobile ? 0 : curNx * 18) + toastNudge - curtainShiftPx;
      const leftPy = mobile ? 0 : curNy * 10;
      const leftRot = mobile ? 0 : curNx * 1.5;

      const rightPx = (mobile ? 0 : -curNx * 16) - toastNudge + curtainShiftPx;
      const rightPy = mobile ? 0 : curNy * 8;
      const rightRot = mobile ? 0 : -curNx * 1.2;

      leftPhys.style.transform = `translate3d(${leftPx.toFixed(2)}px, ${leftPy.toFixed(2)}px, 0) rotate(${leftRot.toFixed(2)}deg)`;
      leftPhys.style.opacity = handOpacity.toFixed(3);

      rightPhys.style.transform = `translate3d(${rightPx.toFixed(2)}px, ${rightPy.toFixed(2)}px, 0) rotate(${rightRot.toFixed(2)}deg)`;
      rightPhys.style.opacity = handOpacity.toFixed(3);

      // Center ROUGE logo: foreground parallax (±6px) + gentle scale (1 -> 0.86) on scroll
      const logoPx = mobile ? 0 : curNx * 6;
      const logoPy = (mobile ? 0 : curNy * 4) - scrollRatio * 24;
      const logoScale = 1 - scrollRatio * 0.14;
      const logoOpacity = Math.max(0.1, 1 - scrollRatio * 1.05);

      emblem.style.transform = `translate3d(${logoPx.toFixed(2)}px, ${logoPy.toFixed(2)}px, 0) scale(${logoScale.toFixed(4)})`;
      emblem.style.opacity = logoOpacity.toFixed(3);
    }

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ============================================================================
// 6. CUSTOM MAGNETIC CURSOR & 3D KEYHOLDER CARD TILT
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
// 7. SCROLL CHOREOGRAPHY (THRESHOLD DOCKING + REVEALS)
// ============================================================================
function initScrollChoreography() {
  const header = document.getElementById("siteHeader");

  function onScroll() {
    const y = window.scrollY;
    const vh = window.innerHeight || 800;

    header.classList.toggle("scrolled", y > vh * 0.55);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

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
// 8. SECTION 2: THE POUR RITUAL RENDERER & COLOR-MATCHED LIGHTING SYNC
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
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
          <span class="mono-xs" style="color:${drink.gaugeColor};">${escapeHtml(drink.index)} &mdash; SIGNATURE HOUSE RITUAL</span>
          <span class="mono-xs muted">${escapeHtml(drink.glowLabel)}</span>
        </div>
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
            ADD TO BAR TAB &mdash; ${formatPHP(drink.price)}
          </button>
        </div>
      </article>
    `
  ).join("");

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
    el.style.borderColor = i === idx ? drink.gaugeColor : "";
  });

  document.getElementById("ritualBatchTag").textContent = drink.batch;
  document.getElementById("ritualIndexTag").textContent = drink.index;

  const glowEl = document.getElementById("ritualAmbientGlow");
  glowEl.style.background = drink.glow;

  const frameEl = document.getElementById("ritualPhotoFrame");
  if (frameEl) {
    frameEl.classList.toggle("paper-matte", Boolean(drink.paperArt));
  }

  const imgEl = document.getElementById("ritualStageImg");
  if (imgEl.getAttribute("src") !== drink.image) {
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
// 9. SECTION 3: THE SPIRITS VAULT (ANTI-GRID & COLOR-MATCHED QUICK-VIEW)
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
      const primaryMeta = window.getAssetMeta(p.image);
      const hoverMeta = window.getAssetMeta(p.hoverImage);
      const primaryClass = primaryMeta.paperArt ? "paper-art-img" : "";
      const hoverClass = hoverMeta.paperArt ? "paper-art-img" : "";
      const matteClass = primaryMeta.paperArt ? "paper-matte" : "";

      return `
        <article class="vault-card ${wideClass}">
          <div
            class="vault-card-media film-photo-frame ${matteClass}"
            style="--card-glow: ${primaryMeta.glowRgba};"
            onclick="openQuickView('${p.id}')"
            data-cursor="POUR"
          >
            <img class="primary-img ${primaryClass}" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" />
            <img class="hover-img ${hoverClass}" src="${escapeHtml(p.hoverImage)}" alt="${escapeHtml(p.name)} pour view" loading="lazy" />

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
              <span class="vault-price">${formatPHP(p.price)}</span>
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

  const meta = window.getAssetMeta(p.image);
  const glowEl = document.getElementById("qvAmbientGlow");
  if (glowEl) {
    glowEl.style.background = `radial-gradient(circle at 26% 45%, ${meta.glowRgba}, transparent 62%)`;
  }

  const content = document.getElementById("quickViewContent");
  content.innerHTML = `
    <div class="qv-photo film-photo-frame ${meta.paperArt ? "paper-matte" : ""}">
      <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" />
    </div>
    <div class="qv-details">
      <span class="mono-xs" style="color:${meta.glowHex};">${escapeHtml(p.category)} &bull; ${escapeHtml(p.abv)} &bull; ${escapeHtml(p.volume)}</span>
      <h3 id="qvTitle">${escapeHtml(p.name)}</h3>
      <p class="mono-xs muted" style="margin:0 0 1rem;">${escapeHtml(p.tag)} &mdash; LIGHTING: ${escapeHtml(meta.label.toUpperCase())}</p>
      <p style="font-size:0.94rem; color:rgba(244,240,232,0.85); margin:0 0 1.25rem;">${escapeHtml(p.ritual)}</p>

      <div class="flavor-gauges" style="margin-bottom:1.35rem;">
        <div class="gauge-row"><span class="mono-xs">SMOKY</span><div class="gauge-track"><div class="gauge-fill" style="width:${p.gauges.smoky}%; background:${meta.glowHex};"></div></div><span class="mono-xs muted">${p.gauges.smoky}</span></div>
        <div class="gauge-row"><span class="mono-xs">BITTER</span><div class="gauge-track"><div class="gauge-fill" style="width:${p.gauges.bitter}%; background:${meta.glowHex};"></div></div><span class="mono-xs muted">${p.gauges.bitter}</span></div>
        <div class="gauge-row"><span class="mono-xs">CITRUS</span><div class="gauge-track"><div class="gauge-fill" style="width:${p.gauges.citrus}%; background:${meta.glowHex};"></div></div><span class="mono-xs muted">${p.gauges.citrus}</span></div>
        <div class="gauge-row"><span class="mono-xs">BOTANICAL</span><div class="gauge-track"><div class="gauge-fill" style="width:${p.gauges.botanical}%; background:${meta.glowHex};"></div></div><span class="mono-xs muted">${p.gauges.botanical}</span></div>
      </div>

      <p class="mono-xs muted" style="margin:0 0 1.4rem;">SONIC PAIRING: ${escapeHtml(p.music)}</p>

      <button
        type="button"
        class="btn-magnetic btn-vermilion"
        style="width:100%; justify-content:center;"
        onclick="addToBarTab('${p.id}'); closeQuickView();"
      >
        ADD TO BAR TAB &mdash; ${formatPHP(p.price)}
      </button>
    </div>
  `;

  document.getElementById("quickViewModal").classList.remove("hidden");
}

function closeQuickView() {
  document.getElementById("quickViewModal").classList.add("hidden");
}

// ============================================================================
// 10. SECTION 6: SLIDE-OVER "BAR TAB" LEDGER CART (COMPACT 64x80 THUMBS)
// ============================================================================
function resolveProductById(productId) {
  if (productId === CRYSTAL_ICE_ITEM.id) return CRYSTAL_ICE_ITEM;
  if (productId === CELLAR_FLIGHT_ITEM.id) return CELLAR_FLIGHT_ITEM;
  return VAULT_PRODUCTS.find((p) => p.id === productId);
}

function addToBarTab(productId) {
  const prod = resolveProductById(productId);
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
      image: prod.thumb || prod.image,
      qty: 1
    });
  }

  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
  renderBarTab();
  toggleBarTab(true);
  showToast(`Added ${prod.name} (${formatPHP(prod.price)}) to your Bar Tab.`);
}

function addCrystalIceUpsell() {
  addToBarTab(CRYSTAL_ICE_ITEM.id);
}

function addCellarFlightToTab() {
  addToBarTab(CELLAR_FLIGHT_ITEM.id);
}

function updateTabQty(itemId, delta) {
  const idx = state.cart.findIndex((c) => c.id === itemId);
  if (idx === -1) return;
  const next = state.cart[idx].qty + delta;
  if (next <= 0) state.cart.splice(idx, 1);
  else state.cart[idx].qty = next;

  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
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
  const liveRules = window.RougeStore ? window.RougeStore.getState().settings : null;
  const freeThreshold = liveRules ? liveRules.freeDeliveryThreshold : FREE_DELIVERY_THRESHOLD;
  const activeDeliveryFee = liveRules ? liveRules.deliveryFee : DELIVERY_FEE;
  const isPickup = state.fulfillment === "pickup";
  const freeDelivery = isPickup || subtotal === 0 || subtotal >= freeThreshold;
  const fee = freeDelivery ? 0 : activeDeliveryFee;
  const grand = subtotal + fee;

  headerCount.textContent = String(totalQty);
  mobileCount.textContent = String(totalQty);
  mobileTotal.textContent = formatPHP(grand);
  subtotalEl.textContent = formatPHP(subtotal);
  deliveryLabel.textContent = isPickup ? "CHILLED AT TABLE SERVICE" : "60-MIN CHILLED COURIER";
  deliveryFeeEl.textContent = subtotal === 0 ? formatPHP(0) : freeDelivery ? "COMPLIMENTARY" : formatPHP(fee);
  grandTotalEl.textContent = formatPHP(grand);

  const pct = Math.min(100, Math.round((subtotal / Math.max(1, freeThreshold)) * 100));
  progressFill.style.width = `${pct}%`;
  progressPct.textContent = `${pct}%`;
  if (subtotal >= freeThreshold) {
    progressText.textContent = "COMPLIMENTARY DELIVERY + THERMAL ICE PACK UNLOCKED";
    progressText.style.color = "#C7FF4E";
  } else {
    progressText.textContent = `ADD ${formatPHP(freeThreshold - subtotal)} FOR FREE DELIVERY + THERMAL ICE PACK`;
    progressText.style.color = "";
  }

  const hasIce = state.cart.some((i) => i.id === CRYSTAL_ICE_ITEM.id);
  upsellBox.classList.toggle("hidden", hasIce);

  if (state.cart.length === 0) {
    listEl.innerHTML = `<p class="mono-xs muted" style="text-align:center; padding:3rem 1rem;">YOUR BAR TAB IS EMPTY.<br/>SELECT A BOTTLE FROM THE VAULT TO BEGIN.</p>`;
    return;
  }

  listEl.innerHTML = state.cart
    .map((item) => {
      const meta = window.getAssetMeta(item.image);
      return `
      <div class="tab-line-item">
        <div class="tab-thumb-wrap ${meta.paperArt ? "tab-thumb-paper" : ""}">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" width="64" height="80" />
        </div>
        <div class="tab-item-info">
          <div class="tab-item-top">
            <strong>${escapeHtml(item.name)}</strong>
            <span class="mono-xs accent-amber">${formatPHP(item.price * item.qty)}</span>
          </div>
          <span class="mono-xs muted" style="font-size:0.64rem;">${escapeHtml(item.tag)}</span>
          <div class="tab-stepper">
            <button type="button" onclick="updateTabQty('${item.id}', -1)" aria-label="Decrease quantity">&minus;</button>
            <span class="mono-xs">${item.qty}</span>
            <button type="button" onclick="updateTabQty('${item.id}', 1)" aria-label="Increase quantity">+</button>
          </div>
        </div>
      </div>
    `;
    })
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

  const refCode = "RG-" + Math.floor(1000 + Math.random() * 9000);
  const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
  const liveSettings = window.RougeStore ? window.RougeStore.getState().settings : null;
  const freeThresh = liveSettings ? liveSettings.freeDeliveryThreshold : FREE_DELIVERY_THRESHOLD;
  const delFee = liveSettings ? liveSettings.deliveryFee : DELIVERY_FEE;
  const fee = state.fulfillment === "pickup" || subtotal >= freeThresh ? 0 : delFee;

  if (window.RougeStore) {
    const member = safeRead("rouge_google_member", null);
    window.RougeStore.recordStorefrontOrder({
      id: refCode,
      customerName: member?.name || "Walk-In Keyholder",
      customerEmail: member?.email || "guest@rouge.cebu",
      avatar: member?.avatar,
      fulfillment: state.fulfillment,
      hasCrystalIce: state.cart.some((i) => i.id === CRYSTAL_ICE_ITEM.id),
      items: state.cart.map((i) => ({ name: i.name, qty: i.qty, price: i.price })),
      subtotal,
      deliveryFee: fee,
      total: subtotal + fee,
      paymentMethod: "GCASH",
      paymentStatus: "PAID"
    });
  }

  const modeText =
    state.fulfillment === "pickup" ? "chilled at your ROUGE Cebu table tonight" : "dispatched via 60-min chilled courier";

  state.cart = [];
  localStorage.removeItem(CART_STORAGE_KEY);
  renderBarTab();
  toggleBarTab(false);
  showToast(`Bar Tab #${refCode} settled — ${modeText}.`);
}

// ============================================================================
// 11. SECTION 5: VELVET ROPE TABLE BOOKING, GUESTLIST & LOCKER MODALS
// ============================================================================
function selectBookingChip(group, btnEl) {
  const parent = btnEl.parentElement;
  parent.querySelectorAll(".arch-chip").forEach((c) => c.classList.remove("active"));
  btnEl.classList.add("active");

  if (group === "night") state.booking.night = btnEl.dataset.night;
  if (group === "party") state.booking.party = btnEl.dataset.party;
  if (group === "zone") {
    state.booking.zone = btnEl.dataset.zone;
    state.booking.minSpend = Number(btnEl.dataset.min || 22330);
    document.getElementById("bookingMinDisplay").textContent = `${formatPHP(state.booking.minSpend)} • ${state.booking.zone}`;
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

  if (state.booking.bottles.length > 0) {
    setFulfillmentMode("pickup");
    state.booking.bottles.forEach((id) => {
      const prod = VAULT_PRODUCTS.find((p) => p.id === id);
      if (prod && !state.cart.some((c) => c.id === prod.id)) {
        state.cart.push({
          id: prod.id,
          name: prod.name,
          tag: prod.tag,
          price: prod.price,
          image: prod.thumb || prod.image,
          qty: 1
        });
      }
    });
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
    renderBarTab();
  }

  if (window.RougeStore) {
    window.RougeStore.recordStorefrontReservation({
      passCode: code,
      guestName: name,
      guestContact: document.getElementById("bookingContact").value.trim(),
      night: state.booking.night,
      partySize: state.booking.party,
      zone: state.booking.zone,
      minSpend: state.booking.minSpend,
      bottleIds: state.booking.bottles
    });
  }

  document.getElementById("tableBookingForm").reset();
  showToast(`Pass ${code} confirmed for ${name} (${state.booking.zone} • ${state.booking.party} • ${state.booking.night}).`);
}

function openGuestlistModal(eventTitle) {
  state.conciergeContext = eventTitle;
  document.getElementById("conciergeEyebrow").textContent = "GUESTLIST // NO-CAMERA FLOOR";
  document.getElementById("conciergeTitle").textContent = eventTitle;
  document.getElementById("conciergeDesc").textContent =
    "Guestlist closes at 23:30 sharp. Entry remains subject to room capacity and 21+ verification at the velvet rope.";
  document.getElementById("conciergeSubmitBtn").textContent = "CONFIRM GUESTLIST SPOT";
  document.getElementById("conciergeModal").classList.remove("hidden");
}

function openLockerModal() {
  state.conciergeContext = "Keyholder Private Locker Application";
  document.getElementById("conciergeEyebrow").textContent = "KEYHOLDER // CHARRED OAK CELLAR";
  document.getElementById("conciergeTitle").textContent = "Apply for a Private Bottle Locker";
  document.getElementById("conciergeDesc").textContent =
    "Only 60 lockers exist in the Manila vault. Our concierge reviews applications weekly.";
  document.getElementById("conciergeSubmitBtn").textContent = "SUBMIT LOCKER APPLICATION";
  document.getElementById("conciergeModal").classList.remove("hidden");
}

function openCellarTastingModal() {
  state.conciergeContext = "Private Cellar Tasting Table";
  document.getElementById("conciergeEyebrow").textContent = "PRIVATE CELLAR // SOMMELIER INVITATION";
  document.getElementById("conciergeTitle").textContent = "Request Private Cellar Tasting";
  document.getElementById("conciergeDesc").textContent =
    "Seated 3-pour candlelight tasting inside the charred oak cellar (Thu–Sun, 21:00 or 23:00 seating).";
  document.getElementById("conciergeSubmitBtn").textContent = "REQUEST CELLAR SEATING";
  document.getElementById("conciergeModal").classList.remove("hidden");
}

function openSignInModal() {
  if (typeof window.vrOpenAuth === "function") {
    window.vrOpenAuth("login");
  }
}

function closeSignInModal() {
  if (typeof window.vrCloseAuth === "function") {
    window.vrCloseAuth();
  }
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
// 12. THRESHOLD 21+ PILL, MENU OVERLAY & OPTIONAL 118 BPM VINYL AMBIENCE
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
  if (typeof window.vrToggleMenu === "function") {
    window.vrToggleMenu(open);
  }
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
// 13. UTILITIES & BOOTSTRAP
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
  initLogoOverride();
  initSmokeCanvas();
  initCreationPhysics();
  // Peephole module orchestrates the VIP door & 4-act arrival if present
  if (!document.getElementById("peepholeOverlay")) {
    runOpeningCutscene(false);
  }
  renderPourRitual();
  renderVaultGrid();
  renderBarTab();
  initScrollChoreography();
  initCursorAndPhysics();

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (cutsceneActive) skipOpeningCutscene();
      toggleBarTab(false);
      toggleMenuOverlay(false);
      closeQuickView();
      closeConciergeModal();
      closeSignInModal();
    }
  });
});


// ============================================================================
// 14. FIXED ARCHITECTURAL MENU DRAWER & GOOGLE-ONLY VELVET-ROPE AUTH MODULE
//     Wired to supabase.auth.signInWithOAuth({ provider: 'google' }) + local fallback
// ============================================================================
(() => {
  const STORAGE_KEY = "rouge_google_member";
  const DEFAULT_GOOGLE_AVATAR =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#C81D35"/>
            <stop offset="100%" stop-color="#D49B4B"/>
          </linearGradient>
        </defs>
        <rect width="96" height="96" rx="48" fill="#1C1A19"/>
        <circle cx="48" cy="48" r="44" fill="url(#g)" fill-opacity="0.22" stroke="url(#g)" stroke-width="2"/>
        <text x="48" y="58" text-anchor="middle" fill="#F4F0E8" font-family="Georgia, serif" font-size="34" font-weight="600">EV</text>
      </svg>`
    );

  function getSupabaseClient() {
    if (window.supabaseClient && window.supabaseClient.auth) return window.supabaseClient;
    if (window.supabase && window.supabase.auth) return window.supabase;
    return null;
  }

  function initVelvetRopeAuthAndMenu() {
    const menuOverlay = document.getElementById("vrMenuOverlay");
    const menuTrigger = document.getElementById("vrMenuTrigger");
    const menuClose = document.getElementById("vrMenuClose");
    const menuLinks = document.querySelectorAll(".vr-menu-link");

    const authBackdrop = document.getElementById("vrAuthBackdrop");
    const authTrigger = document.getElementById("vrAuthTrigger");
    const menuAuthBtn = document.getElementById("vrMenuAuthBtn");
    const authClose = document.getElementById("vrAuthClose");
    const authTitle = document.getElementById("vrAuthTitle");
    const authError = document.getElementById("vrAuthError");
    const signedOutView = document.getElementById("vrAuthSignedOut");
    const signedInView = document.getElementById("vrAuthSignedIn");
    const ageCheck = document.getElementById("vrAgeCheck");
    const ageRow = ageCheck ? ageCheck.closest(".vr-age-gate-row") : null;
    const googleBtn = document.getElementById("vrGoogleBtn");
    const googleBtnText = document.getElementById("vrGoogleBtnText");
    const signOutBtn = document.getElementById("vrSignOutBtn");
    const avatarEl = document.getElementById("vrAccountAvatar");
    const accountNameEl = document.getElementById("vrAccountName");
    const accountEmailEl = document.getElementById("vrAccountEmail");
    const toastEl = document.getElementById("vrToast");

    if (!menuOverlay || !menuTrigger || !authBackdrop || !authTrigger) return;

    let currentUser = safeRead(STORAGE_KEY, null);
    let isConnecting = false;

    function vrShowToast(message) {
      if (!toastEl) return;
      toastEl.textContent = message;
      toastEl.classList.add("is-visible");
      clearTimeout(toastEl._timer);
      toastEl._timer = setTimeout(() => toastEl.classList.remove("is-visible"), 3400);
    }

    function setError(msg) {
      if (!authError) return;
      authError.textContent = msg || "";
      authError.classList.toggle("is-visible", Boolean(msg));
      if (ageRow) ageRow.classList.toggle("is-invalid", Boolean(msg));
    }

    function syncBodyLock() {
      const locked =
        menuOverlay.classList.contains("is-open") ||
        authBackdrop.classList.contains("is-open") ||
        document.body.classList.contains("cutscene-locked");
      document.body.style.overflow = locked ? "hidden" : "";
    }

    // --- MENU CONTROLS ---
    function toggleMenu(open) {
      menuOverlay.classList.toggle("is-open", open);
      menuOverlay.setAttribute("aria-hidden", String(!open));
      menuTrigger.setAttribute("aria-expanded", String(open));
      menuTrigger.textContent = open ? "CLOSE" : "MENU";
      syncBodyLock();
    }

    menuTrigger.addEventListener("click", () => toggleMenu(!menuOverlay.classList.contains("is-open")));
    menuClose.addEventListener("click", () => toggleMenu(false));
    menuOverlay.addEventListener("click", (e) => {
      if (e.target === menuOverlay) toggleMenu(false);
    });
    menuLinks.forEach((link) => link.addEventListener("click", () => toggleMenu(false)));

    // --- GOOGLE-ONLY AUTH MODAL CONTROLS ---
    function syncModalView() {
      const signedIn = Boolean(currentUser);
      if (signedOutView) signedOutView.classList.toggle("hidden", signedIn);
      if (signedInView) signedInView.classList.toggle("hidden", !signedIn);
      if (authTitle) authTitle.textContent = signedIn ? "Keyholder Account" : "Enter With Google";

      if (signedIn && currentUser) {
        if (avatarEl) avatarEl.src = currentUser.avatar || DEFAULT_GOOGLE_AVATAR;
        if (accountNameEl) accountNameEl.textContent = currentUser.name;
        if (accountEmailEl) accountEmailEl.textContent = currentUser.email;
        const isAdmin = window.RougeStore ? window.RougeStore.isAdminUser(currentUser) : currentUser.role === "admin";
        const badgeEl = document.querySelector(".vr-account-badge");
        if (badgeEl) {
          badgeEl.innerHTML = isAdmin
            ? `<span class="vr-status-dot"></span> ROUGE ADMIN &bull; 21+`
            : `<span class="vr-status-dot"></span> GOOGLE KEYHOLDER &bull; 21+`;
        }
        const adminLink = document.getElementById("vrAdminPortalLink");
        if (adminLink) adminLink.classList.toggle("hidden", !isAdmin);
      }
      setError("");
    }

    function openAuth() {
      toggleMenu(false);
      syncModalView();
      authBackdrop.classList.add("is-open");
      authBackdrop.setAttribute("aria-hidden", "false");
      syncBodyLock();
    }

    function closeAuth() {
      authBackdrop.classList.remove("is-open");
      authBackdrop.setAttribute("aria-hidden", "true");
      setError("");
      syncBodyLock();
    }

    function renderSessionUI() {
      const heading = document.getElementById("vrMenuAuthHeading");
      const copy = document.getElementById("vrMenuAuthCopy");
      const headerAdminBtn = document.getElementById("vrHeaderAdminBtn");
      const menuAdminBtn = document.getElementById("vrMenuAdminBtn");
      const modalAdminBtn = document.getElementById("vrAdminPortalLink");
      const isAdmin = Boolean(
        currentUser &&
          (window.RougeStore
            ? window.RougeStore.isAdminUser(currentUser)
            : String(currentUser.email || "").toLowerCase() === "fredthomasmandaya123@gmail.com" || currentUser.role === "admin")
      );

      if (headerAdminBtn) headerAdminBtn.classList.toggle("hidden", !isAdmin);
      if (menuAdminBtn) menuAdminBtn.classList.toggle("hidden", !isAdmin);
      if (modalAdminBtn) modalAdminBtn.classList.toggle("hidden", !isAdmin);

      if (!isAdmin && typeof window.closeAdminDashboard === "function") {
        window.closeAdminDashboard(true);
      }

      if (currentUser) {
        const firstName = (currentUser.name || "Member").split(/\s+/)[0];
        authTrigger.className = "vr-btn-member";
        authTrigger.setAttribute("aria-label", `Account: ${currentUser.name}`);
        authTrigger.innerHTML = `<span class="vr-status-dot"></span><span>${escapeHtml(firstName)}</span>`;
        if (heading) heading.textContent = `Welcome back, ${currentUser.name}`;
        if (copy) copy.textContent = `Signed in with Google (${currentUser.email}). Your PHP Bar Tab & Cebu reservations are synced.`;
        if (menuAuthBtn) menuAuthBtn.textContent = "VIEW GOOGLE ACCOUNT";
      } else {
        authTrigger.className = "vr-btn-ghost";
        authTrigger.setAttribute("aria-label", "Sign In with Google");
        authTrigger.textContent = "SIGN IN";
        if (heading) heading.textContent = "Enter With Google";
        if (copy)
          copy.textContent =
            "Continue with Google to sync your PHP Bar Tab, reserve midnight tables, and unlock chilled local delivery.";
        if (menuAuthBtn) menuAuthBtn.textContent = "SIGN IN WITH GOOGLE";
      }
      syncModalView();
    }

    function setLoggedIn(user, announce = true) {
      const email = user.email || "fredthomasmandaya123@gmail.com";
      const isAdmin =
        user.role === "admin" || email.toLowerCase().trim() === "fredthomasmandaya123@gmail.com";
      currentUser = {
        name: user.name || (isAdmin ? "Fred Thomas Mandaya" : "Elena Vance"),
        email,
        avatar: user.avatar || DEFAULT_GOOGLE_AVATAR,
        role: isAdmin ? "admin" : "customer",
        provider: "google"
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(currentUser));
      } catch {}
      if (window.RougeStore) {
        window.RougeStore.recordGoogleSignIn(currentUser);
      }
      renderSessionUI();
      closeAuth();
      if (announce) {
        const prefix = currentUser.role === "admin" ? "ADMIN ACCESS UNLOCKED" : "SIGNED IN WITH GOOGLE";
        vrShowToast(`${prefix} — WELCOME, ${currentUser.name.toUpperCase()}`);
      }
      if (isAdmin && (window.location.hash === "#command" || window.location.hash === "#admin")) {
        if (typeof window.openAdminDashboard === "function") window.openAdminDashboard();
      }
    }

    async function signOut() {
      const sb = getSupabaseClient();
      if (sb) {
        try {
          await sb.auth.signOut();
        } catch {}
      }
      currentUser = null;
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {}
      if (typeof window.closeAdminDashboard === "function") {
        window.closeAdminDashboard(true);
      }
      renderSessionUI();
      closeAuth();
      toggleMenu(false);
      vrShowToast("SIGNED OUT OF ROUGE");
    }

    // Localhost-only dev testing strip (verifies Admin unlock vs Non-Admin restriction without live OAuth)
    const isLocalHost = ["localhost", "127.0.0.1"].includes(window.location.hostname);
    const devStrip = document.getElementById("vrDevAuthStrip");
    if (devStrip && isLocalHost) {
      devStrip.classList.remove("hidden");
      document.getElementById("vrDevAdminBtn")?.addEventListener("click", () => {
        setLoggedIn({
          name: "Fred Thomas Mandaya",
          email: "fredthomasmandaya123@gmail.com",
          role: "admin",
          avatar: window.RougeStore ? window.RougeStore.avatarSvg("FM", "#C7FF4E") : DEFAULT_GOOGLE_AVATAR
        });
      });
      document.getElementById("vrDevGuestBtn")?.addEventListener("click", () => {
        setLoggedIn({
          name: "Elena Vance",
          email: "guest.visitor@gmail.com",
          role: "customer",
          avatar: DEFAULT_GOOGLE_AVATAR
        });
      });
    }

    window.getRougeCurrentUser = () => currentUser;
    window.rougeSignOutAll = signOut;

    if (ageCheck) {
      ageCheck.addEventListener("change", () => {
        if (ageCheck.checked) setError("");
      });
    }

    // Header pill opens Google Login when signed out, or Account View (photo, name, email, Sign Out) when signed in
    authTrigger.addEventListener("click", () => openAuth());
    if (menuAuthBtn) menuAuthBtn.addEventListener("click", () => openAuth());
    if (authClose) authClose.addEventListener("click", closeAuth);
    authBackdrop.addEventListener("click", (e) => {
      if (e.target === authBackdrop) closeAuth();
    });

    if (signOutBtn) {
      signOutBtn.addEventListener("click", () => signOut());
    }

    // Continue with Google handler (Supabase OAuth when initialized, automatic local demo fallback otherwise)
    if (googleBtn) {
      googleBtn.addEventListener("click", async () => {
        if (isConnecting) return;
        if (ageCheck && !ageCheck.checked) {
          setError("Please confirm you are 21+ of legal drinking age to continue.");
          return;
        }

        setError("");
        isConnecting = true;
        googleBtn.disabled = true;
        if (googleBtnText) googleBtnText.textContent = "Connecting to Google...";

        const sb = getSupabaseClient();
        if (sb) {
          try {
            const redirectUrl = window.location.origin + window.location.pathname;
            const { error } = await sb.auth.signInWithOAuth({
              provider: "google",
              options: { redirectTo: redirectUrl }
            });
            if (error) {
              setError(error.message || "Google sign-in failed. Verify Google provider is enabled in Supabase Auth.");
              isConnecting = false;
              googleBtn.disabled = false;
              if (googleBtnText) googleBtnText.textContent = "Continue with Google";
            }
            return;
          } catch (err) {
            setError(err && err.message ? err.message : "Unable to reach Google Sign-In.");
            isConnecting = false;
            googleBtn.disabled = false;
            if (googleBtnText) googleBtnText.textContent = "Continue with Google";
            return;
          }
        }

        // Local demo session fallback (only when Supabase client is not present)
        setTimeout(() => {
          isConnecting = false;
          googleBtn.disabled = false;
          if (googleBtnText) googleBtnText.textContent = "Continue with Google";
          setLoggedIn({
            name: "Fred Thomas Mandaya",
            email: "fredthomasmandaya123@gmail.com",
            role: "admin",
            avatar: window.RougeStore ? window.RougeStore.avatarSvg("FM", "#C7FF4E") : DEFAULT_GOOGLE_AVATAR
          });
        }, 520);
      });
    }

    // Sync active Supabase Google session on page load & OAuth redirect callback
    const sb = getSupabaseClient();
    if (sb) {
      const mapSupaUser = (u, profileRole) => ({
        id: u.id,
        name: u.user_metadata?.full_name || u.user_metadata?.name || (u.email ? u.email.split("@")[0] : "Keyholder"),
        email: u.email || "",
        avatar: u.user_metadata?.avatar_url || u.user_metadata?.picture || DEFAULT_GOOGLE_AVATAR,
        role: profileRole || u.app_metadata?.role || "customer"
      });

      const syncProfileAndGetRole = async (u) => {
        try {
          // Never send `role` on upsert so existing admin accounts are preserved!
          await sb.from("profiles").upsert(
            {
              id: u.id,
              email: u.email || "",
              full_name: u.user_metadata?.full_name || u.user_metadata?.name || "",
              avatar_url: u.user_metadata?.avatar_url || u.user_metadata?.picture || ""
            },
            { onConflict: "id" }
          );
          const { data: prof } = await sb.from("profiles").select("role").eq("id", u.id).maybeSingle();
          return prof?.role || u.app_metadata?.role || "customer";
        } catch {
          return u.app_metadata?.role || "customer";
        }
      };

      sb.auth.getSession().then(async ({ data }) => {
        if (data && data.session && data.session.user) {
          const role = await syncProfileAndGetRole(data.session.user);
          setLoggedIn(mapSupaUser(data.session.user, role), false);
        }
      });

      sb.auth.onAuthStateChange(async (event, session) => {
        if (session && session.user) {
          const role = await syncProfileAndGetRole(session.user);
          setLoggedIn(mapSupaUser(session.user, role), event === "SIGNED_IN");
          if (window.location.hash && window.location.hash.includes("access_token")) {
            window.history.replaceState({}, document.title, window.location.pathname);
          }
        } else if (event === "SIGNED_OUT") {
          currentUser = null;
          try {
            localStorage.removeItem(STORAGE_KEY);
          } catch {}
          renderSessionUI();
        }
      });
    }

    // Global ESC close
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAuth();
        toggleMenu(false);
      }
    });

    window.vrToggleMenu = toggleMenu;
    window.vrOpenAuth = openAuth;
    window.vrCloseAuth = closeAuth;

    renderSessionUI();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initVelvetRopeAuthAndMenu);
  } else {
    initVelvetRopeAuthAndMenu();
  }
})();


// ============================================================================
// 15. REAL-TIME STOREFRONT SYNC FROM ROUGE COMMAND (SETTINGS, INVENTORY & PRICES)
// ============================================================================
(() => {
  function syncStorefrontFromCommand() {
    if (!window.RougeStore) return;
    const st = window.RougeStore.getState();
    const s = st.settings;

    // 1. Live Header Banner & Club Door Status Dot
    const livePillText = document.querySelector(".club-live-pill .mono-xs");
    const liveDot = document.querySelector(".club-live-pill .absinthe-dot");
    if (livePillText && s.headerBanner) livePillText.textContent = s.headerBanner;
    if (liveDot) {
      liveDot.style.background = s.doorsOpen ? "#C7FF4E" : "#C81D35";
      liveDot.style.boxShadow = s.doorsOpen ? "0 0 8px #C7FF4E" : "0 0 8px #C81D35";
    }

    // 2. Kinetic Marquee Copy
    document.querySelectorAll(".marquee-track span").forEach((sp) => {
      if (s.marqueeText) sp.textContent = s.marqueeText;
    });

    // 3. Cutscene Mode
    if (s.cutsceneMode === "FAST_FADE") {
      try { sessionStorage.setItem("rougeIntroSeen", "true"); } catch {}
    }

    // 4. VIP Booth Table Minimum Sync
    const boothChip = document.querySelector('#zoneChips [data-zone="BOOTH"]');
    if (boothChip && s.vipTableMin) {
      boothChip.dataset.min = String(s.vipTableMin);
      if (state.booking.zone === "BOOTH") {
        state.booking.minSpend = s.vipTableMin;
        const minDisp = document.getElementById("bookingMinDisplay");
        if (minDisp) minDisp.textContent = `${formatPHP(s.vipTableMin)} • BOOTH`;
      }
    }

    // 5. Inventory CRUD -> Live Storefront Vault & Pour Ritual Sync
    if (Array.isArray(st.inventory)) {
      st.inventory.forEach((inv) => {
        if (inv.id === CRYSTAL_ICE_ITEM.id) {
          CRYSTAL_ICE_ITEM.price = inv.price;
          const iceBtn = document.querySelector("#iceUpsellBox .upsell-add-btn");
          if (iceBtn) iceBtn.textContent = `+ ADD ${formatPHP(inv.price)}`;
          return;
        }
        const existingVault = VAULT_PRODUCTS.find((p) => p.id === inv.id);
        if (existingVault) {
          existingVault.name = inv.name;
          existingVault.price = inv.price;
          existingVault.abv = inv.abv || existingVault.abv;
          existingVault.badge = !inv.visible ? "SOLD OUT" : inv.stock < 5 ? "LOW STOCK" : existingVault.wide ? "BARTENDER'S CUT" : "";
          if (inv.image) existingVault.image = inv.image;
        } else {
          // Brand-new drink added in ROUGE COMMAND appears live in the Storefront Vault
          VAULT_PRODUCTS.unshift({
            id: inv.id,
            name: inv.name,
            category: inv.category === "Cold Beer" ? "Club Packs" : inv.category,
            tag: `${inv.volume || "500ML"} • ${inv.batch || "NEW DROP"}`,
            abv: inv.abv || "20.0% ABV",
            volume: `${inv.volume || "500ML"} • ${inv.batch || "VAULT"}`,
            price: inv.price,
            wide: false,
            badge: !inv.visible ? "SOLD OUT" : "NEW DROP",
            image: inv.image || A.DRINK_1,
            hoverImage: inv.image || A.DRINK_1,
            thumb: inv.image || A.DRINK_1,
            ritual: "House-curated release direct from the ROUGE Cebu cellar.",
            music: "118 BPM late-night room set",
            gauges: inv.gauges || { smoky: 50, bitter: 50, citrus: 60, botanical: 60 }
          });
        }
        const existingRitual = RITUAL_DRINKS.find((r) => r.id === inv.id);
        if (existingRitual) {
          existingRitual.name = inv.name;
          existingRitual.price = inv.price;
        }
      });

      // Update ALL [N] count pill dynamically if admin added drinks
      const allTabCount = document.querySelector('.vault-tab[data-cat="all"] .mono-xs');
      if (allTabCount) allTabCount.textContent = `[${String(VAULT_PRODUCTS.length).padStart(2, "0")}]`;
    }

    renderPourRitual();
    renderVaultGrid();
    renderBarTab();
  }

  window.syncStorefrontFromCommand = syncStorefrontFromCommand;

  document.addEventListener("DOMContentLoaded", () => {
    syncStorefrontFromCommand();
    if (window.RougeStore) window.RougeStore.subscribe(syncStorefrontFromCommand);
  });
})();
