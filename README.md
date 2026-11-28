# Humanize

**Games · Illustrated stories · Relaxation**

Humanize is a platform for immersive browser games, cinematic comic storytelling and quiet interactive environments. The common Humanize homepage and every product section share one illustrated fantasy design system. The first game is **The Lost Light**.

**Studio:** BrookFern Labs  
**Contact:** brookfern7@gmail.com

## Visual design system

- Shared Humanize navigation and studio identity across all standard product pages
- Cinematic fantasy homepage with featured experiences, journey progress and world collections
- Deep navy and midnight-teal surfaces, cyan light accents, warm gold details, framed artwork and serif display typography
- Consistent design treatment across game library, game hub, world maps, levels, relaxation, collections, comic reader, About and settings
- Dedicated game comic dashboard with game navigation, issue list, comic page, chapter information and page thumbnails
- Studio identity and contact details: BrookFern Labs · brookfern7@gmail.com

## Platform

- **Home** — cinematic introduction and featured experiences.
- **Games** — game catalogue. Each game has its own hub, playable experience, story and trailer.
- **Relaxation** — ten standalone interactive environments with adaptive ambient sound.
- **Collections** — favourites, saved story chapters, game discoveries and relaxation moments.
- **About** — Humanize's creative vision, BrookFern Labs studio information and contact.

## The Lost Light

A tiny luminous particle wakes in a forgotten sanctuary. The Source has disappeared and the worlds have lost their connection.

The game is designed as one continuous adventure across four worlds:

| World | Levels | Visual identity |
|---|---:|---|
| Awakening | 01–10 | Deep blue, silver and ice white |
| Forgotten Forest | 11–20 | Emerald, teal and moss green |
| The Deep | 21–30 | Cyan, turquoise and ocean blue |
| Beyond | 31–40 | Indigo, violet and starlight |

Each level has its own title, story, objective, tutorial, platform/hazard/fragment configuration, target playtime and difficulty metadata. The five-to-nine-minute target is a design target; the extended level layouts and mechanics still require gameplay balancing and playtesting before they can be considered complete.

### Awakening multi-area gameplay milestone

All ten Awakening levels now use a four-area world layout. The areas are connected horizontally and rendered with a smooth follow camera:

1. The Forgotten Sanctuary
2. The Pilgrim Gallery
3. The Mirror Cloister
4. The First Gate

The player must gather at least two fragments in each of the first three areas and activate the corresponding area gate with ACTION before crossing into the next area. The final portal also requires the level's overall fragment target. The gameplay HUD reports the current area and the next area-gate objective. Keyboard ACTION uses E; mobile gameplay provides an on-screen ACTION control.

The current area platform layouts, hazards and fragments are data-driven and generated for the ten Awakening levels. This is an initial multi-area progression pass. Reachability, difficulty, camera feel, mobile controls and actual level duration still require human playtesting; the configured 7-minute target is not a measured playtime result.

## Comic book

The Lost Light story is presented as a sequential comic-book reader rather than a prose novel. The reader sits inside the game dashboard with the shared Humanize header, a game navigation rail, issue list, framed comic page, chapter details and page thumbnails. Each issue is split into numbered pages with artwork, narration boxes, speech and thought bubbles, cinematic transition panels, issue navigation, page controls and saved reading progress.

**Content status:** the opening prologue has the most developed scene and dialogue sequence. The remaining issues currently use narrative outlines and sample scene blocks, with world artwork reused as panel backdrops. Original sequential artwork for every panel, expanded dialogue and optional voice performances remain production work.

## Relaxation

Ten standalone environments are available in the Relaxation catalogue:

1. Particle Pop
2. Magnetic Field
3. Liquid Touch
4. Particle Flow
5. Infinite Ripple
6. Gravity Playground
7. Universe
8. Bloom
9. Aurora Drift
10. Resonance Garden

Each environment has an illustrated scene, a distinct particle interaction and an adaptive ambient sound profile. Relaxation has no campaign progression, scores or timers.

## Sound

Humanize uses ambient instrumental soundscapes and environmental effects, not songs or lyric-based music. Ambient sound and interaction effects can be controlled separately. Browsers require a user interaction before audio playback can begin.

## Visual assets

The feature branch includes original SVG scene foundations for the global homepage, four worlds, ten Relax environments, the game hub and opening comic scenes. These are first-pass stylized environment illustrations, not final high-detail cinematic 3D or finished sequential comic artwork. Production-grade environment paintings, character animation, sequential comic panels and the actual trailer are still required.

## Technology

- React 19, TypeScript and Vite
- Three.js for the cinematic 3D gameplay world
- GSAP for camera easing, scene feedback and page transitions
- PixiJS 8 for interactive relaxation environments
- Renderer-independent TypeScript game rules
- Pointer Events, touch controls and keyboard input
- LocalStorage for progress, favourites, reading bookmarks and preferences
- Browser Fullscreen API and screen-orientation lock where supported
- Web Audio API for generated adaptive ambient soundscapes and effects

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

## Implementation status

This branch is the first platform-foundation milestone. It separates the global Humanize site from game-specific hubs and establishes the 40-level catalogue, ten Relax catalogue entries, comic reader structure, ambient audio profiles, immersive page flows and scene-asset paths.

The implementation is not yet a finished game release. The Lost Light gameplay renderer now uses a Three.js orthographic 3D scene with layered architecture, lit materials, crystals, gates, portals and atmospheric particles. GSAP animates camera follow, level entry and interaction feedback; reduced-motion settings bypass non-essential motion. Remaining production milestones include:

- Run and fix TypeScript/build/CI verification.
- Validate the 40 level layouts, puzzles, mechanics, progression and actual first-play durations through playtesting.
- Expand the current single-scene platformer into longer multi-section levels with world-specific camera movement and environmental interaction.
- Complete the long-form novel manuscript and original comic storyboard/artwork.
- Replace first-pass SVG scene foundations with approved cinematic environment artwork and animated particle character assets.
- Produce the actual game trailer from gameplay footage.
- Validate fullscreen, landscape, touch, audio, performance and accessibility across desktop and mobile browsers.

The feature branch is intended for review before any changes are merged into `main` or promoted to production.
