export type StoryBlock =
  | { type:'narration'; text:string; image?:string; alt?:string; position?:string }
  | { type:'dialogue'; speaker:string; text:string; tone?:'thought'|'spoken'; image?:string; alt?:string; position?:string }
  | { type:'caption'; text:string; image?:string; alt?:string; position?:string }
  | { type:'scene'; image:string; caption:string; alt:string; position?:string }

export interface StoryChapter {
  id:string
  act:string
  title:string
  subtitle:string
  linkedLevel?:string
  readingMinutes:number
  synopsis:string
  blocks:StoryBlock[]
}

type ComicPageScript = {
  caption:string
  narration:string
  voice:string
  line:string
  response:string
  reply:string
}
type ChapterScript = {
  act:string
  title:string
  subtitle:string
  linkedLevel:string
  synopsis:string
  pages:ComicPageScript[]
}

const opening:StoryBlock[] = [
  { type:'scene', image:'/art/novel/prologue.svg', caption:'BEFORE THE SILENCE', alt:'A vast ancient sanctuary beneath a night sky, with one tiny blue light over the stone steps.' },
  { type:'narration', text:'Before darkness, the universe was joined by millions of tiny lights. They lived in the roots of forests, beneath the sea, and in the dust between distant stars. Every light carried a memory. Together, they made the world breathe.' },
  { type:'narration', text:'At the centre stood the Source. It was not a sun, a throne, or a creature. It was the quiet connection between one living thing and another. Rivers remembered the mountains. Trees remembered the rain. Stars remembered their places.' },
  { type:'caption', text:'THEN ONE NIGHT, THE CONNECTION BROKE.' },
  { type:'scene', image:'/art/novel/silence.svg', caption:'THE MOMENT THE LIGHT WENT OUT', alt:'A distant celestial city loses its lights as the constellations begin to separate.' },
  { type:'narration', text:'There was no explosion. No final cry. One light simply stopped answering another. The constellations loosened. The oceans grew still. In the forests, leaves folded inward as if listening for a voice that would not return.' },
  { type:'narration', text:'The Source disappeared, and the universe began to forget itself.' },
  { type:'narration', text:'A long time passed. Perhaps a hundred years. Perhaps a thousand. Time had become difficult to measure in a world where even the stars had lost their rhythm.' },
  { type:'caption', text:'SOMEWHERE, BENEATH THE STONES OF AN OLD SANCTUARY…' },
  { type:'scene', image:'/art/novel/first-breath.svg', caption:'A LITTLE LIGHT WAKES', alt:'A small luminous particle awakens in an overgrown stone chamber.' },
  { type:'narration', text:'Something moved beneath the dust. A pale point of blue-white light trembled above the cracked floor. It had no name, no map, and no memory of where it had begun.' },
  { type:'dialogue', speaker:'THE LITTLE LIGHT', text:'Where… am I?', tone:'thought' },
  { type:'narration', text:'The sanctuary answered with silence. Water dripped beyond the broken columns. Small green leaves grew between the stones. At the far end, a stairway disappeared into the dark.' },
  { type:'dialogue', speaker:'THE LITTLE LIGHT', text:'Is anyone here?', tone:'thought' },
  { type:'narration', text:'A soft glimmer appeared on the first step. Then another, several stones farther away. They were fragments, small and dim, each carrying the faintest echo of a memory.' },
  { type:'scene', image:'/art/worlds/awakening.svg', caption:'THE FIRST MEMORY STIRS', alt:'The light drifts toward a glowing mark carved into the sanctuary floor.' },
  { type:'narration', text:'The little light moved closer. Its glow stretched behind it in a delicate trail. The fragments brightened. The old stones answered with a low vibration.' },
  { type:'dialogue', speaker:'UNKNOWN VOICE', text:'You have been away for a very long time.', tone:'spoken' },
  { type:'scene', image:'/art/novel/prologue.svg', caption:'A TRAVELLER AT THE ARCHWAY', alt:'A cloaked traveller stands beneath a broken archway, holding an empty lantern.' },
  { type:'narration', text:'A figure stood beneath the archway. A traveller in a weather-worn cloak watched the floating glow without moving. Their face was hidden by the hood; one hand held a lantern with no flame.' },
  { type:'dialogue', speaker:'THE LITTLE LIGHT', text:'Do you know me?', tone:'thought' },
  { type:'dialogue', speaker:'THE TRAVELLER', text:'No. But I remember what you are.', tone:'spoken' },
  { type:'narration', text:'On the lantern’s metal frame was a mark shaped like four joined circles. The same mark glimmered faintly beneath the light.' },
  { type:'dialogue', speaker:'THE TRAVELLER', text:'The worlds are falling apart. The Source is gone. Every path that once led home has gone dark.', tone:'spoken' },
  { type:'dialogue', speaker:'THE LITTLE LIGHT', text:'Can it be found?', tone:'thought' },
  { type:'dialogue', speaker:'THE TRAVELLER', text:'I do not know. But the old gate still remembers the way out.', tone:'spoken' },
  { type:'scene', image:'/art/novel/first-breath.svg', caption:'THE JOURNEY BEGINS', alt:'A blue light rises toward the ancient gate as the traveller follows.' },
  { type:'narration', text:'Beyond the traveller, the stairway climbed into the ruins. A blue glimmer pulsed at its summit. The little light moved forward. Behind it, the dust rose from the stones, and the first particle trail of a new world appeared.' },
  { type:'caption', text:'VOLUME I · THE FIRST BREATH' },
]

