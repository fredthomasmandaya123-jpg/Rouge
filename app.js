// ============================================================================
// ROUGE — VINYL LISTENING BAR, CAFÉ & CRAFT COCKTAIL HOUSE
// Interactive Day/Night Ambiance, Web Audio Vinyl Deck, Bottle Shop & Bookings
// ============================================================================

const FREE_DELIVERY_THRESHOLD = 4500;
const COURIER_FEE = 250;

// 1. CURATED VINYL TRACKS (WITH WARM WEB AUDIO CHORD VOICINGS)
const VINYL_TRACKS = [
  {
    id: "rg-01",
    code: "RG-01",
    title: "Midnight Shinjuku Jazz",
    artist: "Side A — Rouge House Trio (Tokyo Pressing)",
    duration: "04:18",
    mood: "night",
    // Warm minor 9th chord frequencies (Hz)
    chords: [
      [146.83, 220.0, 261.63, 329.63, 392.0], // Dm9
      [196.0, 246.94, 293.66, 349.23, 440.0], // G13
      [130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9
      [110.0, 196.0, 246.94, 261.63, 329.63]  // Am9
    ]
  },
  {
    id: "rg-02",
    code: "RG-02",
    title: "Velvet Negroni Dub",
    artist: "Side B — Atelier 42 Collective (Paris LP)",
    duration: "05:02",
    mood: "night",
    chords: [
      [116.54, 174.61, 207.65, 261.63, 311.13], // Bbm9
      [155.56, 207.65, 233.08, 293.66, 349.23], // Eb9
      [103.83, 155.56, 196.0, 233.08, 261.63],  // Abmaj9
      [130.81, 185.0, 220.0, 261.63, 311.13]    // Cm9
    ]
  },
  {
    id: "rg-03",
    code: "RG-03",
    title: "Morning Pour-Over Rhodes",
    artist: "Side A — Café Lumière Quartet (Day Edition)",
    duration: "03:46",
    mood: "day",
    chords: [
      [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
      [164.81, 196.0, 246.94, 293.66, 349.23], // Em7
      [146.83, 220.0, 261.63, 329.63, 392.0], // Dm9
      [130.81, 196.0, 246.94, 293.66, 392.0]  // Cmaj9
    ]
  },
  {
    id: "rg-04",
    code: "RG-04",
    title: "Crimson City Pop 1984",
    artist: "Side B — Shibuya Afterhours (180g Vinyl)",
    duration: "04:41",
    mood: "night",
    chords: [
      [164.81, 246.94, 293.66, 369.99, 440.0], // Em9
      [146.83, 220.0, 261.63, 329.63, 392.0],  // Dm9
      [130.81, 196.0, 246.94, 329.63, 392.0],  // Cmaj9
      [123.47, 185.0, 220.0, 293.66, 369.99]   // Bm7
    ]
  }
];

// 2. CRAFT COCKTAILS, RARE SPIRITS & NATURAL WINE CATALOG (PRICED IN ₱)
const BOTTLE_CATALOG = [
  {
    id: "btl-smoked-negroni",
    name: "Rouge Smoked Negroni",
    category: "Bottled Cocktails",
    abv: 26,
    flavor: "Bitter-Sweet • Cherry Wood",
    notes: "Small-batch gin, aged red vermouth, bitter aperitivo, and cold-smoked cherry wood finish. Pour directly over a crystal ice cube.",
    badge: "HOUSE SIGNATURE",
    image: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=900&q=80",
    variants: [
      { label: "250ml (3 Pours)", price: 1150 },
      { label: "500ml (6 Pours)", price: 2150 },
      { label: "750ml Wax-Sealed", price: 2990 }
    ]
  },
  {
    id: "btl-hinoki-old-fashioned",
    name: "Kyoto Hinoki Old Fashioned",
    category: "Bottled Cocktails",
    abv: 32,
    flavor: "Smoky • Cedar & Dark Sugar",
    notes: "Japanese blended whisky stirred with Okinawa kokuto black sugar, hinoki cypress bitters, and charred orange peel.",
    badge: "BESTSELLER",
    image: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=900&q=80",
    variants: [
      { label: "250ml (3 Pours)", price: 1350 },
      { label: "500ml (6 Pours)", price: 2490 },
      { label: "750ml Wax-Sealed", price: 3450 }
    ]
  },
  {
    id: "btl-espresso-martini",
    name: "Midnight Velvet Espresso Martini",
    category: "Bottled Cocktails",
    abv: 21,
    flavor: "Rich • Roasted Espresso & Cacao",
    notes: "Cold-brewed single-origin Ethiopian espresso from our daytime café blended with artisanal vodka, dark cacao liqueur, and Madagascar vanilla.",
    badge: "CAFÉ × BAR",
    image: "https://images.unsplash.com/photo-1545438102-799c3991ffb2?auto=format&fit=crop&w=900&q=80",
    variants: [
      { label: "250ml (3 Pours)", price: 1050 },
      { label: "500ml (6 Pours)", price: 1950 },
      { label: "750ml Wax-Sealed", price: 2790 }
    ]
  },
  {
    id: "btl-yuzu-highball",
    name: "Yuzu & Shiso Botanical Gin",
    category: "Spirits & Whisky",
    abv: 43,
    flavor: "Crisp • Kochi Yuzu & Red Shiso",
    notes: "Craft copper-pot distilled dry gin infused with fresh Japanese yuzu zest, red shiso leaf, and sansho peppercorn.",
    badge: "LIMITED BATCH",
    image: "https://images.unsplash.com/photo-1563223771-5fe4038fbfc9?auto=format&fit=crop&w=900&q=80",
    variants: [
      { label: "500ml Bottle", price: 2890 },
      { label: "750ml Collector", price: 3950 }
    ]
  },
  {
    id: "btl-mizunara-whisky",
    name: "Atelier Cask Single Malt Whisky",
    category: "Spirits & Whisky",
    abv: 46,
    flavor: "Oak • Sandalwood & Dried Fig",
    notes: "Finished in rare Mizunara oak casks for warm incense spice, honeyed pear, and a velvety lingering finish built for late-night vinyl.",
    badge: "RARE ALLOCATION",
    image: "https://images.unsplash.com/photo-1527281400683-1aae777175f8?auto=format&fit=crop&w=900&q=80",
    variants: [
      { label: "700ml Bottle", price: 5490 },
      { label: "700ml + 2 Rocks Glasses", price: 6690 }
    ]
  },
  {
    id: "btl-crimson-pinot",
    name: "Domaine Rouge Natural Pinot Noir",
    category: "Natural Wine",
    abv: 13,
    flavor: "Silky • Wild Cherry & Earth",
    notes: "Unfiltered low-intervention Burgundy-style Pinot Noir bursting with dark raspberry, crushed rose petal, and crisp minerality.",
    badge: "SOMMELIER PICK",
    image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=900&q=80",
    variants: [
      { label: "750ml Bottle", price: 2650 },
      { label: "Case of 3 Bottles", price: 7490 }
    ]
  },
  {
    id: "btl-tasting-flight",
    name: "Afterhours Cocktail Tasting Flight",
    category: "Tasting Sets",
    abv: 26,
    flavor: "Curated Trio • 3 × 200ml",
    notes: "Includes 200ml wax-sealed bottles of Smoked Negroni, Kyoto Hinoki Old Fashioned, and Midnight Espresso Martini plus tasting notes card.",
    badge: "GIFT BOX",
    image: "https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=900&q=80",
    variants: [
      { label: "Trio Gift Box", price: 3190 },
      { label: "Trio + Vinyl Liner Notes", price: 3690 }
    ]
  },
  {
    id: "btl-vinyl-collectors",
    name: "Vinyl & Negroni Collector Box",
    category: "Tasting Sets",
    abv: 26,
    flavor: "500ml Cocktail + 180g House LP",
    notes: "Our 500ml Rouge Smoked Negroni paired with a numbered 180g pressing of 'Midnight Shinjuku Jazz' and a crystal mixing glass.",
    badge: "DROP 04",
    image: "https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=900&q=80",
    variants: [
      { label: "Collector Edition", price: 4890 }
    ]
  }
];

// 3. IN-HOUSE LOUNGE MENU (TRANSFORMS BETWEEN DAY CAFÉ & NIGHT BAR)
const LOUNGE_MENUS = {
  night: [
    {
      name: "Clarified Crimson Negroni",
      desc: "Gin, bitter aperitivo, sweet vermouth milk-clarified with hibiscus and blood orange oil.",
      price: "₱580"
    },
    {
      name: "Shinjuku Hinoki Highball",
      desc: "Japanese whisky, triple-filtered soda at 2°C, cedar mist, and lemon twist.",
      price: "₱520"
    },
    {
      name: "Black Sesame Espresso Martini",
      desc: "Toasted black sesame vodka, single-origin ristretto, dark cacao, sea salt foam.",
      price: "₱560"
    },
    {
      name: "Smoked Plum Boulevardier",
      desc: "Bourbon, umeshu plum wine, Campari, smoked under a glass cloche tableside.",
      price: "₱620"
    },
    {
      name: "Sake & White Peach Spritz",
      desc: "Junmai Daiginjo sake, white peach purée, yuzu tonic, chilled coupe.",
      price: "₱490"
    },
    {
      name: "Mizunara Cask Flight (3 × 30ml)",
      desc: "Guided tasting of three small-batch Japanese and Scottish single malts.",
      price: "₱1,450"
    }
  ],
  day: [
    {
      name: "Ethiopian Yirgacheffe Pour-Over",
      desc: "Hand-poured V60 with jasmine blossom, bergamot, and bright peach notes.",
      price: "₱260"
    },
    {
      name: "Kyoto Dirty Matcha Latte",
      desc: "Ceremonial Uji matcha layered over oat milk and a double house ristretto.",
      price: "₱290"
    },
    {
      name: "Crimson Orange Espresso Tonic",
      desc: "Double espresso pulled over chilled botanical tonic and dehydrated blood orange.",
      price: "₱275"
    },
    {
      name: "Black Sesame Kouign-Amann",
      desc: "Caramelized Breton pastry laminated with roasted black sesame butter.",
      price: "₱240"
    },
    {
      name: "Yuzu & Ricotta Brioche Toast",
      desc: "Thick-cut milk bread, whipped honey ricotta, candied yuzu peel.",
      price: "₱340"
    },
    {
      name: "Cold-Brewed Café Flight",
      desc: "18-hour Kyoto slow drip paired with sparkling cascara tea.",
      price: "₱320"
    }
  ],
  bites: [
    {
      name: "Wagyu Katsu Sando",
      desc: "Crispy panko A4 wagyu striploin, house tonkatsu glaze, toasted shokupan.",
      price: "₱890"
    },
    {
      name: "Truffle Parmesan Pommes Frites",
      desc: "Hand-cut shoestring fries, black truffle oil, aged Reggiano, yuzu kosho aioli.",
      price: "₱420"
    },
    {
      name: "Miso-Glazed Camembert & Sourdough",
      desc: "Warm baked wheel with white miso honey, figs, and charred country bread.",
      price: "₱640"
    },
    {
      name: "Smoked Duck & Pickled Plum Crostini",
      desc: "Tea-smoked duck breast, sour cherry jam, micro shiso.",
      price: "₱540"
    }
  ]
};

// ============================================================================
// 4. APPLICATION STATE
// ============================================================================
function safeReadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

const state = {
  theme: localStorage.getItem("rouge_lounge_theme") || "night",
  activeCategory: "all",
  searchQuery: "",
  sortBy: "featured",
  selectedVariants: {},
  activeMenuTab: (localStorage.getItem("rouge_lounge_theme") || "night") === "day" ? "day" : "night",
  cart: safeReadJSON("rouge_lounge_cart", []),
  reservations: safeReadJSON("rouge_lounge_reservations", []),
  orders: safeReadJSON("rouge_lounge_orders", []),
  currentTrackIndex: 0,
  isPlaying: false,
  volume: 0.45
};

// ============================================================================
// 5. WEB AUDIO API WARM HI-FI VINYL SYNTHESIZER (100% RELIABLE, ZERO DEAD URLs)
// ============================================================================
let audioCtx = null;
let masterGain = null;
let crackleNode = null;
let chordTimer = null;
let chordStep = 0;

function ensureAudioContext() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = state.volume * 0.22;
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

function startVinylCrackle() {
  if (!audioCtx || crackleNode) return;
  const bufferSize = audioCtx.sampleRate * 2;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    // Gentle warm vinyl dust crackle
    const pop = Math.random() > 0.9985 ? (Math.random() * 0.35 - 0.175) : 0;
    const hiss = (Math.random() * 2 - 1) * 0.008;
    data[i] = hiss + pop;
  }

  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;

  const filter = audioCtx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1800;

  const crackleGain = audioCtx.createGain();
  crackleGain.gain.value = 0.28;

  noise.connect(filter);
  filter.connect(crackleGain);
  crackleGain.connect(masterGain);
  noise.start();
  crackleNode = noise;
}

function stopVinylCrackle() {
  if (crackleNode) {
    try { crackleNode.stop(); } catch {}
    crackleNode.disconnect();
    crackleNode = null;
  }
}

function playWarmChord(freqs) {
  if (!audioCtx || !masterGain) return;
  const now = audioCtx.currentTime;
  const chordLen = 2.6;

  freqs.forEach((freq, idx) => {
    const osc = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();
    const lowpass = audioCtx.createBiquadFilter();

    osc.type = idx % 2 === 0 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(freq, now);

    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(920, now);

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.11 / freqs.length, now + 0.14);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + chordLen);

    osc.connect(lowpass);
    lowpass.connect(noteGain);
    noteGain.connect(masterGain);

    osc.start(now + idx * 0.045);
    osc.stop(now + chordLen + 0.1);
  });
}

