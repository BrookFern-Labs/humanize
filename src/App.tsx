import { useEffect, useMemo, useState } from 'react'
import ParticleCanvas from './components/ParticleCanvas'
import { useProgress } from './hooks/useProgress'
import type { RelaxScene } from './types'

type Screen = 'home' | 'relax' | 'adventure'
const scenes: { id: RelaxScene; title: string; note: string; symbol: string }[] = [
  { id: 'bloom', title: 'Bloom', note: 'Let a little space open up.', symbol: '✳' },
  { id: 'orbit', title: 'Orbit', note: 'Find your own quiet rhythm.', symbol: '◎' },
  { id: 'tide', title: 'Tide', note: 'Breathe in. Breathe out.', symbol: '〰' },
]
const level = { id: 'first-light', title: 'A little light', chapter: '01 — BEGIN AGAIN', description: 'The room is quiet. A small light is waiting for you.', objective: 'Gather the drifting sparks and bring the room back to life.' }
const storyBeats = [
  'A quiet room. A light, almost forgotten.',
  'The first spark remembers the morning.',
  'A second light hums like a distant song.',
  'The room begins to remember its colours.',
  'The little lights find one another.',
  'And just like that, morning returns.',
]
const starPositions = [
  { left: '18%', top: '55%' },
  { left: '36%', top: '31%' },
  { left: '56%', top: '58%' },
  { left: '76%', top: '35%' },
  { left: '72%', top: '76%' },
]

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [scene, setScene] = useState<RelaxScene>('bloom')
  const [collectedLights, setCollectedLights] = useState<number[]>([])
  const collected = collectedLights.length
  const [breathing, setBreathing] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
  const { progress, setProgress } = useProgress()
  const selectedScene = useMemo(() => scenes.find((item) => item.id === scene) ?? scenes[0], [scene])
  const levelComplete = collected >= 5

  useEffect(() => {
    if (screen !== 'relax' || !breathing) return
    const timer = window.setTimeout(() => setBreathing(false), 12000)
    return () => window.clearTimeout(timer)
  }, [screen, breathing])

  const finishLevel = () => {
    setProgress((current) => ({
      ...current,
      completedLevels: current.completedLevels.includes(level.id) ? current.completedLevels : [...current.completedLevels, level.id],
      lastLevel: level.id,
      bestScores: { ...current.bestScores, [level.id]: Math.max(current.bestScores[level.id] ?? 0, collected) },
    }))
  }

  const startAdventure = () => {
    setCollectedLights([])
    setScreen('adventure')
  }

  return (
    <main className={`app-shell screen-${screen}`}>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="topbar">
        <button className="wordmark" onClick={() => setScreen('home')} aria-label="Humanize home"><span className="brand-mark">h</span><span>humanize</span></button>
        <div className="topbar-right">
          <span className="saved-status"><i /> Progress saved on this device</span>
          <button className="icon-button" onClick={() => setSoundOn((value) => !value)} aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'} title="Sound preference">{soundOn ? '♫' : '♪'}</button>
        </div>
      </header>

      {screen === 'home' && <section className="home-view">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-line" /> A SMALL SPACE FOR YOU</p>
          <h1>Find your<br /><em>flow.</em></h1>
          <p className="hero-lede">A little room to breathe, play, and get lost in something lovely.</p>
          <div className="hero-actions">
            <button className="button button-primary" onClick={() => setScreen('relax')}>Take a breath <span>↗</span></button>
            <button className="button button-quiet" onClick={startAdventure}>Explore a story <span>→</span></button>
          </div>
          <div className="micro-note"><span className="micro-spark">✳</span> No scores to chase. No rush to be anywhere.</div>
        </div>
        <div className="hero-art" aria-label="Interactive field of floating particles">
          <ParticleCanvas />
          <div className="art-caption"><span>01 / 03</span><span>move gently through the dots</span></div>
        </div>
        <div className="mode-strip">
          <button className="mode-card" onClick={() => setScreen('relax')}>
            <span className="mode-number">01</span><span className="mode-icon relax-icon">✳</span><span className="mode-text"><b>Relax</b><small>Slow down, one moment at a time.</small></span><span className="mode-arrow">↗</span>
          </button>
          <button className="mode-card" onClick={startAdventure}>
            <span className="mode-number">02</span><span className="mode-icon adventure-icon">⌁</span><span className="mode-text"><b>Adventure</b><small>Follow the light. Find the story.</small></span><span className="mode-arrow">↗</span>
          </button>
        </div>
      </section>}

      {screen === 'relax' && <section className="play-view relax-view">
        <button className="back-link" onClick={() => setScreen('home')}>← Back to home</button>
        <div className="play-heading"><p className="eyebrow">YOUR QUIET CORNER</p><h2>Nothing to do.<br /><em>Nowhere to be.</em></h2><p>Choose a space, settle in, and let the motion do its thing.</p></div>
        <div className={`relax-stage scene-${scene} ${breathing ? 'is-breathing' : ''}`}>
          <ParticleCanvas calm />
          <div className="breath-orb"><span>{breathing ? 'breathe' : selectedScene.symbol}</span></div>
          <div className="stage-label"><span>HUMANIZE / {scene.toUpperCase()}</span><span>MOVE TO INTERACT</span></div>
        </div>
        <div className="relax-controls">
          <div className="scene-picker">{scenes.map((item) => <button key={item.id} onClick={() => setScene(item.id)} className={scene === item.id ? 'scene-choice active' : 'scene-choice'}><span>{item.symbol}</span>{item.title}</button>)}</div>
          <div className="breath-control"><div><b>{selectedScene.note}</b><small>{breathing ? 'A gentle breathing cycle is in progress.' : 'Take a moment that belongs only to you.'}</small></div><button className="button button-primary" onClick={() => setBreathing((value) => !value)}>{breathing ? 'I’m here' : 'Begin breathing'} <span>↗</span></button></div>
        </div>
      </section>}

      {screen === 'adventure' && <section className="play-view adventure-view">
        <button className="back-link" onClick={() => setScreen('home')}>← Back to home</button>
        <div className="adventure-layout">
          <div className="story-copy"><p className="eyebrow">A HUMANIZE STORY · {level.chapter}</p><h2>{level.title.split(' ')[0]}<br /><em>{level.title.split(' ').slice(1).join(' ')}</em></h2><p className="story-description">{level.description}</p><p className="story-objective">{level.objective}</p><div className="collect-progress"><div className="collect-meta"><span>LIGHTS FOUND</span><b>{collected} / 5</b></div><div className="progress-track"><span style={{ width: `${Math.min(collected / 5 * 100, 100)}%` }} /></div></div>{levelComplete ? <button className="button button-primary" onClick={finishLevel} disabled={progress.completedLevels.includes(level.id)}>{progress.completedLevels.includes(level.id) ? 'Chapter saved ✓' : 'Complete chapter'} <span>↗</span></button> : <p className="hint-copy">Tap the glowing lights in the scene to collect them.</p>}</div>
          <div className={`adventure-stage ${levelComplete ? 'level-complete' : ''}`}>
            <ParticleCanvas />
            <div className="story-beat" aria-live="polite">{storyBeats[collected]}</div>
            <div className="stage-stars" aria-label="Collectible lights">{starPositions.map((position, index) => <button key={index} style={position} className={collectedLights.includes(index) ? 'star collected' : 'star'} onClick={() => setCollectedLights((current) => current.includes(index) ? current : [...current, index])} disabled={collectedLights.includes(index)} aria-label={collectedLights.includes(index) ? 'Light collected' : `Collect light ${index + 1}`}><span>✦</span></button>)}</div>
            <div className="stage-footer"><span>THE QUIET ROOM</span><span>{levelComplete ? 'THE LIGHT IS BACK' : 'FIND THE LITTLE LIGHTS'}</span></div>
            {levelComplete && <div className="completion-note"><span>✧</span><b>A little light, found.</b><small>You made room for something good.</small></div>}
          </div>
        </div>
        <div className="chapter-footer"><span>CHAPTER 01 / 01</span><span>{progress.completedLevels.includes(level.id) ? 'CHAPTER COMPLETED' : 'YOUR STORY, YOUR PACE'}</span></div>
      </section>}

      <footer className="site-footer"><span>© HUMANIZE</span><span>Made for the moments in between.</span><span>TAKE IT EASY <b>✳</b></span></footer>
    </main>
  )
}
