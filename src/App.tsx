import { lazy, Suspense, useEffect, useState } from 'react'
import { gsap } from 'gsap'
import type { RelaxExperience } from './components/RelaxCanvas'
import { GAME_RECORD, RELAX_ENVIRONMENTS } from './content/platform'
import { STORY_CHAPTERS, type StoryBlock } from './content/story'
import { getLevel, getLevelsForWorld, LEVELS, WORLDS, type LevelDef } from './game/levelCatalog'
import type { GameInput } from './game/gameEngine'
import { startAdaptiveSoundscape, playEffect } from './game/audio'
import { useProgress } from './hooks/useProgress'

const GameCanvas=lazy(()=>import('./components/GameCanvas'))
const RelaxCanvas=lazy(()=>import('./components/RelaxCanvas'))

type Page = 'home'|'games'|'relax'|'collections'|'about'|'game-hub'|'worlds'|'levels'|'briefing'|'play'|'novel'|'trailer'|'relax-player'|'settings'
type GameRewards = { completion:number; optional:number; challenge:number; total:number }
const EMPTY_INPUT:GameInput={left:false,right:false,jump:false,charge:false,pulse:false,action:false,shield:false,gravity:false}
const WORLD_ART:Record<string,string>={awakening:'/art/generated/awakening-world.webp',forest:'/art/worlds/forest.svg',deep:'/art/worlds/deep.svg',beyond:'/art/worlds/beyond.svg'}
const WORLD_ACT:Record<string,string>={awakening:'Act I · Awakening',forest:'Act II · Forgotten Forest',deep:'Act III · The Deep',beyond:'Act IV · Beyond'}

function SceneImage({src,alt,className=''}:{src:string;alt:string;className?:string}){return <img className={'scene-image '+className} src={src} alt={alt} loading="lazy"/>}
function Stars({count}:{count:number}){return <span className="stars" aria-label={count+' fragments'}>{[0,1,2].map((n)=><i key={n} className={n<count?'earned':''}>✦</i>)}</span>}

