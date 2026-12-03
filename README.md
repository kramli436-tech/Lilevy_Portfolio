# Lilevy Portfolio (Muhamad Ramli Kusuma Wardhana)

Next.js App Router portfolio in the Astral Singularity theme with:
- Live wallpaper background (`1280x720@30fps` desktop + lightweight `960x540@24fps` Android/mobile stream)
- Background music player with Web Audio API FFT analyser and circular wave beat spectrum anchored to the black hole
- Translucent refractive text surfaces with high-contrast silver typography
- Flagship showcase for `Lilevy_Comics` alongside pinned and starred repositories from `kramli436-tech`
- Real-time multi-source sync for GitHub, Blogger, YouTube, Wattpad, and optional Instagram/TikTok/Facebook feeds
- Bilingual Indonesian / English (`ID / EN`) interface

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Optional Real-Time Environment Variables

Copy `.env.example` to `.env.local` (never commit `.env.local`) to raise GitHub API limits or connect Instagram, TikTok, and Facebook RSS/JSON or Graph API feeds:

```bash
cp .env.example .env.local
```

## Production Build

```bash
npm run typecheck
npm run build
npm run start
```