const chapterScripts:ChapterScript[] = [
  {
    act:'act-one',title:'The First Breath',subtitle:'The sanctuary wakes around a light that cannot remember itself.',linkedLevel:'first-light',synopsis:'The little light meets the traveller in the old sanctuary and discovers the first fragments.',
    pages:[
      {caption:'THE SANCTUARY OPENS ITS EYES',narration:'The traveller led the little light through a hall of fallen columns. Every step disturbed dust that had not moved in centuries. The air smelled of rain trapped in stone.',voice:'THE LITTLE LIGHT',line:'I know this place. I do not know how I know it.',response:'THE TRAVELLER',reply:'Memory often arrives before its name.'},
      {caption:'A MARK BENEATH THE DUST',narration:'At the centre of the floor, four circles met around an empty socket. The little light floated above it. A thin blue line travelled through the carvings, then stopped at the broken edge.',voice:'THE LITTLE LIGHT',line:'Something is missing from the middle.',response:'THE TRAVELLER',reply:'Four lights once met here. This was only the first.'},
      {caption:'A PROMISE IN THE STONE',narration:'A fragment rose from the socket and circled the little light. For one heartbeat, the hall filled with distant birdsong and the sound of flowing water. Then the memory faded, leaving a doorway glowing ahead.',voice:'THE TRAVELLER',line:'The gate has answered you.',response:'THE LITTLE LIGHT',reply:'Then let us find what it is trying to say.'},
    ],
  },
  {
    act:'act-one',title:'The Voice in the Wall',subtitle:'Some memories survive inside the oldest stones.',linkedLevel:'follow-me',synopsis:'A voice hidden inside the ruins follows the particle through a broken passage.',
    pages:[
      {caption:'THE WALL THAT WHISPERS',narration:'Beyond the first hall, the passage narrowed. The stones were covered in tiny marks, each one worn smooth where a hand had once rested. A whisper moved through them, though no mouth was near.',voice:'THE LITTLE LIGHT',line:'The wall is speaking. It sounds like rain.',response:'THE TRAVELLER',reply:'Listen for the spaces between its words.'},
      {caption:'A MEMORY WITH NO FACE',narration:'The whisper gathered into a voice: a child counting lights beside a window. The memory had no face, only a warmth that made the traveller lower their lantern.',voice:'THE WALL',line:'Four paths. Four keepers. One promise to return.',response:'THE LITTLE LIGHT',reply:'Who made that promise?'},
      {caption:'THE FIRST NAME',narration:'A name appeared in the stone: ELIAN. The traveller traced it without touching. Their hand trembled as if the name belonged to someone they had lost.',voice:'THE TRAVELLER',line:'I knew a keeper once. I cannot remember their face.',response:'THE LITTLE LIGHT',reply:'We will remember it together.'},
    ],
  },
  {
    act:'act-one',title:'A Map of Missing Things',subtitle:'The observatory holds a map made from memories.',linkedLevel:'lost-pieces',synopsis:'A ruined observatory reveals that the Source was connected to every world.',
    pages:[
      {caption:'THE OBSERVATORY ABOVE THE CLOUDS',narration:'The stairs ended beneath a broken glass dome. A brass instrument hung motionless overhead. Around it, star charts lay scattered, their constellations scratched away.',voice:'THE TRAVELLER',line:'This place once measured the heartbeat of the worlds.',response:'THE LITTLE LIGHT',reply:'Then perhaps it can show where the heartbeat went.'},
      {caption:'FOUR WORLDS, ONE THREAD',narration:'When the fragment touched the instrument, four regions appeared: a forest, a sea, a sky of floating stone, and a field of stars. A thread connected them all to a dark centre.',voice:'THE LITTLE LIGHT',line:'The Source is not a place. It is a connection.',response:'THE TRAVELLER',reply:'And someone cut it.'},
      {caption:'THE MAP IS INCOMPLETE',narration:'One constellation remained hidden behind a veil of black glass. The traveller found a symbol beneath it: a hand closing around a light.',voice:'THE TRAVELLER',line:'The map does not show who broke the Source.',response:'THE LITTLE LIGHT',reply:'Then we will follow the thread until it does.'},
    ],
  },
  {
    act:'act-one',title:'The Unmade Bridge',subtitle:'Two pieces of a world reach for each other across the dark.',linkedLevel:'the-bridge',synopsis:'The little light discovers attraction and reconnects a path suspended over the void.',
    pages:[
      {caption:'THE GAP BETWEEN STONES',narration:'The observatory opened onto a chasm. On either side, broken pieces of a bridge hung in the air, frozen where the world had forgotten how to hold them.',voice:'THE TRAVELLER',line:'The old bridge was held by a field of attraction.',response:'THE LITTLE LIGHT',reply:'Can I make the pieces remember?'},
      {caption:'PULL, RELEASE, TRUST',narration:'The little light reached toward the nearest stone. It shuddered, then moved. The next piece followed, turning slowly until its edge met the first.',voice:'THE LITTLE LIGHT',line:'I can feel the shape of the gap.',response:'THE TRAVELLER',reply:'Do not force it. Give each piece room to find its place.'},
      {caption:'THE BRIDGE RETURNS',narration:'A final stone clicked into place. The bridge rang like a struck bell, and the sound travelled far beyond the chasm. Somewhere ahead, an enormous gate answered.',voice:'THE LITTLE LIGHT',line:'Something heard us.',response:'THE TRAVELLER',reply:'The first keeper is still waiting.'},
    ],
  },
  {
    act:'act-one',title:'The First Gate',subtitle:'The gate opens, but the world beyond is not what the traveller expected.',linkedLevel:'first-gate',synopsis:'A sequence of light mechanisms opens the path to the Forgotten Forest.',
    pages:[
      {caption:'THE FOUR SOCKETS',narration:'The gate rose higher than the sanctuary towers. Three sockets were dark, and the fourth held a small mark shaped like a leaf. The traveller recognised the carving from the lantern.',voice:'THE TRAVELLER',line:'This is the way to the forest keeper.',response:'THE LITTLE LIGHT',reply:'Why does it feel afraid?'},
      {caption:'THE GATE REMEMBERS',narration:'The fragments lifted from the traveller’s lantern and settled into the sockets. The stone doors parted just enough to reveal branches moving in a wind that did not reach the sanctuary.',voice:'THE LITTLE LIGHT',line:'I hear leaves. I hear a thousand tiny voices.',response:'THE TRAVELLER',reply:'The forest is dreaming. We must wake it gently.'},
      {caption:'BEYOND THE FIRST WORLD',narration:'At the threshold, the traveller looked back. The sanctuary lights were brighter now, but the sky above it remained empty. The little light crossed first, and green fireflies rose around it.',voice:'THE TRAVELLER',line:'Awakening was only the beginning.',response:'THE LITTLE LIGHT',reply:'Then let the next world remember.'},
    ],
  },
  {
    act:'act-two',title:'The Names Beneath the Leaves',subtitle:'The forest remembers the names that the universe forgot.',linkedLevel:'whispering-trees',synopsis:'The traveller and particle enter a forest whose trees hold memories in their roots.',
    pages:[
      {caption:'A FOREST WITHOUT WIND',narration:'The forest stood still. Leaves hung like painted glass, and roots crossed the paths like sleeping animals. Yet beneath the soil, a faint green pulse travelled from tree to tree.',voice:'THE LITTLE LIGHT',line:'They are not dead. They are waiting.',response:'THE TRAVELLER',reply:'Waiting for a name, perhaps.'},
      {caption:'THE ROOT ARCHIVE',narration:'Inside a hollow trunk, the little light found hundreds of names carved in rings of wood. Some were bright. Others had been scratched away, leaving pale scars.',voice:'THE LITTLE LIGHT',line:'Each ring is a life. Each name is a promise.',response:'THE TRAVELLER',reply:'The keeper protected them when the Source fell silent.'},
      {caption:'THE FIRST ROOT ANSWERS',narration:'The light spoke the name ELIAN. A root unfurled from the earth and opened a path toward the grove. Far away, something large shifted beneath the canopy.',voice:'THE FOREST',line:'One name returned. Many remain.',response:'THE LITTLE LIGHT',reply:'Then we will return them all.'},
    ],
  },
  {
    act:'act-two',title:'The Shape of an Echo',subtitle:'A melody can be a memory even when no one sings.',linkedLevel:'the-echo',synopsis:'The grove repeats an old sequence that reveals the name of the forest heart.',
    pages:[
      {caption:'THE HOLLOW GROVE',narration:'The traveller entered a circle of trees whose trunks formed a natural chamber. Each branch carried a glass seed. When the breeze moved, the seeds rang in a sequence of three soft notes.',voice:'THE TRAVELLER',line:'I have heard this song before.',response:'THE LITTLE LIGHT',reply:'Then let us hear it properly.'},
      {caption:'LISTEN TO THE PATTERN',narration:'The little light touched the first seed. A green note travelled through the roots. The second answered too early; the third remained dark. The melody broke, and the grove fell silent.',voice:'THE LITTLE LIGHT',line:'The echo is not a sound. It is a memory trying to finish.',response:'THE TRAVELLER',reply:'Wait for the roots to answer before you call again.'},
      {caption:'THE HEART HAS A NAME',narration:'When the final note sounded, every seed opened at once. The branches bent toward the north, revealing a path marked by an old name: THALEN, the guardian of the heart-tree.',voice:'THE TRAVELLER',line:'Thalen kept the forest alive.',response:'THE LITTLE LIGHT',reply:'Then we must find what remains of him.'},
    ],
  },
  {
    act:'act-two',title:'Above the Sleeping Canopy',subtitle:'Some paths only appear when the world is seen from above.',linkedLevel:'floating-islands',synopsis:'Floating islands reveal the first view of the ocean and the roots beneath the forest.',
    pages:[
      {caption:'THE CANOPY BREAKS',narration:'The trail climbed beyond the tallest branches. Above the leaves, islands drifted in a pale green sky, each carrying a piece of the forest floor.',voice:'THE LITTLE LIGHT',line:'The forest has a sky of its own.',response:'THE TRAVELLER',reply:'And a wound that reaches higher than its trees.'},
      {caption:'THE WIND BRIDGES',narration:'The little light followed ribbons of pollen from island to island. Beneath them, the roots formed a map so vast it looked like a second forest hanging upside down.',voice:'THE TRAVELLER',line:'Those roots reach toward the sea.',response:'THE LITTLE LIGHT',reply:'The forest and ocean were once connected.'},
      {caption:'A BLUE HORIZON',narration:'From the highest island, they saw a coastline far below. A blue glow pulsed beneath the water, answering the green light in the roots.',voice:'THE LITTLE LIGHT',line:'The next memory is under the waves.',response:'THE TRAVELLER',reply:'Then we have found our descent.'},
    ],
  },
  {
    act:'act-two',title:'The Guardian’s Seeds',subtitle:'The guardian has not forgotten. It is waiting for its pieces to return.',linkedLevel:'forest-guardian',synopsis:'A guardian’s lost seeds must be brought back to their ancient sockets.',
    pages:[
      {caption:'THE SLEEPING GUARDIAN',narration:'At the forest’s heart, a colossal figure lay beneath moss and blossoms. Its antlers had become branches, and its chest held an empty circle where a seed once glowed.',voice:'THE TRAVELLER',line:'Thalen. We have come to bring your light back.',response:'THE GUARDIAN',reply:'You bring a spark. I remember a thousand fires.'},
      {caption:'THREE SEEDS, THREE MEMORIES',narration:'The missing seeds were scattered through the grove. Each one held a different memory: a child planting a tree, a storm breaking, and a hand shielding a small flame.',voice:'THE LITTLE LIGHT',line:'They are not keys. They are pieces of his life.',response:'THE TRAVELLER',reply:'Return them with care. A memory is not a mechanism.'},
      {caption:'THE GUARDIAN STIRS',narration:'The final seed settled into the guardian’s chest. Moss slipped from its shoulders. One enormous eye opened, reflecting the little light as it had been before the silence.',voice:'THE GUARDIAN',line:'I remember the Source. I remember the sound beneath the sea.',response:'THE LITTLE LIGHT',reply:'Show us the way, Thalen.'},
    ],
  },
  {
    act:'act-two',title:'The Last Seed',subtitle:'The forest gives back a memory it has protected for centuries.',linkedLevel:'forest-heart',synopsis:'The heart-tree awakens and reveals the signal hidden beneath the sea.',
    pages:[
      {caption:'THE HEART-TREE',narration:'Thalen led them to a tree taller than the clouds. Its trunk was hollow, and inside it a final seed glowed behind a veil of roots.',voice:'THE GUARDIAN',line:'This seed carries the last thing the forest heard from the Source.',response:'THE LITTLE LIGHT',reply:'Why did you hide it?'},
      {caption:'THE MEMORY OF THE FALL',narration:'The seed opened. They saw the Source fracture, not from an attack, but from a choice made to stop a greater darkness from entering the worlds.',voice:'THE GUARDIAN',line:'The Source divided itself to protect us.',response:'THE TRAVELLER',reply:'Then the one who broke it may have been trying to save it.'},
      {caption:'THE SEA BELOW',narration:'The heart-tree sent a beam through its roots. Far beneath the coast, a submerged city answered with a column of blue light.',voice:'THE LITTLE LIGHT',line:'The forest has remembered its part.',response:'THE GUARDIAN',reply:'Go below. The ocean keeps the next truth.'},
    ],
  },
  {
    act:'act-three',title:'The City Under the Water',subtitle:'The ocean has kept the old buildings safe, but not their lights.',linkedLevel:'into-the-blue',synopsis:'The traveller descends into a submerged city with a different kind of gravity.',
    pages:[
      {caption:'THE DESCENT',narration:'A spiral stairway sank beneath the waves. The water parted around the little light, but the traveller felt every depth pressing against their chest.',voice:'THE TRAVELLER',line:'The sea was once a road between worlds.',response:'THE LITTLE LIGHT',reply:'Then let us follow the current.'},
      {caption:'A CITY IN BLUE GLASS',narration:'Towers stood beneath the surface, untouched by time. Fish moved through open windows. In the plazas, statues held empty lanterns toward the dark.',voice:'THE LITTLE LIGHT',line:'They were waiting for the same light.',response:'THE TRAVELLER',reply:'The Source connected even the things that never met.'},
      {caption:'THE ARCHIVE GATE',narration:'A door opened beneath a column of bubbles. Its lock had no keyhole, only a series of channels cut into the stone.',voice:'THE LITTLE LIGHT',line:'The water is showing us a pattern.',response:'THE TRAVELLER',reply:'Then read the current.'},
    ],
  },
  {
    act:'act-three',title:'The Language of Currents',subtitle:'Water carries messages that stone cannot keep.',linkedLevel:'the-current',synopsis:'Currents guide the particle through channels and reveal an underwater signal.',
    pages:[
      {caption:'THE RIVER THAT RUNS UPWARD',narration:'Inside the archive, water flowed against gravity. Tiny lights travelled within it, turning at each carved channel as if following a sentence.',voice:'THE LITTLE LIGHT',line:'The current is writing something.',response:'THE TRAVELLER',reply:'Then follow it without interrupting.'},
      {caption:'A MESSAGE IN THREE TURNS',narration:'The first turn led to a mural of the forest. The second showed the stars. The third revealed a shape like a hand holding a broken circle.',voice:'THE TRAVELLER',line:'That hand appears in the observatory map.',response:'THE LITTLE LIGHT',reply:'Someone has been leaving the same message in every world.'},
      {caption:'THE SIGNAL BELOW',narration:'The final current opened a chamber where a single beam of light trembled behind dark crystal. The city’s towers brightened, one after another.',voice:'THE LITTLE LIGHT',line:'The beam is trapped.',response:'THE TRAVELLER',reply:'Then we must give it a path.'},
    ],
  },
  {
    act:'act-three',title:'A Beam in the Dark',subtitle:'One small reflection can open an entire world.',linkedLevel:'light-below',synopsis:'The particle redirects a trapped beam through crystal mirrors.',
    pages:[
      {caption:'THE MIRROR CHAMBER',narration:'The beam struck a wall of black crystal and vanished. Around the chamber, mirrors stood at broken angles, each reflecting a different part of the sea.',voice:'THE TRAVELLER',line:'The light is still here. It has simply lost its direction.',response:'THE LITTLE LIGHT',reply:'I can carry it, but I cannot hold it alone.'},
      {caption:'TURN THE REFLECTION',narration:'The little light moved between the mirrors. A pale line bent across the room, touching one crystal, then another, until the path formed a ring.',voice:'THE LITTLE LIGHT',line:'A little change in angle. A whole new path.',response:'THE TRAVELLER',reply:'That is how connection works.'},
      {caption:'THE DEEP REMEMBERS',narration:'The ring filled with light. A voice rose from the crystal, older than the city itself, and called the traveller by a name they had forgotten.',voice:'UNKNOWN VOICE',line:'Mara. You came back.',response:'THE TRAVELLER',reply:'I… know that voice.'},
    ],
  },
  {
    act:'act-three',title:'Where Sound Cannot Reach',subtitle:'The deepest places are not empty. They are listening.',linkedLevel:'silent-depths',synopsis:'An old mechanism protected by the dark reveals the traveller’s lost past.',
    pages:[
      {caption:'THE SILENT TRENCH',narration:'Below the city, the ocean floor fell away into a trench where no sound travelled. The little light’s trail faded behind them, swallowed by the pressure.',voice:'THE LITTLE LIGHT',line:'I cannot hear you.',response:'THE TRAVELLER',reply:'Then watch my lantern. I will keep it close.'},
      {caption:'THE MEMORY OF MARA',narration:'A door opened to a chamber filled with empty lanterns. One bore the same four-circle mark, but its handle had been worn smooth by years of use.',voice:'UNKNOWN VOICE',line:'You carried the last light away from the Source.',response:'THE TRAVELLER',reply:'I thought I had abandoned it.'},
      {caption:'THE TRUTH IN THE DARK',narration:'The little light illuminated a mural: Mara standing beside a figure of light, while a shadow reached toward the Source from beyond the stars.',voice:'THE LITTLE LIGHT',line:'You did not break the connection. You helped it escape.',response:'THE TRAVELLER',reply:'Then I must remember what I was protecting.'},
    ],
  },
  {
    act:'act-three',title:'The Deep Core',subtitle:'The ocean remembers the shape of the Source.',linkedLevel:'deep-core',synopsis:'The Deep Core restores the signal and releases a map toward the stars.',
    pages:[
      {caption:'THE HEART BENEATH THE TRENCH',narration:'At the trench’s base, a sphere of crystal turned slowly above a black ocean floor. Inside it, the Source appeared as four lights held apart by a thin line.',voice:'THE LITTLE LIGHT',line:'It is still alive.',response:'THE TRAVELLER',reply:'Alive, but waiting for the worlds to answer.'},
      {caption:'MARA’S LAST MEMORY',narration:'Mara placed the empty lantern beside the crystal. A memory returned: the Source asking her to scatter its pieces so the shadow could not consume them all at once.',voice:'MARA',line:'I carried the first fragment away. I was told to forget the path.',response:'THE LITTLE LIGHT',reply:'You kept the promise even when you forgot it.'},
      {caption:'THE MAP TO BEYOND',narration:'The core sent a wave through the sea. Above them, the water opened into a column of stars. A path stretched upward toward a broken constellation.',voice:'MARA',line:'The last pieces are beyond the sky.',response:'THE LITTLE LIGHT',reply:'Then the final world is waiting.'},
    ],
  },
  {
    act:'act-four',title:'The Weight of Stars',subtitle:'At the edge of the universe, even falling becomes a choice.',linkedLevel:'into-space',synopsis:'The particle enters a region where gravity has changed.',
    pages:[
      {caption:'THE SKY WITHOUT A FLOOR',narration:'The stairway ended in open space. Islands of stone drifted around a dark planet, and the stars shone beneath as brightly as they did above.',voice:'THE LITTLE LIGHT',line:'Which way is up?',response:'MARA',reply:'Out here, you decide what up means.'},
      {caption:'THE PULL OF DISTANT THINGS',narration:'A fragment drifted too close to a gravity well and began to fall sideways. The little light reached for it, but the pull bent its trail into a spiral.',voice:'THE LITTLE LIGHT',line:'I can feel every direction at once.',response:'MARA',reply:'Choose one. The rest will follow.'},
      {caption:'A STAR REMEMBERS',narration:'The fragment settled into orbit. Inside it, a voice called from a place made of light and dust, asking whether the Source had finally been found.',voice:'THE LITTLE LIGHT',line:'Not yet. But we are close.',response:'THE STAR',reply:'Then bring the others. I have waited long enough.'},
    ],
  },
  {
    act:'act-four',title:'A World in Orbit',subtitle:'Every fragment is moving around something it cannot see.',linkedLevel:'orbit',synopsis:'Orbital structures reveal the route between broken celestial ruins.',
    pages:[
      {caption:'THE ORBITAL GARDEN',narration:'A ring of gardens circled a silent planet. Their roots grew through open air, held in place by a gravity field that pulsed like a heartbeat.',voice:'MARA',line:'The Source once kept these paths in balance.',response:'THE LITTLE LIGHT',reply:'Then each orbit is a memory of connection.'},
      {caption:'THE BROKEN ALIGNMENT',narration:'Three celestial rings had slipped out of line. Their shadows crossed, hiding the only safe passage through the field.',voice:'THE LITTLE LIGHT',line:'I can move the rings, but they resist one another.',response:'MARA',reply:'They were never meant to move alone.'},
      {caption:'THE ORBIT OPENS',narration:'When the rings aligned, a corridor of starlight appeared. At its end hung a constellation with one empty point shaped exactly like the little light.',voice:'THE LITTLE LIGHT',line:'That place is meant for me.',response:'MARA',reply:'Or for the memory you have not yet remembered.'},
    ],
  },
  {
    act:'act-four',title:'The Lost Constellation',subtitle:'The stars are not missing. They are waiting to be connected.',linkedLevel:'fragments',synopsis:'The particle gathers the constellation pieces and finds the final signal.',
    pages:[
      {caption:'STARS OUT OF PLACE',narration:'The constellation had broken into dozens of dim points. Some drifted close enough to touch; others were separated by vast stretches of dark.',voice:'THE LITTLE LIGHT',line:'They all recognise one another.',response:'MARA',reply:'Recognition is not enough. They must find their lines again.'},
      {caption:'DRAW THE LINES',narration:'The little light traced a path between the points. Each connection rang with a different note, until the sky became a quiet instrument.',voice:'THE LITTLE LIGHT',line:'I can hear the forest. I can hear the sea.',response:'MARA',reply:'And the sanctuary. All four worlds are answering.'},
      {caption:'THE FINAL POINT',narration:'The last star waited at the centre. When the little light approached, it showed a memory of the Source dividing itself and a shadow waiting just beyond the frame.',voice:'THE LITTLE LIGHT',line:'The shadow is still there.',response:'MARA',reply:'Then we must learn why it followed us.'},
    ],
  },
  {
    act:'act-four',title:'The Source’s Memory',subtitle:'The truth was never hidden in one place.',linkedLevel:'last-signal',synopsis:'The signal reveals the Source was scattered to protect the worlds from a deeper fracture.',
    pages:[
      {caption:'THE MEMORY CHAMBER',narration:'The constellation opened like an eye. Inside it, the Source appeared—not broken by an enemy, but dividing itself into four lights to seal a fracture beyond the universe.',voice:'THE SOURCE',line:'I did not leave you. I became many so that one darkness could not take all.',response:'MARA',reply:'I carried one piece away and called it a failure.'},
      {caption:'THE SHADOW’S NAME',narration:'The dark shape at the edge of the memory moved closer. It was not a creature. It was every connection severed and left without an answer.',voice:'THE LITTLE LIGHT',line:'It is made from what we refused to remember.',response:'THE SOURCE',reply:'It grows when a world chooses to stand alone.'},
      {caption:'THE CHOICE',narration:'The Source showed four lights, each waiting in its own world. They could be joined again, but only if the worlds agreed to carry one another’s memories.',voice:'MARA',line:'No single keeper can do this.',response:'THE LITTLE LIGHT',reply:'Then we ask every world to answer.'},
    ],
  },
  {
    act:'act-four',title:'The Last Connection',subtitle:'A light can be small and still change everything.',linkedLevel:'new-beginning',synopsis:'The particle brings the four world-lights together and chooses how the connection will return.',
    pages:[
      {caption:'THE FOUR LIGHTS RETURN',narration:'The sanctuary, forest, ocean and stars answered one another. Their lights travelled along the old paths, not as commands, but as invitations.',voice:'THE LITTLE LIGHT',line:'I can feel all of them. None is alone now.',response:'MARA',reply:'Then the Source can become whole without becoming the same.'},
      {caption:'THE SHADOW LETS GO',narration:'The shadow loosened. It did not vanish. It became a quiet space between the lights, a reminder that silence could return if they stopped listening.',voice:'THE SHADOW',line:'Will you leave room for me?',response:'THE LITTLE LIGHT',reply:'You are part of what happened. You do not have to be all that remains.'},
      {caption:'A NEW CONNECTION',narration:'The Source blossomed across the four worlds. Rivers remembered mountains, roots remembered rain, and stars found their places—not because they were forced together, but because they chose to answer.',voice:'MARA',line:'Will you stay with us?',response:'THE LITTLE LIGHT',reply:'I was never only one light. I was the space between you.'},
    ],
  },
]

