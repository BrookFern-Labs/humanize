# Humanize

A small browser space to breathe, play, and explore.

## Product direction

Humanize is a responsive, web-first game with two complementary experiences:

- **Relax** — gentle particle environments and simple breathing moments.
- **Adventure** — short, story-led chapters with tactile interactions and collectible light.

Progress is stored locally in the browser. No account or backend is required for the initial release.

## Stack

- React + TypeScript + Vite
- PixiJS 8 for interactive particle rendering
- Pointer Events for mouse and touch interaction
- LocalStorage for local progress

## Run locally

```bash
npm install
npm run dev
```

## Quality checks

```bash
npm run typecheck
npm run build
npm run lint
```

## Deployment

Import `BrookFern-Labs/humanize` into Vercel with the Vite preset. Build command: `npm run build`; output directory: `dist`.
