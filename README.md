# ROUGE — Underground Sonic Club & Craft Spirits Vault (Manila)

Flagship web experience for **ROUGE**, an after-hours vinyl listening bar, underground nightclub, and craft cocktail & rare spirits vault at **42 Crimson Alley, Legazpi Village, Makati, Manila**.

## Local Asset Integration & Architecture

- **Normalized Asset Hygiene (`Image_Websites_Assets/`)**: All 16 local images are slugged into clean kebab-case filenames (`quadro-whisky.jpg`, `pink-champagne.jpg`, `cosmopolitan.jpg`, `club-crowd-energy.jpg`, `wine-watercolor.jpg`, `rouge-bar-interior.jpg`, `vinyl-gold-disc.jpg`, `holographic-cd-case.jpg`, etc.) and mapped in a single centralized registry at [`src/assetsMap.js`](src/assetsMap.js) with descriptive keys (`HERO_BG`, `CUTSCENE_1..4`, `DRINK_1..8`, `CLUB_1..5`, `WINE_WATERCOLOR`, `THUMB_GIN`, `THUMB_MARTINI`) and a modular `LOGO_IMG_SRC` override hook.
- **Low-Res Protection & 35mm Film Masking**: No image is stretched sharp across `100vw`. Cards use crisp `4:5` portrait and `16:10` editorial frames (`object-fit: cover`), subtle `3.5%–4%` SVG fractal-noise film grain, and `inset 0 0 60px rgba(12,11,11,0.75)` inner dark vignettes. Lightweight JPEGs (`gin-bottle-thumb.jpg`, `cheetah-martini-thumb.jpg`) are restricted to compact `64×80px` Bar Tab thumbnails and heavily blurred (`filter: blur(48px) saturate(1.4)`) ambient washes.
- **Color-Matched Ambient Lighting**: Pour Ritual and the Product Quick-View modal dynamically shift their radial backlight per drink (`quadro-whisky.jpg` → `#D49B4B` Warm Aged Amber, `cosmopolitan.jpg` → `#D94E28` Vermilion Cranberry, `pink-champagne.jpg` → `#E6A4B4` Champagne Rose Gold).
- **Warm Alabaster (`#F4F0E8`) Editorial Tasting Menu Card**: Renders `wine-watercolor.jpg` with `mix-blend-mode: multiply` on `#F4F0E8` archival paper for a Sol Reader-style mid-page contrast break with zero visible white edges.
- **4-Act Opening Cutscene → Logo-First Threshold**: Eagerly preloads all 4 Act III flash-cut frames (`120ms/frame`) during Act I, transitions through Act II manifesto typography and Act III strobe cuts (`pink-champagne.jpg`, `club-crowd-energy.jpg` high-contrast B&W zoom, `quadro-whisky.jpg`, `cosmopolitan.jpg`), and dissolves smoothly into the Act IV `ROUGE` SVG emblem + description Threshold (skippable via `SKIP INTRO` / `Escape` and replayable from the menu).

## Tech Stack

- Vanilla HTML5, CSS3, ES6+ JavaScript, and 100% local image assets (`zero external image dependencies`).

## Local Preview

```powershell
# Served locally at http://localhost:8766/
```
