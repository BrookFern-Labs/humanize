import { useEffect, useMemo, useRef, useState } from 'react'
import ParticleCanvas from './components/ParticleCanvas'
import RelaxCanvas, { type RelaxExperience } from './components/RelaxCanvas'
import GameCanvas from './components/GameCanvas'
import { LEVELS, WORLDS, getLevel, getLevelsForWorld, type LevelDef } from './game/levelCatalog'
import type { GameInput } from './game/gameEngine'
import { useProgress } from './hooks/useProgress'
import { startAmbientSound } from './game/audio'

type Screen='home'|'relax'|'adventure'|'collection'|'settings'
type Rewards={completion:number;optional:number;challenge:number;total:number}
const EMPTY_INPUT:GameInput={left:false,right:false,jump:false,charge:false,pulse:false,action:false,shield:false,gravity:false}

const experiences:{id:RelaxExperience;name:string;description:string;interaction:string;icon:string;detail:string}[]=[
  {id:'particle-pop',name:'Particle Pop',description:'A touch, a thousand little sparks.',interaction:'Tap or hold',icon:'✺',detail:'Tap anywhere and watch the particles burst, scatter and find their way back.'},
  {id:'magnetic-field',name:'Magnetic Field',description:'Feel the invisible pull between things.',interaction:'Move your finger',icon:'◉',detail:'Move through the field to attract nearby particles and draw them into your orbit.'},
  {id:'liquid-touch',name:'Liquid Touch',description:'A world that moves like water.',interaction:'Drag',icon:'≈',detail:'Drag through the field. Watch the liquid surface bend, stretch and settle.'},
  {id:'particle-flow',name:'Particle Flow',description:'Draw a path. Leave a little trace.',interaction:'Draw',icon:'〰',detail:'Drag to stir the flow and create luminous trails that slowly dissolve.'},
  {id:'infinite-ripple',name:'Infinite Ripple',description:'One touch becomes a thousand rings.',interaction:'Tap',icon:'◎',detail:'Tap to send ripples through an endless, quiet field.'},
  {id:'gravity-playground',name:'Gravity Playground',description:'Let go and see where things fall.',interaction:'Drag and drop',icon:'↓',detail:'Move particles and let gravity bring them down. They bounce and settle.'},
  {id:'universe',name:'Universe',description:'Make a small galaxy of your own.',interaction:'Tap and drag',icon:'✧',detail:'Stir the stars into orbit and shape a tiny universe.'},
  {id:'bloom',name:'Bloom',description:'Grow something from a single touch.',interaction:'Touch',icon:'✿',detail:'Move gently. Petals open around your touch and the particles begin to bloom.'},
]

function levelWorldIndex(worldId:string){return WORLDS.findIndex((world)=>world.id===worldId)}
function cosmeticName(id:string){
  const names:Record<string,string>={'first-glow':'First Glow','forest-pollen':'Forest Pollen','deep-current':'Deep Current','stardust':'Stardust','source-light':'Source Light'}
  return names[id]??id
}