function startAudioLoop() {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  startVinylCrackle();
  stopChordTimer();

  const playNext = () => {
    const track = VINYL_TRACKS[state.currentTrackIndex];
    const chord = track.chords[chordStep % track.chords.length];
    playWarmChord(chord);
    chordStep += 1;
  };

  playNext();
  chordTimer = setInterval(playNext, 2650);
}

function stopChordTimer() {
  if (chordTimer) {
    clearInterval(chordTimer);
    chordTimer = null;
  }
}

function toggleVinylPlayback(forcePlay = null) {
  const nextState = forcePlay !== null ? forcePlay : !state.isPlaying;
  state.isPlaying = nextState;

  const disc = document.getElementById("vinylDisc");
  const arm = document.getElementById("tonearm");
  const eq = document.getElementById("eqBars");
  const icon = document.getElementById("playPauseIcon");

  disc.classList.toggle("spinning", state.isPlaying);
  arm.classList.toggle("engaged", state.isPlaying);
  eq.classList.toggle("playing", state.isPlaying);
  icon.innerHTML = state.isPlaying ? "&#10074;&#10074;" : "&#9654;";

  if (state.isPlaying) {
    startAudioLoop();
    const track = VINYL_TRACKS[state.currentTrackIndex];
    showToast(`Now spinning: ${track.title}`);
  } else {
    stopChordTimer();
    stopVinylCrackle();
  }
}