const artByAct:Record<string,string[]> = {
  'Prologue':['/art/novel/prologue.svg','/art/novel/first-breath.svg','/art/novel/silence.svg','/art/worlds/awakening.svg','/art/relax/magnetic-field.svg'],
  'act-one':['/art/novel/first-breath.svg','/art/worlds/awakening.svg','/art/novel/prologue.svg','/art/relax/gravity-playground.svg','/art/relax/magnetic-field.svg'],
  'act-two':['/art/worlds/forest.svg','/art/relax/bloom.svg','/art/relax/particle-flow.svg','/art/relax/resonance-garden.svg','/art/relax/aurora-drift.svg'],
  'act-three':['/art/worlds/deep.svg','/art/relax/liquid-touch.svg','/art/relax/infinite-ripple.svg','/art/relax/particle-flow.svg','/art/relax/magnetic-field.svg'],
  'act-four':['/art/worlds/beyond.svg','/art/relax/universe.svg','/art/relax/gravity-playground.svg','/art/relax/aurora-drift.svg','/art/novel/silence.svg'],
}
const actLabel=(act:string)=>act==='act-one'?'Act I — Awakening':act==='act-two'?'Act II — Forgotten Forest':act==='act-three'?'Act III — The Deep':'Act IV — Beyond'

const buildChapterBlocks=(chapter:ChapterScript,index:number):StoryBlock[]=>{
  const art=artByAct[chapter.act]
  return chapter.pages.flatMap((page,pageIndex)=>{
    const a=art[(index+pageIndex)%art.length]
    const b=art[(index+pageIndex+1)%art.length]
    const c=art[(index+pageIndex+2)%art.length]
    const d=art[(index+pageIndex+3)%art.length]
    return [
      {type:'scene' as const,image:a,caption:page.caption,alt:page.caption.toLowerCase()+'. An illustrated scene from '+chapter.title,position:['center','35% center','68% center'][pageIndex]},
      {type:'narration' as const,text:page.narration,image:b,alt:'Story artwork for '+chapter.title,position:'58% center'},
      {type:'dialogue' as const,speaker:page.voice,text:page.line,tone:page.voice==='THE LITTLE LIGHT'?'thought' as const:'spoken' as const,image:c,alt:'Character scene from '+chapter.title,position:'72% center'},
      {type:'dialogue' as const,speaker:page.response,text:page.reply,tone:page.response==='THE LITTLE LIGHT'?'thought' as const:'spoken' as const,image:d,alt:'Character scene from '+chapter.title,position:'28% center'},
    ]
  })
}