export default function App(){
  const [page,setPage]=useState<Page>('home')
  const [selectedWorldId,setSelectedWorldId]=useState('awakening')
  const [selectedLevelId,setSelectedLevelId]=useState('first-light')
  const [playingLevelId,setPlayingLevelId]=useState<string|null>(null)
  const [revision,setRevision]=useState(0)
  const [paused,setPaused]=useState(false)
  const [rewards,setRewards]=useState<GameRewards|null>(null)
  const [gameInput,setGameInput]=useState<GameInput>(EMPTY_INPUT)
  const [gameInfo,setGameInfo]=useState({collected:0,deaths:0,energy:0,notice:'',exitReady:false,objective:'',areaName:''})
  const [selectedRelaxId,setSelectedRelaxId]=useState<RelaxExperience>('particle-pop')
  const [selectedChapterId,setSelectedChapterId]=useState('prologue')
  const [storyFont,setStoryFont]=useState(19)
  const [comicPage,setComicPage]=useState(0)
  const [storyBookmark,setStoryBookmark]=useState('prologue')
  const [favorites,setFavorites]=useState<string[]>([])
  const [ambientOn,setAmbientOn]=useState(false)
  const [effectsOn,setEffectsOn]=useState(true)
  const [hapticsOn,setHapticsOn]=useState(true)
  const [reducedMotion,setReducedMotion]=useState(false)
  const [settingsReady,setSettingsReady]=useState(false)
  const [isLandscape,setIsLandscape]=useState(typeof window!=='undefined'?window.innerWidth>window.innerHeight:true)
  const [isCoarsePointer,setIsCoarsePointer]=useState(false)
  const [mobileMenu,setMobileMenu]=useState(false)
  const {progress,setProgress}=useProgress()

  useEffect(()=>{
    const activeMain=document.querySelector<HTMLElement>('.humanize-app main')
    if(!activeMain||reducedMotion||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
    gsap.fromTo(activeMain,{autoAlpha:0,y:18,filter:'blur(5px)'},{autoAlpha:1,y:0,filter:'blur(0px)',duration:.56,ease:'power3.out',clearProps:'filter'})
    return ()=>gsap.killTweensOf(activeMain)
  },[page,reducedMotion])

  useEffect(()=>{
    if(page!=='novel'||reducedMotion||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const panels=gsap.utils.toArray<HTMLElement>('.comic-panel')
    if(!panels.length)return
    gsap.fromTo(panels,{autoAlpha:0,y:18,scale:.985},{autoAlpha:1,y:0,scale:1,duration:.42,stagger:.075,ease:'power3.out',clearProps:'transform'})
    return ()=>gsap.killTweensOf(panels)
  },[page,comicPage,selectedChapterId,reducedMotion])

  const selectedWorld=WORLDS.find(w=>w.id===selectedWorldId)??WORLDS[0]
  const selectedLevel=getLevel(selectedLevelId)??LEVELS[0]
  const playingLevel=playingLevelId?getLevel(playingLevelId):undefined
  const selectedRelax=RELAX_ENVIRONMENTS.find(x=>x.id===selectedRelaxId)??RELAX_ENVIRONMENTS[0]
  const selectedChapter=STORY_CHAPTERS.find(x=>x.id===selectedChapterId)??STORY_CHAPTERS[0]
  const completedCount=progress.completedLevels.length
  const journeyPercent=Math.round((completedCount/LEVELS.length)*100)
  const nextJourneyLevel=LEVELS.find(level=>!progress.completedLevels.includes(level.id))??LEVELS[LEVELS.length-1]
  const totalFragments=Object.values(progress.levelStars).reduce((sum,n)=>sum+n,0)
  const currentWorldIndex=WORLDS.findIndex(w=>w.id===selectedWorldId)
  const worldLevels=getLevelsForWorld(selectedWorldId)
  const chapterIndex=STORY_CHAPTERS.findIndex(ch=>ch.id===selectedChapterId)
  const chapterProgress=Math.round((Math.max(0,chapterIndex)+1)/STORY_CHAPTERS.length*100)
  const comicPanelsPerPage=4
  const comicPageCount=Math.max(1,Math.ceil(selectedChapter.blocks.length/comicPanelsPerPage))
  const comicPageBlocks=selectedChapter.blocks.slice(comicPage*comicPanelsPerPage,(comicPage+1)*comicPanelsPerPage)
  const comicBackdrop=selectedChapter.act.includes('Forest')?WORLD_ART.forest:selectedChapter.act.includes('Deep')?WORLD_ART.deep:selectedChapter.act.includes('Beyond')?WORLD_ART.beyond:WORLD_ART.awakening

  useEffect(()=>{
    try{
      const raw=localStorage.getItem('humanize-platform-settings-v1')
      if(raw){
        const saved=JSON.parse(raw) as {ambientOn?:boolean;effectsOn?:boolean;hapticsOn?:boolean;reducedMotion?:boolean;storyFont?:number}
        if(typeof saved.ambientOn==='boolean')setAmbientOn(saved.ambientOn)
        if(typeof saved.effectsOn==='boolean')setEffectsOn(saved.effectsOn)
        if(typeof saved.hapticsOn==='boolean')setHapticsOn(saved.hapticsOn)
        if(typeof saved.reducedMotion==='boolean')setReducedMotion(saved.reducedMotion)
        if(typeof saved.storyFont==='number')setStoryFont(Math.max(16,Math.min(25,saved.storyFont)))
      }
      const fav=localStorage.getItem('humanize-favourites-v1')
      if(fav){const parsed=JSON.parse(fav);if(Array.isArray(parsed))setFavorites(parsed.filter(x=>typeof x==='string'))}
      const bookmark=localStorage.getItem('humanize-story-bookmark-v1')
      if(bookmark)setStoryBookmark(bookmark)
    }catch{/* Ignore invalid local preferences. */}
    setSettingsReady(true)
  },[])
  useEffect(()=>{
    if(!settingsReady)return
    try{
      localStorage.setItem('humanize-platform-settings-v1',JSON.stringify({ambientOn,effectsOn,hapticsOn,reducedMotion,storyFont}))
      localStorage.setItem('humanize-favourites-v1',JSON.stringify(favorites))
      localStorage.setItem('humanize-story-bookmark-v1',storyBookmark)
    }catch{/* Preferences stay usable for this session. */}
  },[settingsReady,ambientOn,effectsOn,hapticsOn,reducedMotion,storyFont,favorites,storyBookmark])
  const ambienceKey=page==='relax-player'?selectedRelaxId:page==='play'&&playingLevel?playingLevel.worldId:page==='novel'?(selectedChapter.act.includes('Forest')?'forest':selectedChapter.act.includes('Deep')?'deep':selectedChapter.act.includes('Beyond')?'beyond':'awakening'):'home'
  useEffect(()=>{if(!ambientOn)return;return startAdaptiveSoundscape(ambienceKey)},[ambientOn,ambienceKey])
  useEffect(()=>{
    const onResize=()=>setIsLandscape(window.innerWidth>window.innerHeight)
    const onPointer=()=>setIsCoarsePointer(window.matchMedia('(pointer: coarse)').matches)
    window.addEventListener('resize',onResize)
    onPointer()
    return ()=>{window.removeEventListener('resize',onResize)}
  },[])

  const worldUnlocked=(index:number)=>{
    if(index===0)return true
    return getLevelsForWorld(WORLDS[index-1].id).every(level=>progress.completedLevels.includes(level.id))
  }
  const levelUnlocked=(level:LevelDef)=>{
    const worldIndex=WORLDS.findIndex(w=>w.id===level.worldId)
    if(!worldUnlocked(worldIndex))return false
    const ordered=getLevelsForWorld(level.worldId)
    const within=ordered.findIndex(x=>x.id===level.id)
    if(within===0)return worldIndex===0||worldUnlocked(worldIndex)
    return progress.completedLevels.includes(ordered[within-1]?.id??'')
  }

  const requestImmersive=async()=>{
    try{
      if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()
    }catch{/* Browser may not allow fullscreen; the immersive layout remains usable. */}
    try{
      const orientation=screen.orientation as ScreenOrientation & {lock?:(value:string)=>Promise<void>}
      if(orientation.lock)await orientation.lock('landscape')
    }catch{/* Orientation lock is not supported by every browser/device. */}
  }
  const leaveImmersive=async()=>{
    try{
      const orientation=screen.orientation as ScreenOrientation & {unlock?:()=>void}
      orientation.unlock?.()
      if(document.fullscreenElement)await document.exitFullscreen()
    }catch{/* Keep the page usable if the browser rejects the exit request. */}
  }
  const go=(next:Page)=>{setMobileMenu(false);setPage(next);if(effectsOn)playEffect('tap')}
  const openWorld=(id:string)=>{setSelectedWorldId(id);setPage('levels')}
  const openLevel=(id:string)=>{const level=getLevel(id);if(!level||!levelUnlocked(level))return;setSelectedLevelId(id);setPage('briefing')}
  const startLevel=async()=>{
    if(!selectedLevel)return
    setPlayingLevelId(selectedLevel.id);setPaused(false);setRewards(null);setRevision(v=>v+1)
    setGameInfo({collected:0,deaths:0,energy:0,notice:'',exitReady:false,objective:selectedLevel.objective,areaName:selectedLevel.areas?.[0]?.title??''})
    setGameInput(EMPTY_INPUT);setPage('play')
    await requestImmersive()
  }
  const completeLevel=(value:GameRewards)=>{setRewards(value);setPaused(false);setGameInput(EMPTY_INPUT)}
  const restartLevel=()=>{setRewards(null);setPaused(false);setRevision(v=>v+1);setGameInfo({collected:0,deaths:0,energy:0,notice:'',exitReady:false,objective:playingLevel?.objective??'',areaName:playingLevel?.areas?.[0]?.title??''});setGameInput(EMPTY_INPUT)}
  const claimRewards=async()=>{
    if(!playingLevel||!rewards)return
    const completed=progress.completedLevels.includes(playingLevel.id)?progress.completedLevels:[...progress.completedLevels,playingLevel.id]
    const levelStars={...progress.levelStars,[playingLevel.id]:Math.max(progress.levelStars[playingLevel.id]??0,rewards.total)}
    const unlocked=[...progress.unlockedCosmetics]
    const worldIndex=WORLDS.findIndex(w=>w.id===playingLevel.worldId)
    const earned=['forest-pollen','deep-current','stardust','source-light'][worldIndex]
    if(earned&&!unlocked.includes(earned))unlocked.push(earned)
    setProgress({...progress,completedLevels:completed,levelStars,lastLevel:playingLevel.id,unlockedCosmetics:unlocked})
    setRewards(null);setPaused(false);setPlayingLevelId(null);setGameInput(EMPTY_INPUT)
    setPage('levels');await leaveImmersive()
  }
  const openNovel=(id=storyBookmark)=>{setSelectedChapterId(id);setComicPage(0);setStoryBookmark(id);setPage('novel')}
  const selectComicIssue=(id:string)=>{setSelectedChapterId(id);setComicPage(0);setStoryBookmark(id);window.scrollTo({top:0,behavior:reducedMotion?'auto':'smooth'})}
  const changeComicIssue=(direction:number)=>{const next=Math.max(0,Math.min(STORY_CHAPTERS.length-1,chapterIndex+direction));selectComicIssue(STORY_CHAPTERS[next].id)}
  const moveComicPage=(direction:number)=>{setComicPage(value=>Math.max(0,Math.min(comicPageCount-1,value+direction)));window.scrollTo({top:0,behavior:reducedMotion?'auto':'smooth'})}
  const toggleFavourite=(id:string)=>{
    setFavorites(current=>current.includes(id)?current.filter(x=>x!==id):[...current,id])
    if(effectsOn)playEffect('collect')
  }
  const setControl=(key:keyof GameInput,value:boolean)=>{
    if(paused||rewards)return
    setGameInput(current=>({...current,[key]:value}))
    if(value&&hapticsOn&&typeof navigator!=='undefined'&&'vibrate'in navigator&&key==='jump')navigator.vibrate?.(8)
  }
  const mobileControl=(key:keyof GameInput,label:string,icon:string,kind='')=><button key={key} className={'touch-control '+kind} aria-label={label} onPointerDown={e=>{e.preventDefault();setControl(key,true)}} onPointerUp={()=>setControl(key,false)} onPointerCancel={()=>setControl(key,false)} onPointerLeave={()=>setControl(key,false)}><span>{icon}</span><small>{label}</small></button>
  const openRelax=async(id:string)=>{
    setSelectedRelaxId(id as RelaxExperience);setPage('relax-player');await requestImmersive()
  }
  const closeRelax=async()=>{setPage('relax');await leaveImmersive()}

  const nav=[['home','Home'],['games','Games'],['relax','Relaxation'],['collections','Collections'],['about','About']] as const
  const immersive=page==='play'||page==='relax-player'
  const mobileRotate=isCoarsePointer&&!isLandscape

  const renderComicPanel=(block:StoryBlock,index:number)=>{
    const panelNumber=String(comicPage*comicPanelsPerPage+index+1).padStart(2,'0')
    const artSrc=block.image??comicBackdrop
    const artStyle={objectPosition:block.position??'center'} as const
    const artwork=<img className="scene-image comic-panel-art" src={artSrc} alt={block.alt??''} loading="lazy" style={artStyle}/>
    if(block.type==='scene')return <figure className="comic-panel comic-art-panel" key={panelNumber}>
      {artwork}
      <span className="comic-panel-number">{panelNumber}</span>
      <figcaption className="comic-caption-stamp">{block.caption}</figcaption>
    </figure>
    if(block.type==='dialogue')return <article className={'comic-panel comic-dialogue-panel '+(block.tone==='thought'?'thought-panel':'speech-panel')} key={panelNumber}>
      {artwork}
      <span className="comic-panel-number">{panelNumber}</span>
      <div className="comic-character-mark" aria-hidden="true">{block.speaker.includes('LIGHT')?'✦':block.speaker.includes('TRAVELLER')||block.speaker==='MARA'?'◉':'◇'}</div>
      <div className="comic-speech-bubble">
        <span>{block.speaker}</span>
        <p>{block.text}</p>
      </div>
    </article>
    if(block.type==='caption')return <article className="comic-panel comic-transition-panel" key={panelNumber}>
      {artwork}
      <span className="comic-panel-number">{panelNumber}</span>
      <p>{block.text}</p>
      <span className="comic-speed-lines" aria-hidden="true"/>
    </article>
    return <article className="comic-panel comic-narration-panel" key={panelNumber}>
      {artwork}
      <span className="comic-panel-number">{panelNumber}</span>
      <div className="comic-narration-box">
        <span>NARRATION</span>
        <p>{block.text}</p>
      </div>
    </article>
  }

  return <div className={'humanize-app '+(immersive?'is-immersive':'')} data-reduced-motion={reducedMotion?'true':'false'}>
    {!immersive&&<header className="site-header">
      <button className="brand" onClick={()=>go('home')} aria-label="Humanize home"><span className="brand-orb"/><span className="brand-word">HUMANIZE</span><sup>™</sup></button>
      <nav className={'global-nav '+(mobileMenu?'open':'')} aria-label="Humanize navigation">
        {nav.map(([id,label])=><button key={id} className={page===id?'active':''} onClick={()=>go(id)}><span className="nav-icon" aria-hidden="true">{({home:'⌂',games:'◈',relax:'✺',collections:'♡',about:'ⓘ'} as Record<string,string>)[id]}</span><span>{label}</span></button>)}
      </nav>
      <div className="header-tools">
        <button className="sound-control" onClick={()=>setAmbientOn(v=>!v)} aria-label={ambientOn?'Mute ambient sound':'Enable ambient sound'} title="Ambient sound">{ambientOn?'♫':'♪'}</button>
        <button className="header-settings" onClick={()=>go('settings')} aria-label="Preferences" title="Preferences"><span className="header-avatar">✦</span></button>
        <button className="mobile-menu" onClick={()=>setMobileMenu(v=>!v)} aria-label="Toggle navigation">{mobileMenu?'×':'☰'}</button>
      </div>
    </header>}

    {page==='home'&&<main className="platform-home">
      <section className="global-hero" style={{backgroundImage:"linear-gradient(90deg,rgba(4,15,25,.88) 0%,rgba(4,15,25,.45) 45%,rgba(4,15,25,.12) 100%),url('/art/global-home.svg')"}}>
        <div className="hero-copy">
          <p className="eyebrow">A HUMANIZE WORLD · GAMES · STORIES · RELAXATION</p>
          <h1>A world beyond<br/><em>the ordinary.</em></h1>
          <p>Games, stories and quiet places to explore. Find an adventure, step into a comic, or make a little space to breathe.</p>
          <div className="hero-actions">
            <button className="button button-primary" onClick={()=>go('games')}>◈ &nbsp; Explore games <span>→</span></button>
            <button className="button button-glass" onClick={()=>go('relax')}>✺ &nbsp; Find your quiet <span>→</span></button>
          </div>
        </div>
        <div className="hero-credit">WORLDS TO EXPLORE · STORIES TO ENTER · SPACE TO BE</div>
      </section>

      <section className="platform-destinations" aria-label="Explore Humanize">
        <article className="destination destination-games">
          <SceneImage src={GAME_RECORD.keyArt} alt="The Lost Light ancient luminous sanctuary"/>
          <div><span className="eyebrow">FEATURED GAME</span><h3>The Lost Light</h3><p>A cinematic adventure across four connected worlds.</p><button className="text-action" onClick={()=>go('game-hub')}>Play adventure <span>→</span></button></div>
        </article>
        <article className="destination destination-comics">
          <SceneImage src="/art/novel/prologue.svg" alt="The Lost Light comic story artwork"/>
          <div><span className="eyebrow">ILLUSTRATED STORIES</span><h3>Comic Stories</h3><p>Follow rich illustrated journeys, one page at a time.</p><button className="text-action" onClick={()=>openNovel('prologue')}>Read comics <span>→</span></button></div>
        </article>
        <article className="destination destination-relax">
          <SceneImage src="/art/relax/resonance-garden.svg" alt="A glowing garden relaxation environment"/>
          <div><span className="eyebrow">RELAXATION</span><h3>Relaxation Worlds</h3><p>Ten interactive spaces to pause, breathe and reset.</p><button className="text-action" onClick={()=>go('relax')}>Explore worlds <span>→</span></button></div>
        </article>
      </section>

      <section className="home-dashboard-grid">
        <article className="home-dashboard-panel journey-panel">
          <header className="home-panel-heading"><div><span className="panel-symbol">✧</span><h2>Continue your journey</h2></div><button onClick={()=>go('worlds')}>View all <span>→</span></button></header>
          <div className="home-continue-card">
            <SceneImage src={WORLD_ART[nextJourneyLevel.worldId]} alt={nextJourneyLevel.title+' world artwork'}/>
            <div className="home-continue-copy">
              <span className="eyebrow">{nextJourneyLevel.worldId.toUpperCase()} · LEVEL {String(nextJourneyLevel.number).padStart(2,'0')}</span>
              <h3>{completedCount>=LEVELS.length?'The journey is complete':nextJourneyLevel.title}</h3>
              <p>{completedCount>=LEVELS.length?'Return to your favourite world and play again.':'Your next chapter is waiting in The Lost Light.'}</p>
              <div className="home-progress-row"><div className="home-progress-track"><i style={{width:journeyPercent+'%'}}/></div><b>{journeyPercent}% Complete</b></div>
            </div>
            <button className="home-continue-button" onClick={()=>completedCount>=LEVELS.length?openLevel(nextJourneyLevel.id):openLevel(nextJourneyLevel.id)}>{completedCount>=LEVELS.length?'Replay':'Continue'} <span>→</span></button>
          </div>
        </article>
        <article className="home-dashboard-panel worlds-panel">
          <header className="home-panel-heading"><div><span className="panel-symbol">♡</span><h2>Your Collections</h2></div><button onClick={()=>go('collections')}>View all <span>→</span></button></header>
          <div className="home-world-collection">
            {WORLDS.map((world,index)=>{
              const done=getLevelsForWorld(world.id).filter(level=>progress.completedLevels.includes(level.id)).length
              return <button key={world.id} className="home-world-card" disabled={!worldUnlocked(index)} onClick={()=>openWorld(world.id)}>
                <SceneImage src={WORLD_ART[world.id]} alt={world.name}/>
                <b>{world.name}</b>
                <small>{done}/10 restored</small>
              </button>
            })}
          </div>
        </article>
      </section>
    </main>}

    {page==='games'&&<main className="library-page">
      <section className="page-lead"><p className="eyebrow">THE HUMANIZE GAME LIBRARY</p><h1>Worlds worth<br/><em>getting lost in.</em></h1><p>Every game is its own world, with its own story, visual identity and way to play.</p></section>
      <article className="game-library-feature">
        <SceneImage src={GAME_RECORD.keyArt} alt="The Lost Light featured game art"/>
        <div className="game-feature-overlay"><span className="eyebrow">01 · FIRST AVAILABLE GAME</span><h2>The Lost Light</h2><p>{GAME_RECORD.synopsis}</p><div className="feature-meta"><span>4 WORLDS</span><span>40 LEVELS</span><span>COMIC BOOK</span></div><button className="button button-primary" onClick={()=>go('game-hub')}>Open game hub ↗</button></div>
      </article>
      <section className="upcoming-games"><div className="section-title"><p className="eyebrow">THE UNIVERSE WILL GROW</p><h2>More adventures<br/><em>will find their way here.</em></h2></div><div className="upcoming-row"><SceneImage src="/art/worlds/forest.svg" alt="A forest world concept"/><div><span className="eyebrow">FUTURE RELEASE</span><h3>Another world, someday.</h3><p>Future games will have their own game hubs, stories, trailers and collections. Nothing here is marked playable until it is ready.</p></div></div></section>
    </main>}

    {page==='game-hub'&&<main className="game-hub-page">
      <section className="game-hub-hero" style={{backgroundImage:"linear-gradient(90deg,rgba(4,16,26,.94),rgba(4,16,26,.57) 48%,rgba(4,16,26,.12)),url('/art/the-lost-light-keyart.svg')"}}>
        <button className="back-crumb" onClick={()=>go('games')}>← Games library</button>
        <p className="eyebrow">A HUMANIZE ORIGINAL GAME</p><h1>The Lost<br/><em>Light.</em></h1><p>{GAME_RECORD.synopsis}</p>
        <div className="feature-meta"><span>4 WORLDS</span><span>40 LEVELS</span><span>ONE CONTINUOUS STORY</span></div>
        <div className="hero-actions"><button className="button button-primary" onClick={()=>go('worlds')}>Play Adventure ↗</button><button className="button button-glass" onClick={()=>openNovel('prologue')}>Read the comic</button></div>
      </section>
      <section className="game-experiences">
        <p className="eyebrow">THREE WAYS INTO THE SAME STORY</p><h2>Choose your <em>journey.</em></h2>
        <div className="game-experience-grid">
          <button className="game-experience" onClick={()=>go('worlds')}><SceneImage src="/art/worlds/awakening.svg" alt="Awakening world"/><span>01 · PLAY</span><h3>Adventure</h3><p>Four worlds. Forty levels. Explore, solve and restore.</p><b>Enter the world →</b></button>
          <button className="game-experience" onClick={()=>openNovel('prologue')}><SceneImage src="/art/novel/prologue.svg" alt="Comic book opening"/><span>02 · READ</span><h3>Comic book</h3><p>The Lost Light story in sequential comic pages, speech bubbles, caption boxes and cinematic artwork.</p><b>Read the comic →</b></button>
          <button className="game-experience" onClick={()=>go('trailer')}><SceneImage src="/art/trailer-poster.svg" alt="The Lost Light cinematic poster"/><span>03 · WATCH</span><h3>Game trailer</h3><p>A cinematic introduction to the Source, the particle and the four worlds.</p><b>View trailer →</b></button>
        </div>
      </section>
      <section className="hub-world-strip"><div><p className="eyebrow">FOUR WORLDS · FORTY LEVELS</p><h2>A universe in <em>pieces.</em></h2></div><button className="text-action" onClick={()=>go('worlds')}>View world map ↗</button><div className="world-strip-grid">{WORLDS.map((world,i)=><button key={world.id} onClick={()=>openWorld(world.id)}><SceneImage src={WORLD_ART[world.id]} alt={world.name}/><span>WORLD 0{i+1}</span><b>{world.name}</b></button>)}</div></section>
    </main>}

    {page==='relax'&&<main className="relax-library-page">
      <section className="relax-library-hero" style={{backgroundImage:"linear-gradient(90deg,rgba(4,20,28,.9),rgba(4,20,28,.28)),url('/art/relax/infinite-ripple.svg')"}}><p className="eyebrow">TEN WORLDS · NO LEVELS · NO TIMER</p><h1>Find your <em>quiet.</em></h1><p>Ten independent environments. Each with its own atmosphere, interaction and adaptive ambient sound. Enter any one, whenever you wish.</p></section>
      <section className="relax-catalogue"><div className="section-title"><p className="eyebrow">CHOOSE AN ENVIRONMENT</p><h2>Stay for a <em>while.</em></h2></div><div className="relax-grid">{RELAX_ENVIRONMENTS.map((item,index)=><article className="relax-tile" key={item.id}><button className="relax-art-button" onClick={()=>void openRelax(item.id)}><SceneImage src={item.scene} alt={item.name}/><span className="relax-number">{String(index+1).padStart(2,'0')}</span><span className="relax-open">ENTER ↗</span></button><div className="relax-tile-meta"><span>{item.category}</span><button className="favourite-button" aria-label="Save favourite" onClick={()=>toggleFavourite(item.id)}>{favorites.includes(item.id)?'♥':'♡'}</button></div><h3>{item.name}</h3><p>{item.invitation}</p><button className="text-action" onClick={()=>void openRelax(item.id)}>Enter environment →</button></article>)}</div></section>
    </main>}

    {page==='collections'&&<main className="content-page collections-page"><section className="page-lead"><p className="eyebrow">YOUR HUMANIZE LIBRARY</p><h1>Things worth<br/><em>keeping.</em></h1><p>Favourite worlds, saved quiet places, story bookmarks and discoveries from your journey.</p></section><section className="collection-section"><h2>Favourites</h2>{favorites.length===0?<div className="empty-state"><p>Nothing saved yet.</p><span>Save a game, a Relax environment or a story moment to find it here.</span></div>:<div className="saved-grid">{favorites.map(id=>{const item=RELAX_ENVIRONMENTS.find(x=>x.id===id);return item?<button key={id} onClick={()=>void openRelax(id)}><SceneImage src={item.scene} alt={item.name}/><b>{item.name}</b></button>:null})}</div>}</section><section className="collection-section"><h2>Your journey</h2><div className="journey-stats"><div><b>{completedCount} / 40</b><span>Levels restored</span></div><div><b>{totalFragments}</b><span>Light fragments</span></div><div><b>{progress.unlockedCosmetics.length}</b><span>Particle styles</span></div></div></section><section className="collection-section"><h2>Comic bookmark</h2><div className="bookmark-row"><SceneImage src="/art/novel/prologue.svg" alt="The Lost Light comic artwork"/><div><span className="eyebrow">THE LOST LIGHT · COMIC BOOK</span><b>{STORY_CHAPTERS.find(x=>x.id===storyBookmark)?.title??'Before the Silence'}</b><span>Continue from the issue you saved.</span></div><button className="button button-primary" onClick={()=>openNovel(storyBookmark)}>Continue →</button></div></section></main>}

    {page==='about'&&<main className="content-page about-page"><section className="about-hero"><SceneImage src="/art/global-home.svg" alt="Humanize environment"/><div><p className="eyebrow">WHY HUMANIZE EXISTS</p><h1>A little space<br/><em>to feel human.</em></h1><p>Humanize is a home for interactive games, illustrated stories and quiet experiences. It is built around curiosity, atmosphere and the simple joy of discovering something beautiful.</p></div></section><section className="about-principles"><article><span>01</span><h2>Worlds to explore</h2><p>Games built around meaningful interaction, evolving abilities and environmental storytelling.</p></article><article><span>02</span><h2>Comics to enter</h2><p>Sequential illustrated stories told through framed panels, narration boxes and expressive character dialogue.</p></article><article><span>03</span><h2>Space to be quiet</h2><p>Relaxation environments with no scores, pressure or compulsory progression.</p></article></section><section className="about-credits"><p className="eyebrow">A LIVING CREATIVE PLATFORM</p><h2>More worlds will<br/><em>come in time.</em></h2><p>The Lost Light is the first game. Humanize is designed to grow around new games, stories and interactive spaces.</p></section></main>}

    {page==='worlds'&&<main className="content-page adventure-page"><button className="back-crumb" onClick={()=>go('game-hub')}>← The Lost Light</button><section className="page-lead"><p className="eyebrow">THE LOST LIGHT · {completedCount}/40 LEVELS RESTORED</p><h1>Four worlds.<br/><em>One lost light.</em></h1><p>Follow the connection from the forgotten sanctuary to the edge of the universe.</p></section><div className="world-map-list">{WORLDS.map((world,index)=>{const levels=getLevelsForWorld(world.id);const done=levels.filter(level=>progress.completedLevels.includes(level.id)).length;const unlocked=worldUnlocked(index);return <button className={'world-map-row world-'+world.id+' '+(unlocked?'':'locked')} key={world.id} onClick={()=>unlocked&&openWorld(world.id)} disabled={!unlocked}><SceneImage src={WORLD_ART[world.id]} alt={world.name}/><div><span className="eyebrow">WORLD 0{index+1} · LEVELS {String(index*10+1).padStart(2,'0')}–{String((index+1)*10).padStart(2,'0')}</span><h2>{world.name}</h2><p>{world.description}</p><span className="world-progress">{done} / 10 restored</span></div><span className="world-entry">{unlocked?'EXPLORE ↗':'LOCKED'}</span></button>})}</div></main>}

    {page==='levels'&&<main className={'content-page level-page world-page-'+selectedWorld.id}>
      <button className="back-crumb world-back-link" onClick={()=>go('worlds')}>← All worlds</button>
      <section className={'world-banner world-'+selectedWorld.id} style={{backgroundImage:"linear-gradient(90deg,rgba(4,15,24,.82),rgba(4,15,24,.30) 55%,rgba(4,15,24,.08)),linear-gradient(0deg,rgba(4,15,24,.74),transparent 42%),url('"+WORLD_ART[selectedWorld.id]+"')"}}>
        <div className="world-banner-topline"><span>WORLD {String(currentWorldIndex+1).padStart(2,'0')}</span><span>{WORLD_ACT[selectedWorld.id].toUpperCase()}</span><span>THE LOST LIGHT · ADVENTURE</span></div>
        <div className="world-banner-copy">
          <p className="eyebrow">A NEW CHAPTER BEGINS</p>
          <h1>{selectedWorld.name}</h1>
          <p>{selectedWorld.description}</p>
          <div className="world-banner-stats">
            <span><b>10</b> LEVELS</span>
            <span><b>{getLevelsForWorld(selectedWorld.id).filter(x=>progress.completedLevels.includes(x.id)).length}</b> RESTORED</span>
            <span><b>{Math.round(getLevelsForWorld(selectedWorld.id).filter(x=>progress.completedLevels.includes(x.id)).length/10*100)}%</b> EXPLORED</span>
          </div>
          <button className="world-banner-continue" onClick={()=>openLevel((worldLevels.find(level=>levelUnlocked(level))??worldLevels[0]).id)}>CONTINUE JOURNEY <span>→</span></button>
        </div>
        <div className="world-banner-emblem" aria-hidden="true"><span>✧</span><i>THE<br/>FIRST<br/>LIGHT</i></div>
      </section>
      <div className="level-map-heading world-level-heading">
        <div><p className="eyebrow">{WORLD_ACT[selectedWorld.id]} · TEN CHAPTERS</p><h2>Choose your <em>path.</em></h2></div>
        <span>FIRST PLAY · 5–9 MIN PER LEVEL</span>
      </div>
      <div className="level-map-grid">{worldLevels.map((level,index)=>{
        const unlocked=levelUnlocked(level);
        const done=progress.completedLevels.includes(level.id);
        const stars=progress.levelStars[level.id]??0;
        const col=index%4;
        const row=Math.floor(index/4);
        const artStyle=selectedWorld.id==='awakening'
          ? {backgroundImage:"linear-gradient(0deg,rgba(3,13,22,.78),rgba(3,13,22,.02) 72%),url('/art/generated/awakening-levels.webp')",backgroundSize:"100% 100%,400% 300%",backgroundPosition:"center,"+(col*100/3)+"% "+(row*50)+"%"}
          : {backgroundImage:"linear-gradient(0deg,rgba(3,13,22,.8),transparent 72%),url('"+WORLD_ART[selectedWorld.id]+"')",backgroundSize:"cover",backgroundPosition:"center"};
        return <button key={level.id} disabled={!unlocked} className={'level-node world-'+selectedWorld.id+' '+(done?'completed':'')+(!unlocked?' locked':'')} onClick={()=>openLevel(level.id)}>
          <div className="level-node-scene" style={artStyle}>
            <span className="level-node-index">{String(index+1).padStart(2,'0')}</span>
            <span className="level-node-status">{done?'✓':unlocked?'↗':'⌑'}</span>
            <div className="level-node-scene-title"><small>CHAPTER {String(index+1).padStart(2,'0')}</small><b>{level.title}</b></div>
          </div>
          <div className="level-node-details">
            <small>{level.targetMinutes??6}–{(level.targetMinutes??6)+1} MIN <i>·</i> {level.difficulty?'DIFFICULTY '+level.difficulty:'EXPLORATION'}</small>
            <Stars count={stars}/>
          </div>
        </button>
      })}</div>
    </main>}

    {page==='briefing'&&<main className="content-page briefing-page"><button className="back-crumb" onClick={()=>go('levels')}>← Back to {selectedWorld.name}</button><section className={'briefing-hero world-'+selectedWorld.id} style={{backgroundImage:"linear-gradient(90deg,rgba(4,14,22,.92),rgba(4,14,22,.42)),url('"+WORLD_ART[selectedWorld.id]+"')"}}><span className="eyebrow">{WORLD_ACT[selectedWorld.id]} · LEVEL {String(selectedLevel.number).padStart(2,'0')}</span><h1>{selectedLevel.title}</h1><p>{selectedLevel.story}</p></section><div className="briefing-columns"><section><p className="eyebrow">THE OBJECTIVE</p><h2>{selectedLevel.objective}</h2><p>{selectedLevel.tutorial}</p></section><aside><span className="eyebrow">YOUR FIRST JOURNEY</span><b>{selectedLevel.targetMinutes??6}–{(selectedLevel.targetMinutes??6)+1} minutes</b><span className="difficulty">DIFFICULTY {selectedLevel.difficulty??2}/5</span><button className="button button-primary" onClick={()=>void startLevel()}>Enter level ↗</button></aside></div></main>}

    {page==='play'&&playingLevel&&<main className="immersive-game">
      <div className="immersive-game-top"><button onClick={()=>{setPaused(true);setGameInput(EMPTY_INPUT)}}>Ⅱ <span>PAUSE</span></button><div><span>{selectedWorld.name.toUpperCase()} · LEVEL {String(playingLevel.number).padStart(2,'0')}{gameInfo.areaName?' · '+gameInfo.areaName.toUpperCase():''}</span><b>{playingLevel.title}</b></div><span>✧ {gameInfo.collected}/{playingLevel.fragments.length}</span></div>
      <div className="immersive-objective">{gameInfo.objective||playingLevel.objective}</div>
      <div className="game-stage-shell" style={{backgroundImage:"linear-gradient(rgba(4,15,23,.23),rgba(4,15,23,.46)),url('"+WORLD_ART[playingLevel.worldId]+"')"}}>
        <Suspense fallback={<div className="canvas-loading" role="status">Opening the world…</div>}><GameCanvas key={playingLevel.id+'-'+revision} level={playingLevel} input={gameInput} paused={paused} soundEffects={effectsOn} reducedMotion={reducedMotion} onUpdate={setGameInfo} onComplete={completeLevel}/></Suspense>
        {rewards&&<div className="game-result-overlay"><div className="game-result-card"><span className="eyebrow">A WORLD REMEMBERS</span><h2>{playingLevel.title}</h2><p>{playingLevel.after}</p><Stars count={rewards.total}/><b>+{rewards.total} light fragments</b><button className="button button-primary" onClick={()=>void claimRewards()}>Continue journey →</button><button className="quiet-button" onClick={restartLevel}>Replay level</button></div></div>}
        {paused&&!rewards&&<div className="game-pause-overlay"><div className="game-pause-card"><p className="eyebrow">TAKE YOUR TIME</p><h2>Paused.</h2><p>Your light is safe. Come back when you're ready.</p><button className="button button-primary" onClick={()=>setPaused(false)}>Resume</button><button className="quiet-button" onClick={restartLevel}>Restart level</button><button className="quiet-button" onClick={()=>{setPage('levels');setPlayingLevelId(null);setPaused(false);void leaveImmersive()}}>Return to level map</button></div></div>}
      </div>
      <div className="touch-controls"><div>{mobileControl('left','LEFT','←')}{mobileControl('right','RIGHT','→')}</div><div>{(playingLevel.areaGates?.length||playingLevel.switches.length>0)&&mobileControl('action','ACTION','◎')}{playingLevel.ability&&['pulse','multi'].includes(playingLevel.ability)&&mobileControl('pulse','PULSE','✧')}{playingLevel.ability&&['attraction','multi'].includes(playingLevel.ability)&&mobileControl('charge','HOLD','◉')}{playingLevel.ability&&['gravity','multi'].includes(playingLevel.ability)&&mobileControl('gravity','GRAVITY','↕')}{playingLevel.ability&&['shield','multi'].includes(playingLevel.ability)&&mobileControl('shield','SHIELD','◇')}{mobileControl('jump','JUMP','↑','jump-control')}</div></div>
      {mobileRotate&&<div className="rotate-device-overlay"><span>↻</span><h2>Turn your device sideways</h2><p>The Lost Light is designed to be played in landscape.</p><button onClick={()=>setIsLandscape(true)}>Continue anyway</button></div>}
    </main>}

    {page==='novel'&&<main className="comic-reader-page">
      <div className="comic-breadcrumb"><button onClick={()=>go('games')}>Games</button><span>›</span><button onClick={()=>go('game-hub')}>The Lost Light</button><span>›</span><b>Illustrated Comic</b></div>
      <div className="comic-layout">
        <aside className="comic-game-rail">
          <div className="comic-game-cover"><SceneImage src="/art/the-lost-light-keyart.svg" alt="The Lost Light cover artwork"/><div><span>HUMANIZE ORIGINAL</span><b>THE<br/>LOST LIGHT</b></div></div>
          <nav className="comic-game-nav" aria-label="The Lost Light navigation">
            <button onClick={()=>go('game-hub')}><span>⌂</span> Overview</button>
            <button onClick={()=>go('worlds')}><span>▷</span> Play Adventure</button>
            <button className="active"><span>▣</span> Illustrated Comic</button>
            <button onClick={()=>go('trailer')}><span>▻</span> Trailer</button>
            <button onClick={()=>go('collections')}><span>♧</span> Collections</button>
          </nav>
          <div className="comic-rail-progress"><span>STORY PROGRESS</span><b>{chapterProgress}%</b><div><i style={{width:chapterProgress+'%'}}/></div><button onClick={()=>setStoryBookmark(selectedChapterId)}>♧ &nbsp; Bookmark issue</button></div>
        </aside>

        <aside className="comic-issue-rail">
          <div className="comic-issue-heading-small"><span className="eyebrow">THE LOST LIGHT</span><h2>Illustrated Comic</h2></div>
          <div className="comic-issue-tabs"><span className="active">Volumes</span><span>Chapters</span></div>
          <div className="comic-issue-list">{STORY_CHAPTERS.map((chapter,index)=><button key={chapter.id} className={selectedChapterId===chapter.id?'active':''} onClick={()=>selectComicIssue(chapter.id)}>
            <span>ISSUE {String(index+1).padStart(2,'0')} · {chapter.act.replace(' — ',' / ').toUpperCase()}</span>
            <b>{chapter.title}</b>
          </button>)}</div>
          <div className="comic-bookmark-state"><span>READING PROGRESS</span><b>{chapterProgress}%</b><div><i style={{width:chapterProgress+'%'}}/></div></div>
        </aside>

        <section className="comic-reading-stage">
          <header className="comic-issue-heading">
            <div className="comic-publisher-line"><span>VOLUME {Math.floor(chapterIndex/5)+1}</span><span>CHAPTER {chapterIndex+1}</span><span>ISSUE {String(chapterIndex+1).padStart(2,'0')}</span></div>
            <div className="comic-heading-copy"><p className="eyebrow">{selectedChapter.act.toUpperCase()}</p><h1>{selectedChapter.title}</h1><p>{selectedChapter.subtitle}</p></div>
            <div className="comic-header-controls"><button disabled={chapterIndex===0&&comicPage===0} onClick={()=>comicPage>0?moveComicPage(-1):changeComicIssue(-1)} aria-label="Previous page">‹</button><span>{comicPage+1} / {comicPageCount}</span><button disabled={chapterIndex===STORY_CHAPTERS.length-1&&comicPage===comicPageCount-1} onClick={()=>comicPage<comicPageCount-1?moveComicPage(1):changeComicIssue(1)} aria-label="Next page">›</button></div>
          </header>
          <div className="comic-paper">
            <div className="comic-page-meta"><span>THE LOST LIGHT · {selectedChapter.title.toUpperCase()}</span><span>PAGE {String(comicPage+1).padStart(2,'0')} / {String(comicPageCount).padStart(2,'0')}</span></div>
            <div className="comic-panels-grid" style={{fontSize:storyFont}}>
              {comicPageBlocks.map((block,index)=>renderComicPanel(block,index))}
            </div>
            <div className="comic-page-footer"><span>HUMANIZE COMICS</span><b>{String(comicPage+1).padStart(2,'0')}</b><span>THE LOST LIGHT</span></div>
          </div>
          <div className="comic-navigation" aria-label="Comic page navigation">
            <button className="comic-nav-button" disabled={chapterIndex===0&&comicPage===0} onClick={()=>comicPage>0?moveComicPage(-1):changeComicIssue(-1)}>← PREVIOUS</button>
            <div className="comic-page-dots" aria-label={'Page '+(comicPage+1)+' of '+comicPageCount}>{Array.from({length:comicPageCount},(_,index)=><button key={index} aria-label={'Go to page '+(index+1)} className={comicPage===index?'active':''} onClick={()=>setComicPage(index)}/>)}</div>
            <span className="comic-page-counter">PAGE {comicPage+1} OF {comicPageCount}</span>
            <button className="comic-nav-button next" onClick={()=>comicPage<comicPageCount-1?moveComicPage(1):changeComicIssue(1)} disabled={chapterIndex===STORY_CHAPTERS.length-1&&comicPage===comicPageCount-1}>{comicPage===comicPageCount-1?'NEXT ISSUE →':'NEXT PAGE →'}</button>
          </div>
          <div className="comic-reading-tools">
            <label>TEXT SIZE <input type="range" min="16" max="25" value={storyFont} onChange={e=>setStoryFont(Number(e.target.value))}/></label>
            <button onClick={()=>setStoryBookmark(selectedChapterId)}>☆ SAVE ISSUE</button>
          </div>
        </section>

        <aside className="comic-details-rail">
          <div className="comic-detail-art"><SceneImage src={selectedChapter.blocks[0]?.image??comicBackdrop} alt={selectedChapter.title+' artwork'}/></div>
          <span className="eyebrow">CHAPTER {chapterIndex+1}</span>
          <h2>{selectedChapter.title}</h2>
          <p>{selectedChapter.synopsis}</p>
          <div className="comic-detail-stats"><span>▤ &nbsp; {comicPageCount} pages · {selectedChapter.blocks.length} panels</span><span>◷ &nbsp; ~{selectedChapter.readingMinutes} min read</span><span>✦ &nbsp; Story · Adventure · Mystery</span></div>
          <button className="comic-details-continue" onClick={()=>comicPage<comicPageCount-1?moveComicPage(1):changeComicIssue(1)}>Continue Reading <span>›</span></button>
          <div className="comic-page-thumbnails">
            <h3>Chapter Pages</h3>
            <div>{Array.from({length:comicPageCount},(_,pageIndex)=>{
              const thumbBlock=selectedChapter.blocks[pageIndex*comicPanelsPerPage]
              const thumbArt=thumbBlock?.type==='scene'?thumbBlock.image:comicBackdrop
              return <button key={pageIndex} className={comicPage===pageIndex?'active':''} onClick={()=>setComicPage(pageIndex)}>
                <SceneImage src={thumbArt} alt={'Page '+(pageIndex+1)}/>
                <span>{pageIndex+1}</span>
              </button>
            })}</div>
          </div>
        </aside>
      </div>
    </main>}

    {page==='trailer'&&<main className="trailer-page"><button className="back-crumb" onClick={()=>go('game-hub')}>← The Lost Light</button><section className="trailer-frame"><SceneImage src="/art/trailer-poster.svg" alt="The Lost Light cinematic trailer poster"/><div className="trailer-title"><span className="eyebrow">A HUMANIZE ORIGINAL GAME</span><h1>THE LOST LIGHT</h1><p>One particle. Four worlds. One journey.</p><span className="trailer-status">CINEMATIC TRAILER · FOOTAGE IN PRODUCTION</span></div></section><section className="trailer-storyboard"><p className="eyebrow">THE TRAILER JOURNEY</p><h2>From the first breath<br/><em>to a new beginning.</em></h2><div>{WORLDS.map((world,index)=><article key={world.id}><SceneImage src={WORLD_ART[world.id]} alt={world.name}/><span>SCENE 0{index+1}</span><b>{world.name}</b><p>{['A light wakes beneath ancient stone.','The forest remembers what was lost.','The ocean carries the signal upward.','The stars begin to connect again.'][index]}</p></article>)}</div><p className="production-note">The promotional video player is reserved here. Original gameplay capture and the final sound design mix are still required before a real video can be published.</p></section></main>}

    {page==='relax-player'&&<main className="relax-immersive" style={{backgroundImage:"linear-gradient(rgba(4,16,25,.15),rgba(4,16,25,.4)),url('"+selectedRelax.scene+"')"}}><img className="relax-scene-underlay" src={selectedRelax.scene} alt=""/><div className="relax-immersive-head"><button onClick={()=>void closeRelax()}>← EXIT</button><div><span>HUMANIZE · RELAXATION</span><b>{selectedRelax.name}</b></div><button onClick={()=>setAmbientOn(v=>!v)}>{ambientOn?'♫ SOUND ON':'♪ SOUND OFF'}</button></div><div className="relax-scene-hint"><span>{selectedRelax.invitation}</span><small>{selectedRelax.interaction}</small></div><div className="relax-interaction-canvas"><Suspense fallback={<div className="canvas-loading" role="status">Preparing a quiet space…</div>}><RelaxCanvas experience={selectedRelax.id as RelaxExperience} density={1} soundEffects={effectsOn}/></Suspense></div>{mobileRotate&&<div className="rotate-device-overlay"><span>↻</span><h2>Turn your device sideways</h2><p>Relaxation is designed to fill your screen in landscape.</p><button onClick={()=>setIsLandscape(true)}>Continue anyway</button></div>}</main>}

    {page==='settings'&&<main className="content-page settings-page"><button className="back-crumb" onClick={()=>go('home')}>← Home</button><section className="page-lead"><p className="eyebrow">HUMANIZE PREFERENCES</p><h1>Make the space<br/><em>your own.</em></h1></section><div className="settings-list"><label><span><b>Ambient soundscapes</b><small>Adaptive environmental sound across Humanize.</small></span><input type="checkbox" checked={ambientOn} onChange={e=>setAmbientOn(e.target.checked)}/></label><label><span><b>Interaction sound effects</b><small>Soft movement, discovery and interface feedback.</small></span><input type="checkbox" checked={effectsOn} onChange={e=>setEffectsOn(e.target.checked)}/></label><label><span><b>Haptic feedback</b><small>Subtle response on supported mobile devices.</small></span><input type="checkbox" checked={hapticsOn} onChange={e=>setHapticsOn(e.target.checked)}/></label><label><span><b>Reduce motion</b><small>Reduce non-essential animation and scene movement.</small></span><input type="checkbox" checked={reducedMotion} onChange={e=>setReducedMotion(e.target.checked)}/></label></div></main>}

    {!immersive&&<footer className="site-footer">
      <div className="footer-brand"><span className="brand-orb"/>HUMANIZE</div>
      <span className="footer-motto">Games · Stories · Relaxation</span>
      <div className="footer-company"><b>BrookFern Labs</b><a href="mailto:brookfern7@gmail.com">brookfern7@gmail.com</a></div>
      <div className="footer-links"><button onClick={()=>go('about')}>About</button><button onClick={()=>go('settings')}>Preferences</button></div>
    </footer>}
  </div>
}
