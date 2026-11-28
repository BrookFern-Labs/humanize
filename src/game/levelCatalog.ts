export type Mechanic =
  | 'movement' | 'trail' | 'hidden' | 'bridge' | 'gate'
  | 'secrets' | 'echo' | 'islands' | 'attraction' | 'forest-heart'
  | 'swim' | 'current' | 'beam' | 'depths' | 'deep-core'
  | 'low-gravity' | 'orbit' | 'fragments' | 'signal' | 'finale'

export type FragmentKind = 'light' | 'hidden' | 'challenge'
export interface Point { x: number; y: number }
export interface PlatformDef { x: number; y: number; w: number; h: number; moving?: 'x' | 'y'; range?: number; speed?: number }
export interface FragmentDef extends Point { kind: FragmentKind }
export interface SwitchDef extends Point { label: string }
export interface HazardDef { x: number; y: number; w: number; h: number }
export interface LevelAreaDef { id: string; title: string; subtitle: string; startX: number; endX: number; landmark: 'sanctuary' | 'gallery' | 'cloister' | 'gate' }
export interface AreaGateDef extends Point { label: string; requiredFragments: number; fragmentIndices: number[] }
export interface WorldDef { id: string; name: string; subtitle: string; description: string; palette: { sky: number; deep: number; glow: number; platform: number; accent: number }; levels: string[] }
export interface LevelDef {
  id: string
  worldId: string
  number: number
  title: string
  mechanic: Mechanic
  objective: string
  tutorial: string
  story: string
  after: string
  spawn: Point
  exit: Point
  platforms: PlatformDef[]
  fragments: FragmentDef[]
  switches: SwitchDef[]
  hazards: HazardDef[]
  requiredLights: number
  ability?: 'attraction' | 'pulse' | 'gravity' | 'shield' | 'multi'
  gravity: number
  current: number
  water: boolean
  targetMinutes?: number
  difficulty?: 1 | 2 | 3 | 4 | 5
  worldWidth?: number
  areas?: LevelAreaDef[]
  areaGates?: AreaGateDef[]
}

export const WORLDS: WorldDef[] = [
  { id:'awakening',name:'Awakening',subtitle:'Where the first light stirs',description:'A forgotten sanctuary of ancient stone, overgrown stairs and broken bridges. The little light learns to move and discovers the first connection.',palette:{sky:0x071a2b,deep:0x071522,glow:0x8edfff,platform:0x425e72,accent:0xe5f7ff},levels:['first-light','follow-me','lost-pieces','the-bridge','first-gate','shattered-gallery','wind-veil','mirror-pool','silent-engine','light-beyond'] },
  { id:'forest',name:'Forgotten Forest',subtitle:'The memories beneath the leaves',description:'An ancient living forest has fallen asleep. Follow its echoes, wake the roots and recover the memory protected by the last seed.',palette:{sky:0x091a16,deep:0x07140f,glow:0xb7ebc5,platform:0x35614b,accent:0x45a77a},levels:['whispering-trees','the-echo','floating-islands','forest-guardian','forest-heart','rootbound-path','firefly-crossing','hollow-grove','sleeping-colossus','last-seed'] },
  { id:'deep',name:'The Deep',subtitle:'A memory beneath the surface',description:'Descend into a submerged civilization where currents carry old messages and light is hidden inside crystal and pressure.',palette:{sky:0x041723,deep:0x03121c,glow:0x9ff7f2,platform:0x176176,accent:0x21a6b6},levels:['into-the-blue','the-current','light-below','silent-depths','deep-core','sunken-archive','tidal-locks','mirror-reef','pressure-garden','heart-of-the-ocean'] },
  { id:'beyond',name:'Beyond',subtitle:'The shape of everything',description:'At the edge of the known universe, gravity bends and the last memories of the Source wait among celestial ruins.',palette:{sky:0x0d1028,deep:0x080b1b,glow:0xd9ceff,platform:0x4e477c,accent:0x7967bd},levels:['into-space','orbit','fragments','last-signal','new-beginning','quiet-nebula','lost-constellation','gravity-well','sources-memory','last-connection'] },
]

const basePlatforms: PlatformDef[] = [
  { x: 0, y: 565, w: 960, h: 35 },
  { x: 170, y: 470, w: 150, h: 16 },
  { x: 390, y: 385, w: 145, h: 16 },
  { x: 625, y: 470, w: 125, h: 16 },
]
const p = (x:number,y:number,w:number,h=16,moving?:'x'|'y',range=0):PlatformDef => ({x,y,w,h,...(moving?{moving,range,speed:1.1}:{})})
const f = (x:number,y:number,kind:FragmentKind='light'):FragmentDef => ({x,y,kind})
const s = (x:number,y:number,label:string):SwitchDef => ({x,y,label})
const h = (x:number,y:number,w:number,hg=24):HazardDef => ({x,y,w,h:hg})
const spawn = {x:70,y:520}
const exit = {x:910,y:500}

