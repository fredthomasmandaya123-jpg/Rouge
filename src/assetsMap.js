// ============================================================================
// ROUGE MANILA — CENTRALIZED LOCAL ASSET MAP & LIGHTING CONFIG
// Swap any visual across the site in one line without touching HTML or logic.
// ============================================================================

/**
 * Optional transparent SVG/PNG logo override for the Act IV Threshold Hero.
 * Leave as `null` to render the custom sculptural inline SVG wordmark.
 * Example: "./Image_Websites_Assets/rouge-logo.svg"
 */
window.LOGO_IMG_SRC = null;

window.ROUGE_ASSETS = {
  // "The Creation of ROUGE" Modern Dark Renaissance Hand Layers
  HAND_LEFT_COCKTAIL: "./assets/hand-left-woman-cocktail.png",
  HAND_RIGHT_BEER: "./assets/hand-right-man-suit-beer.png",

  // Blurred Ambient Backdrops (never stretched sharp across 100vw)
  HERO_BG: "./Image_Websites_Assets/rouge-bar-interior.jpg",
  AMBIENT_WASH_1: "./Image_Websites_Assets/gin-bottle-thumb.jpg", // 40.6 KB — strictly blurred wash or 64x80 thumb
  AMBIENT_WASH_2: "./Image_Websites_Assets/cheetah-martini-thumb.jpg", // 59.8 KB — strictly blurred wash or 64x80 thumb

  // Act III Rapid Nightlife Flash-Cut Sequence (120ms/frame — preloaded during Act I)
  CUTSCENE_1: "./Image_Websites_Assets/pink-champagne.jpg",      // 145.2 KB — Glamour / Glassware
  CUTSCENE_2: "./Image_Websites_Assets/club-crowd-energy.jpg",   // 127.3 KB — Raw Free-Form Nightlife (B&W + zoom)
  CUTSCENE_3: "./Image_Websites_Assets/quadro-whisky.jpg",       // 155.1 KB — Rare Spirits Silhouette
  CUTSCENE_4: "./Image_Websites_Assets/cosmopolitan.jpg",        // 106.5 KB — Signature Cocktail Punch

  // Primary Spirits & Bottled Cocktails (DRINK_1..DRINK_8)
  DRINK_1: "./Image_Websites_Assets/quadro-whisky.jpg",          // 155.1 KB — Featured Hero Whisky
  DRINK_2: "./Image_Websites_Assets/cosmopolitan.jpg",           // 106.5 KB — Featured Signature Cocktail
  DRINK_3: "./Image_Websites_Assets/pink-champagne.jpg",         // 145.2 KB — Featured Rose Gold Champagne (paper matte)
  DRINK_4: "./Image_Websites_Assets/vinyl-tray-cocktails.jpg",   // 94.7 KB  — Vinyl Record Cocktail Tray
  DRINK_5: "./Image_Websites_Assets/whiskey-bottle-art.jpg",     // 75.7 KB  — Rare Barrel Lithograph (paper matte)
  DRINK_6: "./Image_Websites_Assets/grapefruit-coupe-art.jpg",   // 68.8 KB  — Citrus Coupe Lithograph (paper matte)
  DRINK_7: "./Image_Websites_Assets/chilled-ice-bucket.jpg",     // 77.2 KB  — Chilled Ice Bucket Lithograph (paper matte)
  DRINK_8: "./Image_Websites_Assets/spirits-tasting-sheet.jpg",  // 94.7 KB  — Cellar Index Lithograph (paper matte)

  // Nightlife, Sound & Room Photography (CLUB_1..CLUB_5)
  CLUB_1: "./Image_Websites_Assets/club-crowd-energy.jpg",       // 127.3 KB — Raw Nightlife Energy
  CLUB_2: "./Image_Websites_Assets/rouge-bar-interior.jpg",      // 104.6 KB — Dimly-Lit Obsidian Bar
  CLUB_3: "./Image_Websites_Assets/vinyl-gold-disc.jpg",         // 105.6 KB — Amber-Crimson Vinyl Disc
  CLUB_4: "./Image_Websites_Assets/holographic-cd-case.jpg",     // 138.0 KB — Acrylic Collector Disc Case
  CLUB_5: "./Image_Websites_Assets/crimson-table-toast.jpg",     // 87.4 KB  — Crimson Velvet Overhead Table

  // Dedicated Warm Alabaster (#F4F0E8) Editorial Tasting Menu Artwork (mix-blend-mode: multiply)
  WINE_WATERCOLOR: "./Image_Websites_Assets/wine-watercolor.jpg", // 98.6 KB

  // Compact Bar Tab Cart Thumbnails (64x80px guardrail for lightweight JPEGs)
  THUMB_GIN: "./Image_Websites_Assets/gin-bottle-thumb.jpg",          // 40.6 KB
  THUMB_MARTINI: "./Image_Websites_Assets/cheetah-martini-thumb.jpg"  // 59.8 KB
};

