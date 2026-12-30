# FitVibe — Free AI Wardrobe & Stylist (Web PWA + Native Android APK)

A 100% free, open-source replica of **Awtfit: AI Wardrobe & Stylist** — **zero subscriptions, zero Heavy Credits, zero queues** — built as both an installable **Progressive Web App (PWA)** and a **native Android APK** powered by **Capacitor**.

Rebrand it to your own name anytime inside **Settings → Your App Name** (or edit [`src/config/brand.js`](src/config/brand.js) and [`capacitor.config.json`](capacitor.config.json)).

## Android-Native Features
- Native **Android hardware Back button** handling (closes open modals first, then returns to Home)
- **Dynamic Status Bar** synced to Light Ivory (`#FAF8F4`) and Studio Dark (`#111110`) themes
- **Haptic Feedback** on taps, saves, and every **Fit Gun** weapon shot
- **Material-style Bottom Navigation Bar** with centered Fit Gun FAB & slide-up **More** sheet
- Adaptive launcher icons (`#1D1C1A` espresso + terracotta hanger mark) across all Android densities
- Optional permissions for **Camera**, **Gallery Upload**, **Location** (Open-Meteo weather), **Vibrate**, and **Internet**

## Core App Features
- **Home Hub**: Live Open-Meteo weather, today's curated outfit, Fit Level & XP checklist, daily streak, and closet gap analyzer.
- **Digital Closet**: 18 starter pieces (6 studio flat-lays + 12 cohesive wardrobe illustrations), search/filter/sort, favorites, cost-per-wear, and piece editor.
- **Upload Digitizer & Cut-Out Tool**: Upload single or pile photos with scan reveal, real client-side flood-fill background removal, dominant hex extraction, and auto-tagging.
- **The Fit Gun**: 6 distinct weapons (*Studio Pistol*, *Detail Sniper*, *Spread Shotgun*, *Pulse Rifle*, *Heavy Cannon*, *Orbit 0.5x*) with unique reticles, Web Audio SFX, recoil, 3 hunt challenges, live camera / photo upload / studio rack mode, and haul carousel.
- **Style DNA (Colour Analysis)**: Live selfie/photo 12-season analysis, power colours, neutrals, avoid list, combinations, and downloadable high-res PNG card.
- **The Lab**: Builder (watch, shoe-matched belt, eyewear/cap, locks, AI prompt stylist), draggable Outfit Swiper, and wardrobe Color Map.
- **Persona Virtual Try-On & Scenery**: Two-photo avatar builder with self-timer, 6 scenery backdrops + custom place prompt, and PNG snapshot export.
- **Weekly Planner**: Live 7-day forecast, Auto-Plan My Week, custom events, wear tracking, streak, and Tomorrow's Fit widget preview.
- **Find & Explore**: Visual dupe scanner across Budget / Mid-Range / Designer tiers with shop links, prompt-to-look generator, and Wishlist.
- **World / Friends**: Social style feed, follow toggles, shared closets & calendars, and interactive style chat with sendable outfit cards.

## Download / Build the Android APK
1. **Direct download**: Check the **Releases** tab (or **Actions → Build Android APK**) of this GitHub repository for `FitVibe-debug.apk`.
2. **Build locally**:
```bash
npm install
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug
```
Output APK: `android/app/build/outputs/apk/debug/app-debug.apk`

## Run Web / PWA Locally
```bash
npm install
npm run dev
```