const coreLevels: LevelDef[] = [
  { id:'first-light',worldId:'awakening',number:1,title:'First Light',mechanic:'movement',objective:'Reach the sleeping gate and gather the three scattered light fragments.',tutorial:'Move with A / D or ← / →. Tap SPACE or JUMP to leap. Touch the three light fragments, then reach the portal.',story:'A single luminous particle wakes in a world without colour. Something far away is calling.',after:'The first gate opens. A voice travels through the dark: “You are not the only light left.”',spawn,exit,platforms:basePlatforms,fragments:[f(245,425),f(460,340),f(690,425,'challenge')],switches:[],hazards:[h(335,541,60)],requiredLights:2,gravity:1,current:0,water:false },
  { id:'follow-me',worldId:'awakening',number:2,title:'Follow Me',mechanic:'trail',ability:'attraction',objective:'Follow the drifting guide lights and leave a trail that reconnects the broken path.',tutorial:'Keep moving to leave a luminous trail. Pass through the three guide rings in order, then find the exit.',story:'A tiny light flickers ahead. It moves only when you move, as if it remembers your shape.',after:'The trail joins two distant pieces of the world. The little guide light slips into your glow.',spawn,exit,platforms:[p(0,565,960,35),p(130,480,135),p(335,405,125),p(555,330,125),p(755,435,130)],fragments:[f(205,435),f(610,285),f(825,390,'challenge')],switches:[s(300,500,'Trail ring 1'),s(500,365,'Trail ring 2'),s(725,390,'Trail ring 3')],hazards:[h(400,541,85)],requiredLights:2,gravity:1,current:0,water:false },
  { id:'lost-pieces',worldId:'awakening',number:3,title:'Lost Pieces',mechanic:'hidden',objective:'Search the quiet corners and reveal the fragments hidden beneath the dust.',tutorial:'Hold CHARGE near the shimmering dust. Your attraction field pulls the hidden light fragments out of hiding and draws them toward you.',story:'The world is not empty. Its memories are buried, waiting for a pulse of warmth.',after:'A memory returns: a bright source at the centre of the universe, and a sudden silence.',spawn,exit,platforms:[p(0,565,960,35),p(90,470,145),p(300,390,135),p(520,470,135),p(730,375,145)],fragments:[f(175,425),f(565,425,'hidden'),f(805,330,'challenge')],switches:[],hazards:[h(250,541,50),h(650,541,55)],requiredLights:2,ability:'attraction',gravity:1,current:0,water:false },
  { id:'the-bridge',worldId:'awakening',number:4,title:'The Bridge',mechanic:'bridge',objective:'Gather the loose energy and build a bridge between the two broken nodes.',tutorial:'Hold E / CHARGE near the energy source. Keep holding until the bridge forms, then cross it.',story:'A gap cuts through the world. Tiny particles drift nearby, almost reaching for one another.',after:'The bridge hums with a familiar rhythm. Your glow grows stronger. Attraction has awakened.',spawn,exit,platforms:[p(0,565,270,35),p(650,565,310,35),p(145,475,120),p(720,465,130),p(420,400,120,16,'y',75)],fragments:[f(210,435),f(520,340),f(790,425,'challenge')],switches:[s(250,520,'Energy node'),s(690,520,'Bridge node')],hazards:[h(280,548,360,12)],requiredLights:2,ability:'attraction',gravity:1,current:0,water:false },
  { id:'first-gate',worldId:'awakening',number:5,title:'The First Gate',mechanic:'gate',objective:'Activate both ancient nodes, gather the light and open the first world gate.',tutorial:'Activate both ancient nodes with ACTION / E, then send an Energy Pulse with PULSE / P to wake the gate.',story:'The first world gate stands between you and the unknown. It responds to the light you have gathered.',after:'Beyond the gate, leaves shimmer in the dark. A forest remembers the name of the missing light.',spawn,exit,platforms:[p(0,565,960,35),p(180,475,145),p(420,380,130),p(680,475,150)],fragments:[f(235,430),f(480,335),f(740,430,'challenge')],switches:[s(320,530,'Sun node'),s(630,530,'Moon node')],hazards:[h(365,541,65)],requiredLights:2,ability:'pulse',gravity:1,current:0,water:false },

  { id:'whispering-trees',worldId:'forest',number:11,title:'Whispering Trees',mechanic:'secrets',objective:'Find the hidden memories among the roots and wake the sleeping tree.',tutorial:'Explore above and below the platforms. Hidden light fragments reveal themselves when you approach or pulse.',story:'The forest breathes, but its trees have forgotten how to speak. Their memories are caught in the roots.',after:'A whisper answers your glow. The forest has seen the first light before.',spawn,exit,platforms:[p(0,565,960,35),p(100,470,140),p(300,390,130),p(530,460,140),p(750,355,145)],fragments:[f(180,425,'hidden'),f(600,410),f(820,310,'challenge')],switches:[s(460,520,'Root heart')],hazards:[h(260,541,50)],requiredLights:2,ability:'pulse',gravity:1,current:0,water:false },
  { id:'the-echo',worldId:'forest',number:12,title:'The Echo',mechanic:'echo',objective:"Repeat the forest's four-note light pattern to release the trapped memory.",tutorial:'Watch the nodes glow, then activate them in the same order using ACTION. A wrong note resets the sequence.',story:'A melody travels between the trees. It is not music exactly, but a memory repeating itself.',after:'The melody reveals a name: the Heart of the Forest.',spawn,exit,platforms:[p(0,565,960,35),p(170,470,150),p(410,385,150),p(670,470,150)],fragments:[f(240,425),f(485,340),f(735,425,'challenge')],switches:[s(300,500,'Echo 1'),s(430,350,'Echo 2'),s(570,500,'Echo 3'),s(710,430,'Echo 4')],hazards:[],requiredLights:2,gravity:1,current:0,water:false },
  { id:'floating-islands',worldId:'forest',number:13,title:'Floating Islands',mechanic:'islands',objective:'Cross the drifting islands and find the light fragments above the forest floor.',tutorial:'Some platforms move. Watch their rhythm before jumping. Checkpoints glow when you touch them.',story:'The forest floor has fallen away. Only islands of living light remain above the mist.',after:'From the highest island, you see a deep blue world below the roots.',spawn,exit,platforms:[p(0,565,110,35),p(200,475,120,16,'x',50),p(405,385,120,16,'y',65),p(610,300,120,16,'x',45),p(810,430,150)],fragments:[f(245,430),f(450,340),f(855,385,'challenge')],switches:[],hazards:[h(120,541,760,12)],requiredLights:2,gravity:.9,current:0,water:false },
  { id:'forest-guardian',worldId:'forest',number:14,title:'Forest Guardian',mechanic:'attraction',objective:"Use attraction to pull the guardian's scattered seeds into their sockets.",tutorial:'Hold CHARGE to pull nearby floating seeds toward your lantern. Bring each seed close to a socket.',story:'A quiet guardian stands among the branches. Its heart is missing three seeds of light.',after:'The guardian bows. A passage opens into the ocean beneath the forest.',spawn,exit,platforms:[p(0,565,960,35),p(160,475,145),p(400,380,145),p(680,475,145)],fragments:[f(250,430),f(480,335),f(750,430,'challenge')],switches:[s(320,500,'Seed socket'),s(600,500,'Seed socket')],hazards:[],requiredLights:2,ability:'attraction',gravity:1,current:0,water:false },
  { id:'forest-heart',worldId:'forest',number:15,title:'Forest Heart',mechanic:'forest-heart',objective:'Restore the three roots, then awaken the heart hidden at the centre.',tutorial:'Activate the three roots. Use G / GRAVITY to turn the field and reach the higher root before opening the heart portal.',story:'The forest has one final memory, folded deep inside its heart.',after:'The heart beats again. Its light pours down into a vast blue depth.',spawn,exit,platforms:[p(0,565,960,35),p(130,470,130),p(345,375,130),p(560,470,130),p(770,370,130)],fragments:[f(195,425),f(610,425),f(820,320,'challenge')],switches:[s(245,515,'Root one'),s(470,420,'Root two'),s(690,515,'Root three')],hazards:[h(390,541,50)],requiredLights:2,ability:'gravity',gravity:1,current:0,water:false },

  { id:'into-the-blue',worldId:'deep',number:21,title:'Into the Blue',mechanic:'swim',objective:'Swim through the deep and gather the lights resting between the currents.',tutorial:'In water, tap JUMP repeatedly to swim upward. Use short taps to control your depth.',story:'The water is not cold. It is full of quiet voices, moving slowly around you.',after:'A current carries the sound of a distant signal.',spawn:{x:65,y:300},exit:{x:910,y:290},platforms:[p(0,565,960,35),p(120,440,120),p(350,315,130),p(590,420,120),p(790,270,130)],fragments:[f(180,390),f(420,265),f(850,220,'challenge')],switches:[],hazards:[h(260,350,75,18),h(670,320,80,18)],requiredLights:2,gravity:.38,current:0,water:true },
  { id:'the-current',worldId:'deep',number:22,title:'The Current',mechanic:'current',objective:'Ride the streams without being swept into the dark.',tutorial:'Blue current rings bend your movement. Lean into the flow and use short jumps to change course.',story:'The ocean has its own gravity. It remembers every particle that passed through.',after:'The current leaves you at a wall of glass, where a beam is waiting.',spawn:{x:65,y:320},exit:{x:910,y:300},platforms:[p(0,565,960,35),p(150,450,130),p(380,330,130,16,'x',55),p(610,440,130,16,'y',55),p(800,325,130)],fragments:[f(215,400),f(465,280),f(850,275,'challenge')],switches:[],hazards:[h(290,541,100,15)],requiredLights:2,gravity:.48,current:1.3,water:true },
  { id:'light-below',worldId:'deep',number:23,title:'Light Below',mechanic:'beam',objective:'Redirect the beam through the crystal nodes to open the deep gate.',tutorial:'Stand near a crystal and tap ACTION to rotate it. Align the beam with the receiver.',story:'A beam of light has been trapped under the water for a thousand years.',after:'The beam opens a path to the silent depths.',spawn,exit,platforms:[p(0,565,960,35),p(160,470,140),p(390,380,140),p(650,470,140)],fragments:[f(220,425),f(450,335),f(710,425,'challenge')],switches:[s(350,500,'Crystal mirror'),s(570,420,'Crystal mirror'),s(820,500,'Receiver')],hazards:[h(480,541,80)],requiredLights:2,ability:'pulse',gravity:1,current:.3,water:false },
  { id:'silent-depths',worldId:'deep',number:24,title:'Silent Depths',mechanic:'depths',objective:'Navigate the quiet trenches and find a safe path through the dark.',tutorial:'Watch for hazards that pulse before they activate. Your light shield protects you briefly.',story:'Here, even the current has stopped. Something is holding its breath.',after:'A low hum rises from the ocean floor. The Deep Core is close.',spawn:{x:65,y:340},exit:{x:910,y:490},platforms:[p(0,565,960,35),p(120,460,115),p(320,375,120),p(540,460,125),p(760,360,120)],fragments:[f(170,415),f(590,415),f(810,315,'challenge')],switches:[],hazards:[h(250,541,70),h(460,541,80),h(680,541,70)],requiredLights:2,ability:'shield',gravity:1,current:.5,water:false },
  { id:'deep-core',worldId:'deep',number:25,title:'The Deep Core',mechanic:'deep-core',objective:'Activate the four core anchors and restore the light flowing through the ocean.',tutorial:'Activate each anchor, then send a pulse at the core. Stay within the safe platforms.',story:'The core is not broken. It has simply forgotten the pattern that holds it together.',after:'A wave of light travels upward. Beyond the ocean, the stars begin to move.',spawn,exit,platforms:[p(0,565,960,35),p(110,465,120),p(300,365,120),p(500,465,120),p(710,365,120)],fragments:[f(170,420),f(560,420),f(770,320,'challenge')],switches:[s(230,500,'Core anchor'),s(420,400,'Core anchor'),s(620,500,'Core anchor'),s(810,400,'Core anchor')],hazards:[h(350,541,55)],requiredLights:2,ability:'pulse',gravity:1,current:.4,water:false },

  { id:'into-space',worldId:'beyond',number:31,title:'Into Space',mechanic:'low-gravity',objective:'Float between the broken pieces of the sky and find the first star fragment.',tutorial:'Gravity is weaker here. Hold JUMP to float longer and steer gently between platforms.',story:'The ocean releases you into a place where up and down have lost their meaning.',after:'The stars begin to circle your light. You are entering their orbit.',spawn:{x:65,y:300},exit:{x:910,y:300},platforms:[p(0,565,130,35),p(210,440,120),p(410,300,120),p(620,410,120),p(810,260,150)],fragments:[f(250,395),f(455,255),f(865,215,'challenge')],switches:[],hazards:[h(330,541,80,12)],requiredLights:2,gravity:.36,current:0,water:false },
  { id:'orbit',worldId:'beyond',number:32,title:'Orbit',mechanic:'orbit',objective:'Use the orbital fields to swing around the broken satellite.',tutorial:'Purple rings bend your movement into an orbit. Use short directional taps to leave the field.',story:'A small satellite circles a dark star. It is carrying a message from the missing source.',after:'The message is a map. Every remaining fragment is pointing home.',spawn:{x:65,y:300},exit:{x:910,y:300},platforms:[p(0,565,120,35),p(210,440,120),p(430,330,120),p(650,440,120),p(820,300,140)],fragments:[f(260,395),f(480,285),f(865,255,'challenge')],switches:[],hazards:[],requiredLights:2,gravity:.7,current:1.5,water:false },
  { id:'fragments',worldId:'beyond',number:33,title:'Fragments',mechanic:'fragments',objective:'Gather the scattered fragments and connect the broken constellation.',tutorial:'Some fragments are carried by moving platforms. A pulse reveals the last hidden piece.',story:'The map is made of fragments. Each one is a memory of the universe before the silence.',after:'The constellation forms a single path to the last signal.',spawn,exit,platforms:[p(0,565,960,35),p(160,470,120,16,'x',35),p(380,365,120,16,'y',40),p(600,460,120,16,'x',45),p(800,340,130)],fragments:[f(210,425),f(430,315),f(845,295,'hidden')],switches:[],hazards:[h(300,541,50),h(680,541,65)],requiredLights:2,ability:'pulse',gravity:.65,current:.3,water:false },
  { id:'last-signal',worldId:'beyond',number:34,title:'The Last Signal',mechanic:'signal',objective:'Rebuild the signal by activating the three distant transmitters.',tutorial:'Activate the transmitters in any order. Use your Energy Pulse to wake the final receiver.',story:'A signal has been repeating since the day the source disappeared. It has been waiting for you.',after:'The signal answers: “The source is not lost. It is scattered.”',spawn,exit,platforms:[p(0,565,960,35),p(135,470,135),p(365,365,135),p(610,470,135),p(805,360,125)],fragments:[f(195,425),f(430,320),f(850,310,'challenge')],switches:[s(270,515,'Transmitter one'),s(495,410,'Transmitter two'),s(720,515,'Transmitter three')],hazards:[h(520,541,70)],requiredLights:2,ability:'pulse',gravity:.65,current:.6,water:false },
  { id:'new-beginning',worldId:'beyond',number:35,title:'The New Beginning',mechanic:'finale',ability:'multi',objective:'Restore the source by connecting the four world lights and reaching the centre.',tutorial:'Use every ability you have learned: attraction, pulse, gravity and shield. Connect the four anchors, then enter the source.',story:'Every world has led here. The missing source is not a place. It is the connection between every living particle.',after:'The universe remembers itself. Millions of particles find one another, and a new light is born.',spawn,exit,platforms:[p(0,565,960,35),p(115,470,130),p(320,370,130),p(525,470,130),p(735,360,130)],fragments:[f(175,425),f(575,425),f(790,310,'challenge')],switches:[s(220,515,'Awakening'),s(425,415,'Forest'),s(630,515,'The Deep'),s(835,405,'Beyond')],hazards:[h(330,541,45),h(690,541,45)],requiredLights:2,gravity:.65,current:.7,water:false },
]