const epilogue:StoryBlock[]=[
  {type:'scene',image:'/art/novel/ending.svg',caption:'A LIGHT THAT REMEMBERS',alt:'The four worlds shine together beneath a restored sky.'},
  {type:'narration',text:'When the last connection returned, the universe did not become the same place it had been before. It became a place that remembered losing its light—and understood what it meant to find it again.',image:'/art/worlds/beyond.svg'},
  {type:'dialogue',speaker:'MARA',text:'Will you stay?',tone:'spoken',image:'/art/worlds/awakening.svg'},
  {type:'dialogue',speaker:'THE LITTLE LIGHT',text:'I think I have always been on my way home.',tone:'thought',image:'/art/worlds/forest.svg'},
  {type:'scene',image:'/art/worlds/deep.svg',caption:'THE WORLD ANSWERS',alt:'The restored ocean glows with the memories of every world.'},
  {type:'narration',text:'In the forest, the names returned to the roots. Beneath the sea, the old city opened its windows. Across the stars, the constellation held its shape—not perfectly, but together.',image:'/art/relax/resonance-garden.svg'},
  {type:'dialogue',speaker:'MARA',text:'And if the silence comes again?',tone:'spoken',image:'/art/novel/prologue.svg'},
  {type:'dialogue',speaker:'THE LITTLE LIGHT',text:'Then we will answer one another.',tone:'thought',image:'/art/novel/ending.svg'},
  {type:'caption',text:'THE SOURCE WAS NEVER A PLACE. IT WAS A PROMISE.',image:'/art/novel/ending.svg'},
  {type:'scene',image:'/art/novel/ending.svg',caption:'THE END — AND THE BEGINNING',alt:'A new constellation shines above the four connected worlds.'},
]

export const STORY_CHAPTERS:StoryChapter[]=[
  {id:'prologue',act:'Prologue',title:'Before the Silence',subtitle:'A universe connected by millions of tiny lights.',readingMinutes:12,synopsis:'The Source disappears. Across the universe, every connection falls quiet.',blocks:opening.map((block,index)=>'image'in block&&block.image?block:{...block,image:artByAct.Prologue[index%artByAct.Prologue.length]} as StoryBlock)},
  ...chapterScripts.map((chapter,index)=>({
    id:'chapter-'+String(index+1).padStart(2,'0'),
    act:actLabel(chapter.act),title:chapter.title,subtitle:chapter.subtitle,linkedLevel:chapter.linkedLevel,
    readingMinutes:18,synopsis:chapter.synopsis,blocks:buildChapterBlocks(chapter,index),
  })),
  {id:'epilogue',act:'Epilogue',title:'A Light That Remembers',subtitle:'The universe begins again, not as it was, but as something new.',readingMinutes:8,synopsis:'The Source returns as a connection shared by every living light.',blocks:epilogue},
]
