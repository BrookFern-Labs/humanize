export interface RelaxEnvironment {
  id: string
  name: string
  invitation: string
  interaction: string
  scene: string
  ambience: string
  accent: string
  category: string
}

export const RELAX_ENVIRONMENTS: RelaxEnvironment[] = [
  { id:'particle-pop', name:'Particle Pop', invitation:'A night garden filled with tiny lights. Touch the quiet and watch it answer.', interaction:'Tap or hold to scatter and gather the lights.', scene:'/art/relax/particle-pop.svg', ambience:'Crystalline impacts, soft air and a gentle fading shimmer.', accent:'#a9dff6', category:'Light' },
  { id:'magnetic-field', name:'Magnetic Field', invitation:'Inside an ancient chamber, invisible forces hold the world together.', interaction:'Move to attract and repel the floating fragments.', scene:'/art/relax/magnetic-field.svg', ambience:'Low magnetic hum, distant stone resonance and soft pulses.', accent:'#86d7cf', category:'Forces' },
  { id:'liquid-touch', name:'Liquid Touch', invitation:'A hidden pool remembers every movement made upon its surface.', interaction:'Drag through the water and watch the surface stretch and settle.', scene:'/art/relax/liquid-touch.svg', ambience:'Water resonance, small ripples and soft cavern air.', accent:'#83e6e8', category:'Water' },
  { id:'particle-flow', name:'Particle Flow', invitation:'Follow a river of light through a quiet valley.', interaction:'Draw through the scene to guide the flowing particles.', scene:'/art/relax/particle-flow.svg', ambience:'Wind through grass, flowing textures and delicate distant tones.', accent:'#9ed8ef', category:'Flow' },
  { id:'infinite-ripple', name:'Infinite Ripple', invitation:'A moonlit lake. One touch. Rings that travel farther than the eye.', interaction:'Tap to send waves across the water.', scene:'/art/relax/infinite-ripple.svg', ambience:'Soft water rings, reflections and fading resonance.', accent:'#8bdce5', category:'Water' },
  { id:'gravity-playground', name:'Gravity Playground', invitation:'An old observatory where stones, dust and light can drift and fall.', interaction:'Drag objects, release them and explore gravity.', scene:'/art/relax/gravity-playground.svg', ambience:'Gentle falling, settling stones and warm chamber resonance.', accent:'#d6c6ef', category:'Physics' },
  { id:'universe', name:'Universe', invitation:'A quiet observatory opens onto a sky full of unfinished constellations.', interaction:'Shape a small galaxy with your touch.', scene:'/art/relax/universe.svg', ambience:'Deep spacious ambience, distant celestial tones and soft shimmer.', accent:'#b9b1f4', category:'Cosmos' },
  { id:'bloom', name:'Bloom', invitation:'A sheltered garden waits for a little warmth to wake its flowers.', interaction:'Touch the ground and grow luminous flowers and leaves.', scene:'/art/relax/bloom.svg', ambience:'Warm natural air, leaves and delicate organic chimes.', accent:'#a9e6b5', category:'Nature' },
  { id:'aurora-drift', name:'Aurora Drift', invitation:'Stand beside a frozen lake while the northern sky slowly changes.', interaction:'Move through the air to bend the curtains of light.', scene:'/art/relax/aurora-drift.svg', ambience:'Wide airy tones, cold wind and slowly evolving harmonic layers.', accent:'#91e9dd', category:'Sky' },
  { id:'resonance-garden', name:'Resonance Garden', invitation:'A garden of old stones, water and plants responds to gentle touch.', interaction:'Touch the objects in any order to build a visual and tonal pattern.', scene:'/art/relax/resonance-garden.svg', ambience:'Responsive soft tones, water, leaves and resonant stone.', accent:'#b8dfbd', category:'Sound' },
]

export const PLATFORM_NAV = [
  { id:'home', label:'Home' },
  { id:'games', label:'Games' },
  { id:'relax', label:'Relaxation' },
  { id:'collections', label:'Collections' },
  { id:'about', label:'About' },
] as const

export const GAME_RECORD = {
  id:'the-lost-light',
  title:'The Lost Light',
  tagline:'One particle. Four worlds. One journey.',
  synopsis:'A tiny luminous particle wakes beneath the stones of a forgotten sanctuary. The Source has vanished, the worlds have lost their connection, and memories are scattered across the dark. Follow the light through ancient ruins, a living forest, a submerged city and the broken cosmos.',
  keyArt:'/art/the-lost-light-keyart.svg',
  worlds:4,
  levels:40,
  novel:'/story',
  trailer:'/art/trailer-poster.svg',
}