interface LevelSeed {
  id:string; worldId:string; number:number; title:string; mechanic:Mechanic;
  objective:string; tutorial:string; story:string; after:string;
  ability?:LevelDef['ability']; gravity:number; current:number; water:boolean;
  labels?:string[]; targetMinutes:number; difficulty:1|2|3|4|5;
}

const extensionSeeds:LevelSeed[] = [
  {id:'shattered-gallery',worldId:'awakening',number:6,title:'Shattered Gallery',mechanic:'islands',objective:'Cross the shifting gallery and find the two fragments held above the broken floor.',tutorial:'Study the moving stone spans. Wait for each platform to reach you, then cross while the gap is narrow.',story:'The gallery was built to hold the first memories. Now its rooms drift apart.',after:'The gallery turns toward the cliffs. Wind moves through the open arches.',ability:'pulse',gravity:1,current:0,water:false,targetMinutes:6,difficulty:2},
  {id:'wind-veil',worldId:'awakening',number:7,title:'The Wind Veil',mechanic:'low-gravity',objective:'Ride the rising air through the hanging ruins and reach the far lantern.',tutorial:'Use short jumps inside the visible wind streams. Leave the stream to fall; return to it to float again.',story:'The wind has not forgotten the shape of the old world.',after:'At the cliff edge, a pool reflects a sky that is no longer there.',ability:'gravity',gravity:.62,current:1.1,water:false,targetMinutes:7,difficulty:2},
  {id:'mirror-pool',worldId:'awakening',number:8,title:'Mirror Pool',mechanic:'beam',objective:'Align the three mirrors and send the light across the dark pool.',tutorial:'Activate the mirror nodes in order, then send an Energy Pulse to complete the path.',story:'Beneath the water, a second sanctuary waits upside down.',after:'The light reaches the far wall and wakes a silent engine.',ability:'pulse',gravity:1,current:.15,water:false,labels:['First mirror','Second mirror','Receiver'],targetMinutes:7,difficulty:3},
  {id:'silent-engine',worldId:'awakening',number:9,title:'The Silent Engine',mechanic:'signal',objective:'Reconnect the engine anchors and wake the mechanism beneath the ruins.',tutorial:'Activate each anchor. Once all are lit, use your Pulse to carry energy through the central conduit.',story:'The engine was built to keep distant worlds in rhythm. Its heart has stopped.',after:"The engine turns once. A doorway opens beyond the first world's light.",ability:'pulse',gravity:1,current:0,water:false,labels:['Outer anchor','Inner anchor','Core relay'],targetMinutes:7,difficulty:3},
  {id:'light-beyond',worldId:'awakening',number:10,title:'The Light Beyond',mechanic:'finale',objective:"Bring the first world's four lights together and cross the ancient threshold.",tutorial:'Use movement, attraction and Pulse. Activate the four world marks, then approach the gate.',story:'The first world was never the whole universe. Its light is only one part of a much larger connection.',after:'The gate opens onto a forest that has been waiting beneath the roots.',ability:'multi',gravity:1,current:.25,water:false,labels:['Ruins','Wind','Mirror','Engine'],targetMinutes:8,difficulty:4},

  {id:'rootbound-path',worldId:'forest',number:16,title:'Rootbound Path',mechanic:'bridge',objective:'Draw the living roots together and cross the path as it grows.',tutorial:'Hold Attraction near the loose root nodes. Keep the energy field steady until the living bridge forms.',story:'The forest floor moves beneath you. Roots reach toward the light but cannot touch.',after:'A thousand leaves turn toward the same clearing.',ability:'attraction',gravity:1,current:0,water:false,labels:['Root one','Root two'],targetMinutes:6,difficulty:2},
  {id:'firefly-crossing',worldId:'forest',number:17,title:'Firefly Crossing',mechanic:'trail',objective:'Follow the firefly route through the canopy and pass each guide light.',tutorial:'Move through the three guide rings in sequence. The next light appears when the previous one answers.',story:'A swarm of fireflies gathers above a path no map remembers.',after:'The swarm descends into a hollow tree.',ability:'attraction',gravity:1,current:.25,water:false,labels:['Firefly ring one','Firefly ring two','Firefly ring three'],targetMinutes:6,difficulty:3},
  {id:'hollow-grove',worldId:'forest',number:18,title:'The Hollow Grove',mechanic:'secrets',objective:'Search the hollow trunks and uncover the hidden memory chamber.',tutorial:'Explore high and low paths. Use your Pulse when dust and leaves begin to shimmer.',story:'The oldest tree is empty inside, but its walls are covered in marks.',after:'The marks show a sleeping shape beneath the forest.',ability:'pulse',gravity:1,current:0,water:false,targetMinutes:7,difficulty:3},
  {id:'sleeping-colossus',worldId:'forest',number:19,title:'The Sleeping Colossus',mechanic:'attraction',objective:'Wake the colossus by returning its scattered seeds to the ancient sockets.',tutorial:'Use Attraction to bring each seed to a socket. The colossus responds when all roots are lit.',story:'A vast shape rests beneath the moss. The forest grew around it while it slept.',after:'The colossus opens its eyes. Its gaze follows the light toward the last seed.',ability:'attraction',gravity:1,current:.1,water:false,labels:['Shoulder seed','Heart seed','Root seed'],targetMinutes:8,difficulty:4},
  {id:'last-seed',worldId:'forest',number:20,title:'The Last Seed',mechanic:'forest-heart',objective:'Reach the heart chamber, awaken the seed and restore the forest.',tutorial:'Activate the root nodes across the chamber. Change gravity to reach the high root, then send a Pulse.',story:'Every memory the forest kept leads to one seed buried beneath its heart.',after:'The seed blooms. Beneath the water, an ancient city answers.',ability:'multi',gravity:1,current:.15,water:false,labels:['West root','High root','East root'],targetMinutes:8,difficulty:4},

  {id:'sunken-archive',worldId:'deep',number:26,title:'Sunken Archive',mechanic:'secrets',objective:'Search the submerged archive and recover the memory sealed inside its vault.',tutorial:'Use the vertical routes and short swimming strokes. Pulse near the sealed shelves to reveal hidden fragments.',story:'The archive kept every message that the surface could not carry.',after:'One tablet describes a machine that controls the tides.',ability:'pulse',gravity:.42,current:.35,water:true,targetMinutes:6,difficulty:2},
  {id:'tidal-locks',worldId:'deep',number:27,title:'Tidal Locks',mechanic:'gate',objective:'Open the pressure gates in sequence and equalize the flooded chamber.',tutorial:'Activate the pressure nodes in the order shown by their glow. Avoid the release jets between cycles.',story:'The city survived by moving water through a thousand small doors.',after:'Beyond the locks, a reef of mirrored crystal catches the light.',ability:'pulse',gravity:.48,current:.7,water:true,labels:['Low lock','Middle lock','High lock'],targetMinutes:7,difficulty:3},
  {id:'mirror-reef',worldId:'deep',number:28,title:'Mirror Reef',mechanic:'beam',objective:'Redirect light through the coral mirrors and illuminate the reef gate.',tutorial:'Touch the crystal nodes to rotate their reflected light. Pulse when the beam reaches the receiver.',story:'The reef is not growing coral. It is growing memories in the shape of light.',after:'A current opens a garden hidden below the reef.',ability:'pulse',gravity:.52,current:.8,water:true,labels:['Reef mirror','Crown mirror','Gate receiver'],targetMinutes:7,difficulty:3},
  {id:'pressure-garden',worldId:'deep',number:29,title:'Pressure Garden',mechanic:'current',objective:'Navigate the vents and pressure streams without breaking the fragile garden.',tutorial:'Read the current before crossing. Use the calmer side channels to reach each fragment.',story:'Even here, life has found a way to bloom. The garden needs a careful light.',after:"The garden's vents point toward the heart of the ocean.",ability:'shield',gravity:.5,current:1.8,water:true,targetMinutes:8,difficulty:4},
  {id:'heart-of-the-ocean',worldId:'deep',number:30,title:'Heart of the Ocean',mechanic:'deep-core',objective:'Restore the four ocean anchors and reconnect the signal to the surface.',tutorial:'Activate all four anchors across the flooded core. Finish with a Pulse at the central receiver.',story:'The deep core holds the oldest echo of the Source.',after:'The signal climbs beyond the ocean and enters the star field.',ability:'multi',gravity:.58,current:.8,water:true,labels:['North anchor','East anchor','South anchor','West anchor'],targetMinutes:8,difficulty:4},

  {id:'quiet-nebula',worldId:'beyond',number:36,title:'The Quiet Nebula',mechanic:'low-gravity',objective:'Float through the nebula and find the memory hidden behind its cloud banks.',tutorial:'Move gently between drifting platforms. Use gravity control to change your arc and reach the far cloud.',story:'The nebula glows with the last warmth of stars that no longer exist.',after:'A constellation begins to appear in the clouds.',ability:'gravity',gravity:.28,current:.25,water:false,targetMinutes:6,difficulty:2},
  {id:'lost-constellation',worldId:'beyond',number:37,title:'The Lost Constellation',mechanic:'echo',objective:'Reconnect the star nodes in the sequence held inside the constellation.',tutorial:'Read the light pattern, then activate each star node in the same order. A missed node resets the pattern.',story:'The stars have kept a shape for you, even while the sky forgot its name.',after:'The final star points toward a gravity well.',ability:'pulse',gravity:.36,current:.25,water:false,labels:['First star','Second star','Third star','Fourth star'],targetMinutes:7,difficulty:3},
  {id:'gravity-well',worldId:'beyond',number:38,title:'Gravity Well',mechanic:'low-gravity',objective:'Cross the inverted architecture and escape the pull of the central well.',tutorial:'Use Gravity Control to reverse your fall direction. Switch back before entering the next platform corridor.',story:'At the centre of the well, every direction seems to lead inward.',after:"Beyond the well, the Source's last memory waits.",ability:'gravity',gravity:.24,current:1.6,water:false,targetMinutes:8,difficulty:4},
  {id:'sources-memory',worldId:'beyond',number:39,title:"The Source's Memory",mechanic:'secrets',objective:'Explore the memory archive and reveal the story hidden in its rooms.',tutorial:'Search each branch and use Pulse on the memory seals. Follow the image fragments to the final chamber.',story:'The Source was not a place. It was a promise made by every light to answer another.',after:'The last connection is not a mechanism. It is a choice.',ability:'pulse',gravity:.4,current:.3,water:false,targetMinutes:8,difficulty:4},
  {id:'last-connection',worldId:'beyond',number:40,title:'The Last Connection',mechanic:'finale',objective:'Bring all four world-lights together and choose how the Source will return.',tutorial:'Combine Attraction, Pulse, Gravity and Shield. Activate every world mark, then enter the Source chamber.',story:'Every world has led here. The Source is scattered across every living thing.',after:'The universe remembers itself. Millions of particles find one another, and a new light is born.',ability:'multi',gravity:.35,current:.9,water:false,labels:['Awakening','Forest','The Deep','Beyond'],targetMinutes:9,difficulty:5},
]

