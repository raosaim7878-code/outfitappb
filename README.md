# FitVibe — Free AI Wardrobe & Stylist PWA

A 100% free, open-source, installable **Progressive Web App (PWA)** replicating the full feature suite of Awtfit — **zero subscriptions, zero Heavy Credits, zero queues**, and fully rebrandable to your own name directly inside **Settings** or [`src/config/brand.js`](src/config/brand.js).

## Included Features
- **Home Hub**: Live weather (Open-Meteo, free & keyless), today's curated outfit, Fit Level & XP journey checklist, daily streak, and wardrobe gap analyzer.
- **Digital Closet**: Pre-seeded with 18 studio pieces (6 photorealistic studio flat-lays + 12 cohesive wardrobe illustrations), full search/filter/sort, favorites, cost-per-wear calculator, and piece editor.
- **Upload Digitizer & Cut-Out Tool**: Upload single or pile photos with scanning reveal, real client-side edge-flood-fill background removal (adjustable tolerance slider), dominant hex extraction, and auto-tagging.
- **The Fit Gun (Gamified Scanner)**: 6 distinct weapons (*Studio Pistol*, *Detail Sniper*, *Spread Shotgun*, *Pulse Rifle*, *Heavy Cannon*, *Orbit 0.5x*) with unique SVG reticles, Web Audio API SFX, recoil animation, 3 hunt challenges (*Quick Raid*, *Capsule Sprint*, *Closet Sweep*), live camera / photo upload / studio rack mode, and haul review carousel.
- **Style DNA (Colour Analysis)**: Live selfie camera or photo upload analyzed privately on-device for 12-season color profile, undertone, contrast, depth, power colours, neutrals, avoid list, combinations, and **downloadable high-res PNG Style DNA card**.
- **The Lab**:
  - **Builder**: Lock/pick pieces across Outerwear, Top, Bottom, Shoes, Watch, Belt (auto-matched to shoe tone), and Eyewear/Cap + AI prompt stylist.
  - **Swiper Deck**: Drag/swipe right to save/wear, left for next (*Style DNA* or *Shuffle* mode).
  - **Color Map**: Real color harmony matrix generated from the hex tones in your own closet.
- **Persona Virtual Try-On & Scenery**: Two-photo avatar setup with 3-second self-timer or sculpted silhouette presets, layered outfit preview, 6 scenery backdrops + custom place prompt, and PNG look snapshot export.
- **Weekly Planner**: Live 7-day weather forecast, one-tap **Auto-Plan My Week**, custom events, mark-worn wear count/streak tracking, and **Tomorrow's Fit** widget preview.
- **Find & Explore**: Visual dupe scanner across Budget / Mid-Range / Designer tiers with shop links, prompt-to-look generator, and Wishlist.
- **World / Friends**: Social style feed, follow toggles, shared closets & weekly calendars, and interactive style chat with sendable outfit cards.
- **Settings**: Instant live app renaming, Light Ivory / Studio Dark themes, city weather search (or GPS), SFX toggle, optional BYO Gemini/OpenAI key for cloud stylist notes, JSON backup export/import, and reset.

## Run Locally
```bash
npm install
npm run dev
```

## Build & Deploy Free
```bash
npm run build
```
Deploy `dist/` to **Vercel**, **Netlify**, or **Cloudflare Pages** for free, then open on iPhone/Android and tap **Add to Home Screen** to install as a native-feeling app.
