export type StoryBlock =
  | { type:'narration'; text:string }
  | { type:'dialogue'; speaker:string; text:string; tone?:'thought'|'spoken' }
  | { type:'caption'; text:string }
  | { type:'scene'; image:string; caption:string; alt:string }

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

const opening:StoryBlock[] = [
  { type:'scene', image:'/art/novel/prologue.svg', caption:'BEFORE THE SILENCE', alt:'A vast ancient sanctuary under a night sky. A tiny blue light floats above worn stone steps.' },
  { type:'narration', text:'Before darkness, there was a universe connected by millions of tiny lights. They lived in the roots of old forests, in the deep places beneath the sea, in the dust between distant stars. Every light carried a memory. Together, they made the world breathe.' },
  { type:'narration', text:'At the centre of everything stood the Source. It was not a sun, nor a throne, nor a creature that could be named. It was the quiet connection between one living thing and another. When the Source shone, rivers remembered the mountains. Trees remembered the rain. The stars remembered their places.' },
  { type:'narration', text:'Then, without warning, the connection broke.' },
  { type:'scene', image:'/art/novel/silence.svg', caption:'THE MOMENT THE LIGHT WENT OUT', alt:'An ancient city falling into deep blue darkness as its lights separate and drift away.' },
  { type:'narration', text:'There was no great explosion. No final cry. One light simply stopped answering another. The constellations loosened. The oceans grew still. In the forests, leaves folded inward as if listening for a voice that would not return.' },
  { type:'narration', text:'The Source disappeared, and the universe began to forget itself.' },
  { type:'narration', text:'A long time passed. Perhaps a hundred years. Perhaps a thousand. Time had become difficult to measure in a world where even the stars had lost their rhythm.' },
  { type:'caption', text:'SOMEWHERE, BENEATH THE STONES OF AN OLD SANCTUARY…' },
  { type:'scene', image:'/art/novel/first-breath.svg', caption:'A LITTLE LIGHT WAKES', alt:'A small luminous particle floating in an overgrown stone chamber.' },
  { type:'narration', text:'Something moved beneath the dust.' },
  { type:'narration', text:'At first it was no brighter than a distant star. A pale point of blue-white light trembled above the cracked floor. It had no name, no map, and no memory of the place where it had begun.' },
  { type:'dialogue', speaker:'THE LITTLE LIGHT', text:'Where… am I?', tone:'thought' },
  { type:'narration', text:'The words were not spoken aloud. They appeared inside the glow, like a thought that had waited a very long time to exist.' },
  { type:'narration', text:'The sanctuary answered with silence. Water dripped somewhere beyond the broken columns. Small green leaves grew between the stones. At the far end of the chamber, a stairway disappeared into the dark.' },
  { type:'dialogue', speaker:'THE LITTLE LIGHT', text:'Is anyone here?', tone:'thought' },
  { type:'narration', text:'A soft glimmer appeared on the first step. Then another, several stones farther away. They were not stars. They were fragments, small and dim, each carrying the faintest echo of a memory.' },
  { type:'narration', text:'The little light drifted closer. Its glow stretched behind it in a delicate trail. For a moment, the fragments brightened. The old stones answered with a low vibration.' },
  { type:'dialogue', speaker:'UNKNOWN VOICE', text:'You have been away for a very long time.', tone:'spoken' },
  { type:'narration', text:'The light turned. A figure stood beneath the broken archway. A traveller, wrapped in a weather-worn cloak, watched the floating glow without moving. Their face was hidden by the shadow of the hood, but one hand held a small lantern that no longer had a flame.' },
  { type:'dialogue', speaker:'THE LITTLE LIGHT', text:'Do you know me?', tone:'thought' },
  { type:'dialogue', speaker:'THE TRAVELLER', text:'No. But I remember what you are.', tone:'spoken' },
  { type:'narration', text:'The traveller lowered the empty lantern. On its metal frame was a mark shaped like four joined circles. The same mark glimmered faintly beneath the light.' },
  { type:'dialogue', speaker:'THE TRAVELLER', text:'The worlds are falling apart. The Source is gone. And every path that once led home has gone dark.', tone:'spoken' },
  { type:'dialogue', speaker:'THE LITTLE LIGHT', text:'Can it be found?', tone:'thought' },
  { type:'dialogue', speaker:'THE TRAVELLER', text:'I do not know. But the old gate still remembers the way out.', tone:'spoken' },
  { type:'narration', text:'Beyond the traveller, the stairway climbed into the ruins. A blue glimmer pulsed at its summit. The little light moved forward. Behind it, the dust rose from the stones, and the first particle trail of the new world appeared.' },
  { type:'caption', text:'THE JOURNEY BEGINS' },
]