function selectTrack(index, autoPlay = true) {
  state.currentTrackIndex = (index + VINYL_TRACKS.length) % VINYL_TRACKS.length;
  chordStep = 0;
  renderTurntable();
  if (autoPlay) {
    toggleVinylPlayback(true);
  }
}

function nextTrack() {
  selectTrack(state.currentTrackIndex + 1, true);
}

function prevTrack() {
  selectTrack(state.currentTrackIndex - 1, true);
}

function updateVinylVolume(val) {
  state.volume = Number(val) / 100;
  if (masterGain && audioCtx) {
    masterGain.gain.setTargetAtTime(state.volume * 0.22, audioCtx.currentTime, 0.05);
  }
}

function renderTurntable() {
  const track = VINYL_TRACKS[state.currentTrackIndex];
  document.getElementById("nowPlayingTitle").textContent = track.title;
  document.getElementById("nowPlayingArtist").textContent = track.artist;
  document.getElementById("vinylLabelCode").textContent = track.code;

  const listEl = document.getElementById("trackList");
  listEl.innerHTML = VINYL_TRACKS.map(
    (t, idx) => `
      <button
        type="button"
        class="track-item ${idx === state.currentTrackIndex ? "active" : ""}"
        onclick="selectTrack(${idx}, true)"
      >
        <span><strong>${escapeHtml(t.code)}</strong> &middot; ${escapeHtml(t.title)}</span>
        <small>${escapeHtml(t.duration)}</small>
      </button>
    `
  ).join("");
}

