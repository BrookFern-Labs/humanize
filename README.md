# Humanize — The Lost Light

A particle-led adventure about a small luminous particle travelling through a fragmented universe to restore its light.

## Game structure

Humanize has four main destinations:

- **Home** — story entry point, journey status and settings.
- **Relax** — eight interactive, unlimited-play particle experiences.
- **Adventure** — four story worlds with five levels each.
- **Collection** — earned light fragments, memories and cosmetic particle styles.

### Adventure worlds

| World | Levels | Theme |
|---|---:|---|
| Awakening | 1–5 | Discovery, movement, trails, bridges and the first gate |
| Forgotten Forest | 6–10 | Hidden memories, echoes, floating islands and the forest heart |
| The Deep | 11–15 | Swimming, currents, light redirection and the Deep Core |
| Beyond | 16–20 | Low gravity, orbital movement, fragments and the final signal |

Each level follows an introduction, mechanic tutorial, challenge, exploration, exit and reward flow. Levels award up to three light fragments: completion, optional discovery and a challenge/hidden objective. Progress is saved locally; perfect scores are never required to unlock the next level.

### Player abilities

- Basic movement and jumping
- Attraction — pull nearby particles and fragments
- Energy Pulse — reveal hidden objects and activate mechanisms
- Gravity Control — invert the local gravity direction
- Light Shield — protect the particle from hazards

### Relax experiences

Particle Pop, Magnetic Field, Liquid Touch, Particle Flow, Infinite Ripple, Gravity Playground, Universe and Bloom. Relax is unlimited, has no failure states and includes adjustable particle density, optional breathing and image export.

## Controls

**Desktop:** A / D or arrow keys to move, Space to jump, E to activate, Q to charge attraction, P to send an Energy Pulse, G to toggle gravity and Shift to shield.

**Touch:** Use the on-screen movement and ability controls, or drag across the world to steer and tap to jump. Hold on the play field to charge attraction when available.

## Technology

- React + TypeScript + Vite
- PixiJS 8 for particle and game rendering
- Renderer-independent TypeScript game rules for movement, collisions, objectives, switches, abilities and rewards
- Pointer Events and keyboard controls
- LocalStorage for progress and collection
- Vercel for web deployment

## Run locally

```bash
npm install
npm run dev
```

## Verify

```bash
npm run typecheck
npm run build
npm run lint
```

## Deployment

The GitHub repository is linked to Vercel. Pushes to `main` trigger deployments automatically. The app is a web-first implementation of the GDD so it can be played in desktop and mobile browsers; no account or game backend is required.