const chapterSeeds = [
  ['act-one','The First Breath','The sanctuary wakes around a light that cannot remember itself.','first-light','The little particle meets a traveller in the old sanctuary and discovers the first fragments.'],
  ['act-one','The Voice in the Wall','Some memories survive inside the oldest stones.','follow-me','A voice hidden inside the ruins follows the particle through a broken passage.'],
  ['act-one','A Map of Missing Things','The observatory holds a map made from memories.','lost-pieces','The particle explores a ruined observatory and learns that the Source was connected to every world.'],
  ['act-one','The Unmade Bridge','Two pieces of a world reach for each other across the dark.','the-bridge','The particle discovers attraction and reconnects a path suspended over the void.'],
  ['act-one','The First Gate','The gate opens, but the world beyond is not what the traveller expected.','first-gate','A sequence of light mechanisms opens the path to the Forgotten Forest.'],
  ['act-two','The Names Beneath the Leaves','The forest remembers the names that the universe forgot.','whispering-trees','The traveller and particle enter a forest whose trees hold memories in their roots.'],
  ['act-two','The Shape of an Echo','A melody can be a memory even when no one sings.','the-echo','The grove repeats an old sequence that reveals the name of the forest heart.'],
  ['act-two','Above the Sleeping Canopy','Some paths only appear when the world is seen from above.','floating-islands','The particle crosses islands above the canopy and finds the first view of the ocean below.'],
  ['act-two','The Guardian’s Seeds','The guardian has not forgotten. It is waiting for its pieces to return.','forest-guardian',"A guardian's lost seeds must be brought back to their sockets."],
  ['act-two','The Last Seed','The forest gives back a memory it has protected for centuries.','forest-heart','The heart-tree awakens and reveals the signal hidden beneath the sea.'],
  ['act-three','The City Under the Water','The ocean has kept the old buildings safe, but not their lights.','into-the-blue','The traveller descends into a submerged city with a different kind of gravity.'],
  ['act-three','The Language of Currents','Water carries messages that stone cannot keep.','the-current','Currents guide the particle through channels and reveal an underwater signal.'],
  ['act-three','A Beam in the Dark','One small reflection can open an entire world.','light-below','The particle redirects a trapped beam through crystal mirrors.'],
  ['act-three','Where Sound Cannot Reach','The deepest places are not empty. They are listening.','silent-depths','The traveller discovers an old mechanism protected by the dark.'],
  ['act-three','The Deep Core','The ocean remembers the shape of the Source.','deep-core','The Deep Core restores the signal and releases a map toward the stars.'],
  ['act-four','The Weight of Stars','At the edge of the universe, even falling becomes a choice.','into-space','The particle enters a region where gravity has changed.'],
  ['act-four','A World in Orbit','Every fragment is moving around something it cannot see.','orbit','Orbital structures reveal the route between broken celestial ruins.'],
  ['act-four','The Lost Constellation','The stars are not missing. They are waiting to be connected.','fragments','The particle gathers the constellation pieces and finds the final signal.'],
  ['act-four','The Source’s Memory','The truth was never hidden in one place.','last-signal','The signal reveals the Source was scattered to protect the worlds from a deeper fracture.'],
  ['act-four','The Last Connection','A light can be small and still change everything.','new-beginning','The particle brings the four world-lights together and chooses how the connection will return.'],
]

export const STORY_CHAPTERS: StoryChapter[] = [
  { id:'prologue', act:'Prologue', title:'Before the Silence', subtitle:'A universe connected by millions of tiny lights.', readingMinutes:12, synopsis:'The Source disappears. Across the universe, every connection falls quiet.', blocks:opening },
  ...chapterSeeds.map(([act,title,subtitle,linkedLevel,synopsis], index) => ({
    id:'chapter-'+String(index+1).padStart(2,'0'),
    act:act === 'act-one' ? 'Act I — Awakening' : act === 'act-two' ? 'Act II — Forgotten Forest' : act === 'act-three' ? 'Act III — The Deep' : 'Act IV — Beyond',
    title, subtitle, linkedLevel, readingMinutes:14 + (index%3)*2, synopsis,
    blocks:[
      {type:'scene' as const,image:index<5?'/art/worlds/awakening.svg':index<10?'/art/worlds/forest.svg':index<15?'/art/worlds/deep.svg':'/art/worlds/beyond.svg',caption:title.toUpperCase(),alt:subtitle},
      {type:'narration' as const,text:synopsis+' The world around the little light changes as an old memory begins to return.'},
      {type:'dialogue' as const,speaker:'THE LITTLE LIGHT',text:'I can feel something here. It is familiar, but I cannot remember why.',tone:'thought' as const},
      {type:'dialogue' as const,speaker:'THE TRAVELLER',text:'Then do not force the memory. Let the world show you what it kept.',tone:'spoken' as const},
      {type:'narration' as const,text:'They moved deeper into the place. The air carried the smell of wet stone and old leaves. Somewhere beyond the next turn, a light answered their own.'},
      {type:'caption' as const,text:'THE MEMORY IS NOT LOST. IT IS WAITING.'},
    ],
  })),
  { id:'epilogue', act:'Epilogue', title:'A Light That Remembers', subtitle:'The universe begins again, not as it was, but as something new.', readingMinutes:10, synopsis:'The Source returns as a connection shared by every living light.', blocks:[
    {type:'scene',image:'/art/novel/ending.svg',caption:'A NEW BEGINNING',alt:'The restored universe glows across the four worlds.'},
    {type:'narration',text:'When the last connection returned, the universe did not become the same place it had been before. It became a place that remembered losing its light—and understood what it meant to find it again.'},
    {type:'dialogue',speaker:'THE TRAVELLER',text:'Will you stay?',tone:'spoken'},
    {type:'dialogue',speaker:'THE LITTLE LIGHT',text:'I think I have always been on my way home.',tone:'thought'},
  ]},
]