// ============================================================================
// 6. DAY CAFÉ / NIGHT BAR AMBIANCE TOGGLE
// ============================================================================
function applyAmbianceTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("rouge_lounge_theme", theme);

  const isDay = theme === "day";
  document.getElementById("modeIcon").innerHTML = isDay ? "&#9728;" : "&#9790;";
  document.getElementById("modeLabel").textContent = isDay ? "Day Café" : "Night Bar";
  document.getElementById("heroStatusText").textContent = isDay
    ? "DAYLIGHT CAFÉ • SINGLE-ORIGIN ESPRESSO & AMBIENT VINYL"
    : "NIGHT SESSION • ANALOG VINYL & CRAFT COCKTAILS";
  document.getElementById("heroTitle").textContent = isDay
    ? "Sunlit Espresso & Analog Vinyl Mornings."
    : "Velvet Acoustics & Small-Batch Spirits.";
  document.getElementById("heroSubtitle").textContent = isDay
    ? "Start slow with hand-poured Ethiopian V60, ceremonial Uji matcha, and soft daytime jazz records—or stock your home bar with our wax-sealed bottled cocktails for tonight."
    : "A Tokyo-meets-Paris hi-fi listening lounge pouring single-origin espresso by sunlight and smoked negronis, rare Japanese whiskies, and late-night vinyl sets after dusk. Order our bottled house cocktails straight to your door or reserve an acoustic booth.";

  switchLoungeMenu(isDay ? "day" : "night");
}