const extensionLayouts:PlatformDef[][] = [
  [p(0,565,155,35),p(170,475,120),p(355,390,115),p(535,455,125),p(740,350,130)],
  [p(0,565,135,35),p(160,470,120,16,'x',24),p(350,385,120),p(555,305,125,16,'y',34),p(770,415,150)],
  [p(0,565,145,35),p(150,480,130),p(340,390,120,16,'x',28),p(545,455,125),p(760,345,155)],
  [p(0,565,125,35),p(145,465,125),p(335,350,120),p(545,430,125,16,'y',30),p(770,330,150)],
  [p(0,565,150,35),p(175,480,115),p(360,400,120),p(565,330,115),p(775,435,150)],
];
function createExtendedLevel(seed:LevelSeed,index:number):LevelDef {
  const shape=extensionLayouts[index%extensionLayouts.length].map((item)=>({...item}));
  const xs=[205,425,640]
  const points=[
    f(xs[index%3],shape[Math.min(1,shape.length-1)].y-48),
    f(xs[(index+1)%3]+30,shape[Math.min(2,shape.length-1)].y-48,index%4===2?'hidden':'light'),
    f(Math.min(860,xs[(index+2)%3]+125),shape[Math.min(3,shape.length-1)].y-48,'challenge'),
  ]
  const switches=(seed.labels??[]).map((label,node)=>s(230+node*155,500-(node%2)*70,label))
  const hazards=index%4===0?[h(315,541,56),h(670,541,60)]:index%3===0?[h(470,541,72)]:[h(355,541,45)]
  return {
    id:seed.id,worldId:seed.worldId,number:seed.number,title:seed.title,mechanic:seed.mechanic,
    objective:seed.objective,tutorial:seed.tutorial,story:seed.story,after:seed.after,
    spawn:seed.water?{x:65,y:320}:spawn,exit:seed.water?{x:910,y:300}:exit,
    platforms:shape,fragments:points,switches,hazards,requiredLights:2,
    ...(seed.ability?{ability:seed.ability}:{}),gravity:seed.gravity,current:seed.current,water:seed.water,
    targetMinutes:seed.targetMinutes,difficulty:seed.difficulty,
  }
}
const extensionLevels=extensionSeeds.map(createExtendedLevel);