export default function App(){
  const [screen,setScreen]=useState<Screen>('home')
  const [selectedExperience,setSelectedExperience]=useState<RelaxExperience>('particle-pop')
  const [breathing,setBreathing]=useState(false)
  const [density,setDensity]=useState(1)
  const [ambientOn,setAmbientOn]=useState(false)
  const [effectsOn,setEffectsOn]=useState(true)
  const [hapticsOn,setHapticsOn]=useState(true)
  const [settingsReady,setSettingsReady]=useState(false)
  const [selectedWorldId,setSelectedWorldId]=useState<string|null>(null)
  const [selectedLevelId,setSelectedLevelId]=useState<string|null>(null)
  const [playingLevelId,setPlayingLevelId]=useState<string|null>(null)
  const [paused,setPaused]=useState(false)
  const [gameRevision,setGameRevision]=useState(0)
  const [gameInput,setGameInput]=useState<GameInput>(EMPTY_INPUT)
  const [gameInfo,setGameInfo]=useState({collected:0,deaths:0,energy:0,notice:'',exitReady:false,objective:''})
  const [rewards,setRewards]=useState<Rewards|null>(null)
  const relaxCanvasRef=useRef<HTMLCanvasElement|null>(null)
  const {progress,setProgress}=useProgress()

  const selectedWorld=WORLDS.find((world)=>world.id===selectedWorldId)??null
  const selectedLevel=selectedLevelId?getLevel(selectedLevelId)??null:null
  const playingLevel=playingLevelId?getLevel(playingLevelId)??null:null
  const selectedRelax=useMemo(()=>experiences.find((item)=>item.id===selectedExperience)??experiences[0],[selectedExperience])
  const totalStars=Object.values(progress.levelStars).reduce((sum,value)=>sum+value,0)
  useEffect(()=>{if(!breathing)return;const timer=window.setTimeout(()=>setBreathing(false),12000);return()=>window.clearTimeout(timer)},[breathing])
  useEffect(()=>{
    try{
      const raw=localStorage.getItem('humanize-settings-v1')
      if(raw){
        const saved=JSON.parse(raw) as {ambientOn?:boolean;effectsOn?:boolean;hapticsOn?:boolean;density?:number}
        if(typeof saved.ambientOn==='boolean')setAmbientOn(saved.ambientOn)
        if(typeof saved.effectsOn==='boolean')setEffectsOn(saved.effectsOn)
        if(typeof saved.hapticsOn==='boolean')setHapticsOn(saved.hapticsOn)
        if(typeof saved.density==='number')setDensity(Math.max(.45,Math.min(1.65,saved.density)))
      }
    }catch{/* Ignore invalid local preferences. */}
    setSettingsReady(true)
  },[])
  useEffect(()=>{
    if(!settingsReady)return
    try{localStorage.setItem('humanize-settings-v1',JSON.stringify({ambientOn,effectsOn,hapticsOn,density}))}catch{/* Settings remain available for this session. */}
  },[settingsReady,ambientOn,effectsOn,hapticsOn,density])
  useEffect(()=>{if(!ambientOn)return;return startAmbientSound()},[ambientOn])
  const completedCount=progress.completedLevels.length

  const worldUnlocked=(worldIndex:number)=>{
    if(worldIndex===0)return true
    const previous=getLevelsForWorld(WORLDS[worldIndex-1].id)
    return previous.every((level)=>progress.completedLevels.includes(level.id))
  }
  const levelUnlocked=(level:LevelDef)=>{
    const index=levelWorldIndex(level.worldId)
    if(!worldUnlocked(index))return false
    if(level.number%5===1)return index===0||worldUnlocked(index)
    const previous=LEVELS.find((candidate)=>candidate.worldId===level.worldId&&candidate.number===level.number-1)
    return Boolean(previous&&progress.completedLevels.includes(previous.id))
  }

  const openAdventure=()=>{
    setScreen('adventure')
    setSelectedWorldId(null)
    setSelectedLevelId(null)
    setPlayingLevelId(null)
    setRewards(null)
  }
  const continueJourney=()=>{
    const next=LEVELS.find((level)=>levelUnlocked(level)&&!progress.completedLevels.includes(level.id))??LEVELS[LEVELS.length-1]
    setScreen('adventure')
    setSelectedWorldId(next.worldId)
    setSelectedLevelId(next.id)
    setPlayingLevelId(null)
    setRewards(null)
  }
  const openWorld=(id:string)=>{
    setSelectedWorldId(id)
    setSelectedLevelId(null)
    setPlayingLevelId(null)
  }
  const openLevel=(id:string)=>{
    const level=getLevel(id)
    if(!level||!levelUnlocked(level))return
    setSelectedLevelId(id)
    setRewards(null)
  }
  const beginLevel=()=>{
    if(!selectedLevel)return
    setPlayingLevelId(selectedLevel.id)
    setPaused(false)
    setGameRevision((value)=>value+1)
    setSelectedLevelId(null)
    setRewards(null)
    setGameInfo({collected:0,deaths:0,energy:0,notice:'',exitReady:false,objective:selectedLevel.objective})
    setGameInput(EMPTY_INPUT)
  }
  const completeLevel=(result:Rewards)=>{
    setRewards(result)
    setPaused(false)
    setGameInput(EMPTY_INPUT)
  }
  const restartCurrentLevel=()=>{
    setPaused(false)
    setRewards(null)
    setGameRevision((value)=>value+1)
    setGameInfo({collected:0,deaths:0,energy:0,notice:'',exitReady:false,objective:playingLevel?.objective??''})
    setGameInput(EMPTY_INPUT)
  }
  const claimRewards=()=>{
    if(!playingLevel||!rewards)return
    const nextCompleted=progress.completedLevels.includes(playingLevel.id)?progress.completedLevels:[...progress.completedLevels,playingLevel.id]
    const levelStars={...progress.levelStars,[playingLevel.id]:Math.max(progress.levelStars[playingLevel.id]??0,rewards.total)}
    const cosmetics=[...progress.unlockedCosmetics]
    if(playingLevel.number===5&&!cosmetics.includes('forest-pollen'))cosmetics.push('forest-pollen')
    if(playingLevel.number===10&&!cosmetics.includes('deep-current'))cosmetics.push('deep-current')
    if(playingLevel.number===15&&!cosmetics.includes('stardust'))cosmetics.push('stardust')
    if(playingLevel.number===20&&!cosmetics.includes('source-light'))cosmetics.push('source-light')
    setProgress({...progress,completedLevels:nextCompleted,levelStars,lastLevel:playingLevel.id,unlockedCosmetics:cosmetics})
    setRewards(null)
    setPaused(false)
    setPlayingLevelId(null)
    setSelectedLevelId(null)
    setGameInput(EMPTY_INPUT)
  }

  const setControl=(key:keyof GameInput,value:boolean)=>{
    if(paused||rewards)return
    setGameInput((current)=>({...current,[key]:value}))
    if(value&&hapticsOn&&typeof navigator!=='undefined'&&'vibrate'in navigator&&key==='jump')navigator.vibrate?.(8)
  }
  const controlButton=(key:keyof GameInput,label:string,icon:string,kind='')=>(
    <button key={key} className={'touch-control '+kind} aria-label={label}
      onPointerDown={(event)=>{event.preventDefault();setControl(key,true)}}
      onPointerUp={()=>setControl(key,false)} onPointerCancel={()=>setControl(key,false)} onPointerLeave={()=>setControl(key,false)}>
      <span>{icon}</span><small>{label}</small>
    </button>
  )

  const saveCreation=()=>{
    const canvas=relaxCanvasRef.current
    if(!canvas)return
    const link=document.createElement('a')
    link.download='humanize-creation.png'
    link.href=canvas.toDataURL('image/png')
    link.click()
  }

  return <main className={'app-shell full-game screen-'+screen}>
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <header className="topbar">
      <button className="wordmark" onClick={()=>setScreen('home')} aria-label="Humanize home"><span className="brand-mark">h</span><span>humanize</span></button>
      <div className="topbar-right">
        <span className="saved-status"><i/> Journey saved on this device</span>
        {screen==='home'&&<button className="icon-button settings-shortcut" onClick={()=>setScreen('settings')} aria-label="Settings" title="Settings">⚙</button>}
      </div>
    </header>

    <nav className="main-nav" aria-label="Main navigation">
      <button className={screen==='home'?'active':''} onClick={()=>setScreen('home')}><span>⌂</span>Home</button>
      <button className={screen==='relax'?'active':''} onClick={()=>setScreen('relax')}><span>✿</span>Relax</button>
      <button className={screen==='adventure'?'active':''} onClick={openAdventure}><span>✧</span>Adventure</button>
      <button className={screen==='collection'?'active':''} onClick={()=>setScreen('collection')}><span>◈</span>Collection</button>
    </nav>

    {screen==='home'&&<section className="home-view full-home">
      <div className="home-hero">
        <div className="home-hero-copy">
          <p className="eyebrow"><span className="eyebrow-line"/> A PARTICLE, LOST IN THE DARK</p>
          <h1>Every light<br/>has a <em>way home.</em></h1>
          <p className="hero-lede">A universe has fallen apart. A little particle wakes up in the quiet and begins the journey to bring it back together.</p>
          <div className="hero-actions">
            <button className="button button-primary" onClick={continueJourney}>Continue the story <span>↗</span></button>
            <button className="button button-quiet" onClick={()=>setScreen('relax')}>Enter a quiet space <span>→</span></button>
          </div>
          <div className="journey-summary"><span><b>{completedCount}</b><small> / 20 levels</small></span><span className="journey-summary-divider"/><span><b>{totalStars}</b><small> light fragments</small></span><span className="journey-summary-divider"/><span><b>{progress.unlockedCosmetics.length}</b><small> particle styles</small></span></div>
        </div>
        <div className="home-hero-art"><ParticleCanvas/><div className="hero-particle"><i/><b/></div><div className="art-caption"><span>THE LOST LIGHT</span><span>THE JOURNEY BEGINS</span></div></div>
      </div>
      <div className="home-section-heading"><div><p className="eyebrow">CHOOSE YOUR MOMENT</p><h2>Two ways to <em>feel.</em></h2></div><button className="text-link" onClick={()=>setScreen('collection')}>Your collection ↗</button></div>
      <div className="home-mode-grid">
        <button className="home-mode-card relax-home-card" onClick={()=>setScreen('relax')}><span className="home-card-number">01 / NO LIMITS</span><span className="home-card-art"><i>✿</i></span><b>Relax</b><small>Eight interactive spaces. No goals, no timers, no wrong way to play.</small><span className="home-card-link">Find your calm <b>↗</b></span></button>
        <button className="home-mode-card adventure-home-card" onClick={openAdventure}><span className="home-card-number">02 / THE LOST LIGHT</span><span className="home-card-art"><i>✧</i></span><b>Adventure</b><small>Four worlds. Twenty levels. A little particle with a universe to restore.</small><span className="home-card-link">Begin the journey <b>↗</b></span></button>
      </div>
      <div className="home-settings-row"><span>Make the space yours.</span><button className="text-link" onClick={()=>setScreen('settings')}>Open settings ⚙</button></div>
    </section>}

    {screen==='relax'&&<section className="relax-view full-relax">
      <div className="section-heading-row"><div><p className="eyebrow">A SPACE WITHOUT AN END</p><h2>Stay for a <em>while.</em></h2><p>Choose an experience. Touch, move, draw or simply watch.</p></div><div className="relax-heading-note">NO LEVELS · NO PRESSURE</div></div>
      <div className="relax-experience-grid">
        {experiences.map((experience)=>(
          <button key={experience.id} className={'relax-experience-card '+(selectedExperience===experience.id?'selected':'')} onClick={()=>setSelectedExperience(experience.id)}>
            <span className="experience-symbol">{experience.icon}</span><span className="experience-name">{experience.name}</span><span className="experience-note">{experience.description}</span><span className="experience-interaction">{experience.interaction}</span>
          </button>
        ))}
      </div>
      <div className={'relax-play-space relax-'+selectedExperience}>
        <div className="relax-play-heading"><div><span className="relax-current-symbol">{selectedRelax.icon}</span><div><h3>{selectedRelax.name}</h3><p>{selectedRelax.detail}</p></div></div><div className="relax-toolbar"><label>PARTICLES <input aria-label="Particle density" type="range" min="0.45" max="1.65" step="0.1" value={density} onChange={(event)=>setDensity(Number(event.target.value))}/></label><button className="small-outline-button" onClick={()=>setBreathing((value)=>!value)}>{breathing?'Stop breathing':'Breathing cycle'}</button><button className="small-outline-button" onClick={saveCreation}>↓ Save image</button></div></div>
        <div className="relax-canvas-frame"><RelaxCanvas experience={selectedExperience} density={density} soundEffects={effectsOn} onCanvasReady={(canvas)=>{relaxCanvasRef.current=canvas}}/><span className="relax-canvas-hint">{selectedRelax.interaction.toUpperCase()} TO INTERACT</span>{breathing&&<div className="relax-breath-overlay"><div className="relax-breath-orb"><span>inhale</span><b>exhale</b></div><small>FOLLOW THE LIGHT · 12 SECONDS</small></div>}</div>
        <div className="relax-play-footer"><span>✧ A MOMENT THAT BELONGS TO YOU</span><button className="text-link" onClick={()=>{setSelectedExperience('particle-pop');setDensity(1);setBreathing(false)}}>Restore default ↻</button></div>
      </div>
    </section>}

    {screen==='adventure'&&<section className="adventure-view full-adventure">
      {!playingLevel&&<div className="adventure-heading-row">
        <div><p className="eyebrow">THE LOST LIGHT · {completedCount}/20 LEVELS RESTORED</p><h2>{selectedWorld?selectedWorld.name:selectedLevel?selectedLevel.title:'A universe in pieces.'}</h2><p>{selectedWorld?selectedWorld.description:selectedLevel?selectedLevel.objective:'Four worlds are waiting. Every level brings another piece of the story home.'}</p></div>
        <div className="adventure-heading-stats"><b>{totalStars}<small> / 60</small></b><span>LIGHT FRAGMENTS</span></div>
      </div>}

      {playingLevel&&<div className="game-screen">
        <div className="game-topbar">
          <button className="back-link" onClick={()=>{setPlayingLevelId(null);setRewards(null)}}>← Leave level</button>
          <div className="game-level-name"><span>{WORLDS.find((world)=>world.id===playingLevel.worldId)?.name}</span><b>{playingLevel.number.toString().padStart(2,'0')} · {playingLevel.title}</b></div>
          <div className="game-top-actions"><div className="game-hud-fragments"><span>✧</span> {gameInfo.collected} / {playingLevel.fragments.length}</div><button className="game-pause-button" onClick={()=>{setPaused((value)=>!value);setGameInput(EMPTY_INPUT)}} aria-label={paused?'Resume game':'Pause game'}>{paused?'▶':'Ⅱ'}</button></div>
        </div>
        <div className="game-objective-bar"><span>{gameInfo.exitReady?'PORTAL OPEN':'CURRENT OBJECTIVE'}</span><b>{gameInfo.objective||playingLevel.objective}</b><span className="deaths-counter">RECOVERIES {gameInfo.deaths}</span></div>
        <div className="game-stage-shell">
          <GameCanvas key={playingLevel.id+'-'+gameRevision} level={playingLevel} input={gameInput} paused={paused} soundEffects={effectsOn} onUpdate={setGameInfo} onComplete={completeLevel}/>
          {rewards&&<div className="game-result-overlay">
            <div className="result-modal">
              <span className="result-spark">✧</span><p className="eyebrow">LEVEL RESTORED</p><h3>{playingLevel.title}</h3><p className="result-story">{playingLevel.after}</p>
              <div className="reward-stars"><div className={rewards.completion?'earned':''}><span>✦</span><small>COMPLETE</small></div><div className={rewards.optional?'earned':''}><span>✦</span><small>DISCOVERY</small></div><div className={rewards.challenge?'earned':''}><span>✦</span><small>CHALLENGE</small></div></div>
              <p className="reward-total">+{rewards.total} light fragments</p>
              <button className="button button-primary" onClick={claimRewards}>Collect rewards <span>↗</span></button>
            </div>
          </div>}
          {!rewards&&!paused&&<div className="game-canvas-labels"><span>{playingLevel.mechanic.replaceAll('-',' ').toUpperCase()}</span><span>{gameInfo.notice||'FOLLOW THE LIGHT'}</span></div>}
          {paused&&!rewards&&<div className="game-pause-overlay"><div className="game-pause-card"><span className="pause-mark">Ⅱ</span><p className="eyebrow">TAKE YOUR TIME</p><h3>Paused.</h3><p>Your light is safe. Come back when you're ready.</p><button className="button button-primary" onClick={()=>setPaused(false)}>Resume journey <span>↗</span></button><button className="pause-secondary" onClick={restartCurrentLevel}>↻ Restart level</button><button className="pause-secondary" onClick={()=>{setPaused(false);setPlayingLevelId(null);setRewards(null);setGameInput(EMPTY_INPUT)}}>← Return to level map</button></div></div>}
        </div>
        <div className="mobile-game-controls">
          <div className="movement-controls">{controlButton('left','LEFT','←')}{controlButton('right','RIGHT','→')}</div>
          <div className="action-controls">
            {controlButton('action','ACTION','◎','control-action')}
            {(playingLevel.ability==='pulse'||playingLevel.ability==='multi')&&controlButton('pulse','PULSE','✧','control-ability')}
            {(playingLevel.ability==='attraction'||playingLevel.ability==='multi')&&controlButton('charge','CHARGE','◉','control-ability')}
            {(playingLevel.ability==='gravity'||playingLevel.ability==='multi')&&controlButton('gravity','GRAVITY','↕','control-ability')}
            {(playingLevel.ability==='shield'||playingLevel.ability==='multi')&&controlButton('shield','SHIELD','◇','control-ability')}
            {controlButton('jump','JUMP','↑','control-jump')}
          </div>
        </div>
        <div className="game-instruction-strip"><span>KEYBOARD: ← → MOVE · SPACE JUMP · E ACTION · P PULSE · Q CHARGE · G GRAVITY</span><span>TOUCH: USE THE CONTROLS ABOVE</span></div>
      </div>}

      {!playingLevel&&selectedWorld&&!selectedLevel&&<div className="world-detail">
        <div className="world-detail-top"><button className="back-link" onClick={()=>setSelectedWorldId(null)}>← All worlds</button><span>{getLevelsForWorld(selectedWorld.id).filter((level)=>progress.completedLevels.includes(level.id)).length} / 5 LEVELS COMPLETE</span></div>
        <div className="level-grid">
          {getLevelsForWorld(selectedWorld.id).map((level,index)=>{
            const unlocked=levelUnlocked(level)
            const completed=progress.completedLevels.includes(level.id)
            const stars=progress.levelStars[level.id]??0
            return <button key={level.id} className={'level-card '+(unlocked?'unlocked':'locked')+(completed?' completed':'')} disabled={!unlocked} onClick={()=>openLevel(level.id)}>
              <span className="level-card-top"><span>LEVEL {String(level.number).padStart(2,'0')}</span><span>{completed?'✓ RESTORED':unlocked?'PLAY ↗':'LOCKED'}</span></span>
              <span className="level-card-art"><i>{String(index+1).padStart(2,'0')}</i><b>{level.mechanic==='movement'?'✧':level.mechanic==='bridge'?'⌁':level.mechanic==='swim'?'≈':level.mechanic==='orbit'?'◎':'✦'}</b></span>
              <strong>{level.title}</strong><small>{level.objective}</small>
              <span className="level-card-bottom"><span>{level.mechanic.replaceAll('-',' ')}</span><span className="tiny-stars">{[0,1,2].map((n)=><i key={n} className={n<stars?'earned':''}>✦</i>)}</span></span>
            </button>
          })}
        </div>
      </div>}

      {!playingLevel&&!selectedWorld&&!selectedLevel&&<div className="world-map-grid">
        {WORLDS.map((world,index)=>{
          const levels=getLevelsForWorld(world.id)
          const done=levels.filter((level)=>progress.completedLevels.includes(level.id)).length
          const unlocked=worldUnlocked(index)
          const percent=done/5*100
          return <button key={world.id} disabled={!unlocked} className={'world-card world-'+world.id+(unlocked?' unlocked':' locked')} onClick={()=>openWorld(world.id)}>
            <span className="world-card-top"><span>WORLD {String(index+1).padStart(2,'0')}</span><span>{unlocked?'EXPLORE ↗':'LOCKED · '+(index*5)+'/20'}</span></span>
            <span className="world-card-art"><i className="world-orbit orbit-a"/><i className="world-orbit orbit-b"/><i className="world-orbit orbit-c"/><b>{index===0?'✧':index===1?'✿':index===2?'≈':'◎'}</b></span>
            <strong>{world.name}</strong><small>{world.subtitle}</small><p>{world.description}</p>
            <span className="world-progress-track"><i style={{width:percent+'%'}}/></span>
            <span className="world-card-bottom"><span>{done} / 5 LEVELS</span><span>{unlocked?'DISCOVER':'COMPLETE PREVIOUS WORLD'}</span></span>
          </button>
        })}
      </div>}

      {!playingLevel&&selectedLevel&&<div className="level-briefing-backdrop">
        <div className="level-briefing">
          <button className="back-link" onClick={()=>setSelectedLevelId(null)}>← Back to levels</button>
          <p className="eyebrow">WORLD {levelWorldIndex(selectedLevel.worldId)+1} · LEVEL {String(selectedLevel.number).padStart(2,'0')}</p>
          <h3>{selectedLevel.title}</h3>
          <p className="briefing-story">{selectedLevel.story}</p>
          <div className="briefing-objective"><span>YOUR OBJECTIVE</span><b>{selectedLevel.objective}</b></div>
          <div className="briefing-tutorial"><span>✧</span><div><b>NEW MECHANIC · {selectedLevel.mechanic.replaceAll('-',' ').toUpperCase()}</b><p>{selectedLevel.tutorial}</p></div></div>
          <div className="briefing-footer"><span>3 LIGHT FRAGMENTS AVAILABLE</span><button className="button button-primary" onClick={beginLevel}>Enter world <span>↗</span></button></div>
        </div>
      </div>}
    </section>}

    {screen==='collection'&&<section className="collection-view">
      <div className="section-heading-row"><div><p className="eyebrow">EVERY PIECE YOU BROUGHT HOME</p><h2>Your <em>collection.</em></h2><p>Light fragments, memories and particle styles discovered along the way.</p></div><div className="collection-total"><b>{totalStars}</b><span>LIGHT FRAGMENTS</span></div></div>
      <div className="collection-summary">
        <div><span className="collection-symbol">✧</span><b>{completedCount} / 20</b><small>Levels restored</small></div>
        <div><span className="collection-symbol">✦</span><b>{totalStars} / 60</b><small>Fragments collected</small></div>
        <div><span className="collection-symbol">◈</span><b>{progress.unlockedCosmetics.length}</b><small>Particle styles</small></div>
      </div>
      <h3 className="subsection-title">Particle styles</h3><p className="subsection-note">Cosmetic glows are found by restoring each world.</p>
      <div className="cosmetic-grid">{['first-glow','forest-pollen','deep-current','stardust','source-light'].map((id,index)=>{
        const unlocked=progress.unlockedCosmetics.includes(id)
        return <div key={id} className={'cosmetic-card '+(unlocked?'unlocked':'locked')}><span className={'cosmetic-orb cosmetic-'+index}>✧</span><b>{cosmeticName(id)}</b><small>{unlocked?'Discovered':'Restore world '+(index||1)+' to discover'}</small><span>{unlocked?'COLLECTED':'NOT YET FOUND'}</span></div>
      })}</div>
      <h3 className="subsection-title world-record-title">World memories</h3><div className="memory-list">{WORLDS.map((world,index)=>{const count=getLevelsForWorld(world.id).filter((level)=>progress.completedLevels.includes(level.id)).length;return <div className="memory-row" key={world.id}><span>{['✧','✿','≈','◎'][index]}</span><b>{world.name}</b><small>{count} / 5 memories</small><i style={{width:(count/5*100)+'%'}}/></div>})}</div>
    </section>}

    {screen==='settings'&&<section className="settings-view">
      <button className="back-link" onClick={()=>setScreen('home')}>← Back home</button>
      <div className="section-heading-row"><div><p className="eyebrow">MAKE THE SPACE YOURS</p><h2>Game <em>settings.</em></h2><p>Adjust the atmosphere. Your progress stays on this device.</p></div></div>
      <div className="settings-panel">
        <div className="setting-row"><div><b>Ambient music</b><small>Gentle soundscapes in Relax and Adventure.</small></div><button className={'setting-toggle '+(ambientOn?'on':'')} onClick={()=>setAmbientOn(!ambientOn)}>{ambientOn?'ON':'OFF'}</button></div>
        <div className="setting-row"><div><b>Gameplay sound effects</b><small>Soft feedback when fragments and mechanisms activate.</small></div><button className={'setting-toggle '+(effectsOn?'on':'')} onClick={()=>setEffectsOn(!effectsOn)}>{effectsOn?'ON':'OFF'}</button></div>
        <div className="setting-row"><div><b>Haptic feedback</b><small>Subtle vibration on supported mobile devices.</small></div><button className={'setting-toggle '+(hapticsOn?'on':'')} onClick={()=>setHapticsOn(!hapticsOn)}>{hapticsOn?'ON':'OFF'}</button></div>
        <div className="setting-row density-setting"><div><b>Particle density</b><small>Reduce particles for smaller or older devices.</small></div><input aria-label="Global particle density" type="range" min=".45" max="1.65" step=".1" value={density} onChange={(event)=>setDensity(Number(event.target.value))}/><span>{Math.round(density*100)}%</span></div>
      </div>
      <p className="settings-footnote">HUMANIZE · THE LOST LIGHT · GAME PROGRESS IS STORED LOCALLY</p>
    </section>}

    <footer className="site-footer"><span>© HUMANIZE</span><span>A small light can change a universe.</span><span>KEEP YOUR LIGHT <b>✧</b></span></footer>
  </main>
}