/**
 * Per-asset visual treatment metadata:
 * - paperArt: true for white-background watercolors/gouaches -> rendered inside
 *             Warm Alabaster (#F4F0E8) editorial matte with mix-blend-mode: multiply
 * - glowHex:  dynamic radial ambient lighting color for Pour Ritual & Quick-View
 * - glowRgba: radial gradient stop color
 */
window.ROUGE_ASSET_META = {
  [window.ROUGE_ASSETS.DRINK_1]: {
    paperArt: false,
    glowHex: "#D49B4B",
    glowRgba: "rgba(212, 155, 75, 0.38)",
    label: "Aged Amber"
  },
  [window.ROUGE_ASSETS.DRINK_2]: {
    paperArt: false,
    glowHex: "#D94E28",
    glowRgba: "rgba(217, 78, 40, 0.38)",
    label: "Vermilion Cranberry"
  },
  [window.ROUGE_ASSETS.DRINK_3]: {
    paperArt: true,
    glowHex: "#E6A4B4",
    glowRgba: "rgba(230, 164, 180, 0.36)",
    label: "Champagne Rose Gold"
  },
  [window.ROUGE_ASSETS.DRINK_4]: {
    paperArt: false,
    glowHex: "#D49B4B",
    glowRgba: "rgba(212, 155, 75, 0.32)",
    label: "Warm Tungsten"
  },
  [window.ROUGE_ASSETS.DRINK_5]: {
    paperArt: true,
    glowHex: "#D49B4B",
    glowRgba: "rgba(212, 155, 75, 0.32)",
    label: "Charred Oak"
  },
  [window.ROUGE_ASSETS.DRINK_6]: {
    paperArt: true,
    glowHex: "#E6A4B4",
    glowRgba: "rgba(230, 164, 180, 0.34)",
    label: "Rose Grapefruit"
  },
  [window.ROUGE_ASSETS.DRINK_7]: {
    paperArt: true,
    glowHex: "#C7FF4E",
    glowRgba: "rgba(199, 255, 78, 0.22)",
    label: "Electric Absinthe"
  },
  [window.ROUGE_ASSETS.DRINK_8]: {
    paperArt: true,
    glowHex: "#D49B4B",
    glowRgba: "rgba(212, 155, 75, 0.30)",
    label: "Cellar Gold"
  },
  [window.ROUGE_ASSETS.CLUB_1]: {
    paperArt: false,
    glowHex: "#D94E28",
    glowRgba: "rgba(217, 78, 40, 0.30)",
    label: "Nightlife Flash"
  },
  [window.ROUGE_ASSETS.CLUB_2]: {
    paperArt: false,
    glowHex: "#D49B4B",
    glowRgba: "rgba(212, 155, 75, 0.32)",
    label: "Bar Backlight"
  },
  [window.ROUGE_ASSETS.CLUB_3]: {
    paperArt: false,
    glowHex: "#D94E28",
    glowRgba: "rgba(217, 78, 40, 0.34)",
    label: "Vinyl Amber"
  },
  [window.ROUGE_ASSETS.CLUB_4]: {
    paperArt: false,
    glowHex: "#C7FF4E",
    glowRgba: "rgba(199, 255, 78, 0.22)",
    label: "Acrylic Prism"
  },
  [window.ROUGE_ASSETS.CLUB_5]: {
    paperArt: false,
    glowHex: "#D94E28",
    glowRgba: "rgba(217, 78, 40, 0.36)",
    label: "Crimson Velvet"
  },
  [window.ROUGE_ASSETS.WINE_WATERCOLOR]: {
    paperArt: true,
    glowHex: "#D49B4B",
    glowRgba: "rgba(212, 155, 75, 0.32)",
    label: "Alabaster Cellar"
  },
  [window.ROUGE_ASSETS.THUMB_GIN]: {
    paperArt: true,
    glowHex: "#C7FF4E",
    glowRgba: "rgba(199, 255, 78, 0.24)",
    label: "Botanical Gin"
  },
  [window.ROUGE_ASSETS.THUMB_MARTINI]: {
    paperArt: true,
    glowHex: "#D49B4B",
    glowRgba: "rgba(212, 155, 75, 0.28)",
    label: "Velvet Martini"
  }
};

window.getAssetMeta = function getAssetMeta(src) {
  return (
    window.ROUGE_ASSET_META[src] || {
      paperArt: false,
      glowHex: "#D49B4B",
      glowRgba: "rgba(212, 155, 75, 0.32)",
      label: "Aged Amber"
    }
  );
};