const awakeningAreas:LevelAreaDef[] = [
  {id:'sanctuary',title:'The Forgotten Sanctuary',subtitle:'Where the first light wakes',startX:0,endX:960,landmark:'sanctuary'},
  {id:'pilgrim-gallery',title:'The Pilgrim Gallery',subtitle:'A path suspended above the old city',startX:960,endX:1920,landmark:'gallery'},
  {id:'mirror-cloister',title:'The Mirror Cloister',subtitle:'The memory hidden beneath the still water',startX:1920,endX:2880,landmark:'cloister'},
  {id:'first-gate',title:'The First Gate',subtitle:'The threshold between the worlds',startX:2880,endX:3840,landmark:'gate'},
]

const awakeningLayouts:PlatformDef[][] = [
  [p(110,485,135),p(300,405,125,16,'x',34),p(485,335,135),p(690,440,125),p(815,360,105)],
  [p(115,455,120,16,'y',26),p(285,370,135),p(485,460,130,16,'x',42),p(690,350,135),p(815,430,100)],
  [p(105,475,125),p(285,390,125,16,'x',28),p(470,315,145),p(680,420,135,16,'y',28),p(820,345,100)],
]

const awakeningHazards:HazardDef[][] = [
  [h(265,541,55),h(610,541,62),h(770,541,38)],
  [h(235,541,72),h(535,541,58),h(760,541,42)],
  [h(225,541,46),h(565,541,70),h(760,541,42)],
]