function toggleAmbianceMode() {
  const next = state.theme === "night" ? "day" : "night";
  applyAmbianceTheme(next);
  showToast(
    next === "day"
      ? "Switched to Day Café Mode — Espresso menu & sunlit palette active."
      : "Switched to Night Bar Mode — Late-night cocktail program active."
  );
}

// ============================================================================
// 7. BOTTLE SHOP CATALOG, VARIANT SELECTION & CART
// ============================================================================
function renderBottles() {
  const grid = document.getElementById("bottleGrid");
  let list = [...BOTTLE_CATALOG];

  if (state.activeCategory !== "all") {
    list = list.filter((b) => b.category === state.activeCategory);
  }
  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    list = list.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.flavor.toLowerCase().includes(q) ||
        b.notes.toLowerCase().includes(q)
    );
  }

  if (state.sortBy === "price-asc") {
    list.sort((a, b) => a.variants[0].price - b.variants[0].price);
  } else if (state.sortBy === "price-desc") {
    list.sort((a, b) => b.variants[0].price - a.variants[0].price);
  } else if (state.sortBy === "abv-desc") {
    list.sort((a, b) => b.abv - a.abv);
  }

  if (list.length === 0) {
    grid.innerHTML = `<p class="muted" style="grid-column:1 / -1; text-align:center; padding:3rem 1rem;">No bottles match your search. Try "Negroni", "Whisky", or "Pinot".</p>`;
    return;
  }

  grid.innerHTML = list
    .map((item) => {
      const selectedIdx = state.selectedVariants[item.id] ?? 0;
      const activeVariant = item.variants[selectedIdx] || item.variants[0];

      return `
        <article class="bottle-card">
          <div class="bottle-media">
            <img
              src="${escapeHtml(item.image)}"
              alt="${escapeHtml(item.name)}"
              loading="lazy"
              onerror="this.onerror=null;this.src='https://placehold.co/900x675/15141c/f5f1eb?text=ROUGE+SPIRITS';"
            />
            <div class="bottle-badges">
              <span class="pill-crimson">${escapeHtml(item.badge)}</span>
              <span class="pill-abv">${item.abv}% ABV</span>
            </div>
          </div>
          <div class="bottle-body">
            <div class="bottle-meta-row">
              <span>${escapeHtml(item.category)}</span>
              <span>${escapeHtml(item.flavor)}</span>
            </div>
            <h3>${escapeHtml(item.name)}</h3>
            <p class="bottle-notes">${escapeHtml(item.notes)}</p>
            <p class="bottle-price">₱${activeVariant.price.toLocaleString()}</p>

            <div class="size-pills" role="group" aria-label="Choose bottle size for ${escapeHtml(item.name)}">
              ${item.variants
                .map(
                  (v, idx) => `
                  <button
                    type="button"
                    class="size-pill ${idx === selectedIdx ? "active" : ""}"
                    onclick="selectBottleVariant('${item.id}', ${idx})"
                  >${escapeHtml(v.label)}</button>
                `
                )
                .join("")}
            </div>

            <button type="button" class="btn btn-primary btn-full" onclick="addBottleToCart('${item.id}')">
              Add to Cellar Bag
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function selectBottleVariant(bottleId, variantIdx) {
  state.selectedVariants[bottleId] = variantIdx;
  renderBottles();
}

function addBottleToCart(bottleId) {
  const item = BOTTLE_CATALOG.find((b) => b.id === bottleId);
  if (!item) return;
  const variantIdx = state.selectedVariants[bottleId] ?? 0;
  const variant = item.variants[variantIdx] || item.variants[0];
  const cartKey = `${item.id}::${variant.label}`;

  const existing = state.cart.find((c) => c.key === cartKey);
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({
      key: cartKey,
      id: item.id,
      name: item.name,
      variantLabel: variant.label,
      price: variant.price,
      abv: item.abv,
      image: item.image,
      quantity: 1
    });
  }

  localStorage.setItem("rouge_lounge_cart", JSON.stringify(state.cart));
  renderCart();
  toggleCart(true);
  showToast(`Added ${item.name} (${variant.label}) to your cellar bag.`);
}

function updateCartQty(cartKey, delta) {
  const idx = state.cart.findIndex((c) => c.key === cartKey);
  if (idx === -1) return;
  const nextQty = state.cart[idx].quantity + delta;
  if (nextQty <= 0) state.cart.splice(idx, 1);
  else state.cart[idx].quantity = nextQty;

  localStorage.setItem("rouge_lounge_cart", JSON.stringify(state.cart));
  renderCart();
}

function removeCartItem(cartKey) {
  state.cart = state.cart.filter((c) => c.key !== cartKey);
  localStorage.setItem("rouge_lounge_cart", JSON.stringify(state.cart));
  renderCart();
}

function renderCart() {
  const container = document.getElementById("cartItems");
  const countEl = document.getElementById("cartCount");
  const subtotalEl = document.getElementById("cartSubtotal");
  const feeEl = document.getElementById("cartShippingFee");
  const goalText = document.getElementById("shippingGoalText");
  const goalPct = document.getElementById("shippingGoalPct");
  const fillEl = document.getElementById("shippingFill");

  const totalQty = state.cart.reduce((s, c) => s + c.quantity, 0);
  const subtotal = state.cart.reduce((s, c) => s + c.price * c.quantity, 0);
  const freeShipping = subtotal >= FREE_DELIVERY_THRESHOLD || subtotal === 0;

  countEl.textContent = totalQty;
  subtotalEl.textContent = `₱${subtotal.toLocaleString("en-PH", { minimumFractionDigits: 2 })}`;
  feeEl.textContent = subtotal === 0 ? "₱0.00" : freeShipping ? "FREE" : `₱${COURIER_FEE.toFixed(2)}`;

  const pct = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));
  fillEl.style.width = `${pct}%`;
  goalPct.textContent = `${pct}%`;

  if (subtotal >= FREE_DELIVERY_THRESHOLD) {
    goalText.innerHTML = `<strong style="color:var(--green);">Complimentary Chilled Courier Unlocked</strong>`;
  } else {
    const rem = FREE_DELIVERY_THRESHOLD - subtotal;
    goalText.textContent = `Add ₱${rem.toLocaleString()} more for complimentary chilled delivery`;
  }

  if (state.cart.length === 0) {
    container.innerHTML = `<p class="empty-state">Your cellar bag is empty. Pick a bottled cocktail or rare whisky to start your order.</p>`;
    return;
  }

  container.innerHTML = state.cart
    .map(
      (item) => `
      <div class="cart-row">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" />
        <div class="cart-row-info">
          <div class="cart-row-top">
            <strong>${escapeHtml(item.name)}</strong>
            <button type="button" class="remove-btn" onclick="removeCartItem('${escapeHtml(item.key)}')">Remove</button>
          </div>
          <span class="muted">${escapeHtml(item.variantLabel)} &bull; ${item.abv}% ABV &bull; ₱${item.price.toLocaleString()}</span>
          <div class="qty-controls">
            <button type="button" onclick="updateCartQty('${escapeHtml(item.key)}', -1)" aria-label="Decrease quantity">&minus;</button>
            <span>${item.quantity}</span>
            <button type="button" onclick="updateCartQty('${escapeHtml(item.key)}', 1)" aria-label="Increase quantity">+</button>
          </div>
        </div>
      </div>
    `
    )
    .join("");
}

function handleCheckout(event) {
  event.preventDefault();
  if (state.cart.length === 0) {
    showToast("Add at least one bottle to your cellar bag first.");
    return;
  }

  const name = document.getElementById("checkoutName").value.trim();
  const address = document.getElementById("checkoutAddress").value.trim();
  const ageChecked = document.getElementById("checkoutAgeConfirm").checked;

  if (!ageChecked) {
    showToast("Please confirm you are of legal drinking age (18+/21+).");
    return;
  }

  const subtotal = state.cart.reduce((s, c) => s + c.price * c.quantity, 0);
  const fee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : COURIER_FEE;
  const order = {
    code: "CLR-" + Math.random().toString(36).slice(2, 6).toUpperCase(),
    name,
    address,
    total: subtotal + fee,
    items: state.cart.map((c) => `${c.quantity}× ${c.name} (${c.variantLabel})`),
    createdAt: new Date().toLocaleString()
  };

  state.orders.unshift(order);
  localStorage.setItem("rouge_lounge_orders", JSON.stringify(state.orders));
  state.cart = [];
  localStorage.removeItem("rouge_lounge_cart");

  document.getElementById("checkoutForm").reset();
  renderCart();
  updatePassesCount();
  toggleCart(false);
  showToast(`Order ${order.code} confirmed (₱${order.total.toLocaleString()})! View it under My Passes.`);
}

// ============================================================================
// 8. IN-HOUSE LOUNGE MENU
// ============================================================================
function switchLoungeMenu(tab) {
  state.activeMenuTab = tab;
  document.querySelectorAll(".menu-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.menuTab === tab);
  });

  const headingMap = {
    night: "Late-Night Cocktails & Rare Pours",
    day: "Daytime Espresso & Bakery Counter",
    bites: "Listening Room Plates & Bites"
  };
  document.getElementById("menuHeading").textContent = headingMap[tab] || headingMap.night;

  const list = LOUNGE_MENUS[tab] || LOUNGE_MENUS.night;
  document.getElementById("loungeMenuGrid").innerHTML = list
    .map(
      (item) => `
      <div class="menu-item-card">
        <div>
          <h4>${escapeHtml(item.name)}</h4>
          <p>${escapeHtml(item.desc)}</p>
        </div>
        <span class="menu-item-price">${escapeHtml(item.price)}</span>
      </div>
    `
    )
    .join("");
}

// ============================================================================
// 9. BOOTH RESERVATIONS & MY PASSES MODAL
// ============================================================================
function openReservationModal(prefillNote = "") {
  const dateInput = document.getElementById("resDate");
  if (!dateInput.value) {
    const today = new Date();
    dateInput.value = today.toISOString().split("T")[0];
  }
  if (prefillNote) {
    document.getElementById("resNote").value = prefillNote;
  }
  document.getElementById("reservationModal").classList.remove("hidden");
}

function closeReservationModal() {
  document.getElementById("reservationModal").classList.add("hidden");
}

function handleReservationSubmit(event) {
  event.preventDefault();
  const reservation = {
    code: "RGE-" + Math.random().toString(36).slice(2, 6).toUpperCase(),
    name: document.getElementById("resName").value.trim(),
    email: document.getElementById("resEmail").value.trim(),
    date: document.getElementById("resDate").value,
    time: document.getElementById("resTime").value,
    guests: document.getElementById("resGuests").value,
    zone: document.getElementById("resZone").value,
    note: document.getElementById("resNote").value.trim()
  };

  state.reservations.unshift(reservation);
  localStorage.setItem("rouge_lounge_reservations", JSON.stringify(state.reservations));
  document.getElementById("reservationForm").reset();
  updatePassesCount();
  closeReservationModal();
  showToast(`Booth pass ${reservation.code} confirmed for ${reservation.guests} guests!`);
}

function updatePassesCount() {
  const count = state.reservations.length + state.orders.length;
  document.getElementById("passesCount").textContent = count;
}

function openPassesModal() {
  const resList = document.getElementById("savedReservationsList");
  const ordList = document.getElementById("savedOrdersList");

  resList.innerHTML = state.reservations.length
    ? state.reservations
        .map(
          (r) => `
        <div class="saved-card">
          <div class="saved-card-top">
            <strong>${escapeHtml(r.code)} &bull; ${escapeHtml(r.zone)}</strong>
            <span class="status-pill">Confirmed</span>
          </div>
          <div class="muted">${escapeHtml(r.date)} &bull; ${escapeHtml(r.time)} &bull; ${escapeHtml(r.guests)} Guests</div>
          <div class="muted">Guest: ${escapeHtml(r.name)} (${escapeHtml(r.email)})</div>
          ${r.note ? `<div style="margin-top:0.25rem;">Note: ${escapeHtml(r.note)}</div>` : ""}
        </div>
      `
        )
        .join("")
    : `<p class="muted" style="font-size:0.84rem;">No booth reservations yet.</p>`;

  ordList.innerHTML = state.orders.length
    ? state.orders
        .map(
          (o) => `
        <div class="saved-card">
          <div class="saved-card-top">
            <strong>${escapeHtml(o.code)} &bull; ₱${Number(o.total).toLocaleString()}</strong>
            <span class="status-pill">Preparing</span>
          </div>
          <div class="muted">${escapeHtml(o.createdAt)}</div>
          <div style="margin-top:0.25rem;">${escapeHtml(o.items.join(", "))}</div>
          <div class="muted" style="margin-top:0.2rem;">Deliver to: ${escapeHtml(o.name)} — ${escapeHtml(o.address)}</div>
        </div>
      `
        )
        .join("")
    : `<p class="muted" style="font-size:0.84rem;">No bottle orders placed yet.</p>`;

  document.getElementById("passesModal").classList.remove("hidden");
}

function closePassesModal() {
  document.getElementById("passesModal").classList.add("hidden");
}

// ============================================================================
// 10. DRAWER, TOASTS & INITIALIZATION
// ============================================================================
function toggleCart(open) {
  const drawer = document.getElementById("cartDrawer");
  drawer.classList.toggle("open", open);
  drawer.setAttribute("aria-hidden", String(!open));
}

function showToast(message) {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3800);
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
  applyAmbianceTheme(state.theme);
  renderTurntable();
  renderBottles();
  renderCart();
  updatePassesCount();

  // Category filter pills
  document.querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      state.activeCategory = pill.dataset.category;
      renderBottles();
    });
  });

  // Search & sort
  document.getElementById("shopSearch").addEventListener("input", (e) => {
    state.searchQuery = e.target.value.trim();
    renderBottles();
  });

  document.getElementById("shopSort").addEventListener("change", (e) => {
    state.sortBy = e.target.value;
    renderBottles();
  });

  // Escape key closes overlays
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      toggleCart(false);
      closeReservationModal();
      closePassesModal();
    }
  });
});
