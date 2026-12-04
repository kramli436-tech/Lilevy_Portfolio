# Lilevy Portfolio (Muhamad Ramli Kusuma Wardhana)

Next.js App Router portfolio in the Astral Singularity theme with:
- Seamless-loop adaptive live wallpaper background (`2560x1440@30fps` 2K QHD desktop, `1920x1080@30fps` Full HD tablet/flagship, `1280x720@30fps` mobile/Android stream)
- Spatial-remastered 48 kHz background music (`192 kbps`, zero-clipping `-14 LUFS`) with low-CPU Web Audio binaural early-reflection crossfeed, Mid-Side stereo widening, playback latency buffering, dynamics limiting, and circular wave beat spectrum anchored to the black hole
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