function buildAwakeningJourney(level:LevelDef,index:number):LevelDef {
  const platforms=[...level.platforms.map(item=>({...item}))]
  const fragments=[...level.fragments.map(item=>({...item}))]
  const hazards=[...level.hazards.map(item=>({...item}))]
  const switches=[...level.switches.map(item=>({...item}))]
  const extraKind:FragmentKind=(level.ability==='attraction'||level.ability==='pulse'||level.ability==='multi')?'hidden':'light'

  for(let areaIndex=1;areaIndex<awakeningAreas.length;areaIndex++){
    const offset=areaIndex*960
    const layout=awakeningLayouts[(index+areaIndex-1)%awakeningLayouts.length]
    platforms.push(p(offset,565,960,35),...layout.map(item=>({...item,x:item.x+offset})))
    hazards.push(...awakeningHazards[(index+areaIndex-1)%awakeningHazards.length].map(item=>({...item,x:item.x+offset})))
    fragments.push(
      f(offset+205,layout[0].y-52),
      f(offset+490,layout[2].y-54,extraKind),
      f(offset+790,layout[4].y-52,'challenge'),
    )
    if(level.mechanic==='trail'){
      switches.push(s(offset+245,430,'Gallery trail '+areaIndex),s(offset+690,390,'Gallery trail '+(areaIndex+1)))
    }
  }

  const requiredLights=Math.min(fragments.length,Math.max(level.requiredLights,8))
  const areaGates=[
    {x:910,y:520,label:'Gallery arch',requiredFragments:2,fragmentIndices:[0,1,2]},
    {x:1870,y:520,label:'Mirror cloister',requiredFragments:2,fragmentIndices:[3,4,5]},
    {x:2830,y:520,label:'First gate',requiredFragments:2,fragmentIndices:[6,7,8]},
  ]

  return {
    ...level,
    worldWidth:3840,
    areas:awakeningAreas,
    areaGates,
    platforms,
    fragments,
    hazards,
    switches,
    requiredLights,
    exit:{x:3730,y:510},
    targetMinutes:Math.max(level.targetMinutes??6,7),
  }
}

const catalogLevels:LevelDef[]=[...coreLevels,...extensionLevels].sort((a,b)=>a.number-b.number)
const awakeningLevels=catalogLevels.filter(level=>level.worldId==='awakening').map((level,index)=>buildAwakeningJourney(level,index))
export const LEVELS: LevelDef[] = [...awakeningLevels,...catalogLevels.filter(level=>level.worldId!=='awakening')].sort((a,b)=>a.number-b.number)

export function getWorld(id: string) { return WORLDS.find((world) => world.id === id) }
export function getLevel(id: string) { return LEVELS.find((level) => level.id === id) }
export function getLevelsForWorld(worldId: string) { return LEVELS.filter((level) => level.worldId === worldId) }
