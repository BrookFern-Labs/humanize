import { useEffect, useMemo, useState } from 'react'
import AdventureGame, { type AdventureLevel } from './components/AdventureGame'
import ParticleCanvas from './components/ParticleCanvas'
import { useProgress } from './hooks/useProgress'
import type { RelaxScene } from './types'

type Screen = 'home' | 'relax' | 'adventure'

const scenes: { id: RelaxScene; title: string; note: string; symbol: string }[] = [
  { id: 'bloom', title: 'Bloom', note: 'Let a little space open up.', symbol: '✳' },
  { id: 'orbit', title: 'Orbit', note: 'Find your own quiet rhythm.', symbol: '◎' },
  { id: 'tide', title: 'Tide', note: 'Breathe in. Breathe out.', symbol: '〰' },
]

const levels: (AdventureLevel & { storyBeats: string[] })[] = [
  {
    id: 'first-light',
    chapter: '01 — BEGIN AGAIN',
    title: 'A little light',
    subtitle: 'The quiet room',
    description: 'A quiet room. A small glow stirs beneath the dust.',
    objective: 'Guide your lantern through five drifting fragments. Let the room remember its light.',
    total: 5,
    drift: 1,
    currentStrength: 0,
    currentCount: 0,
    colors: { sky: 0xcbbaff, light: 0xe6d8ff, accent: 0xb7a1ed },
    storyBeats: [
      'The room has been quiet for a long time.',
      'A spark wakes beneath the dust.',
      'Something soft begins to glow.',
      'The walls remember their colour.',
      'The little lights find one another.',
      'And morning finds its way in.',
    ],
  },
  {
    id: 'following-current',
    chapter: '02 — LET GO',
    title: 'Follow the current',
    subtitle: 'The drifting passage',
    description: 'Beyond the room, a slow river of light moves through the dark.',
    objective: 'Gather six echoes while the gentle currents carry your lantern around the passage.',
    total: 6,
    drift: 2,
    currentStrength: 1.1,
    currentCount: 3,
    colors: { sky: 0x9ed9e2, light: 0xd0f5f0, accent: 0x87c6d0 },
    storyBeats: [
      'A quiet current runs just beyond the room.',
      'You do not have to push against it.',
      'The water carries an old song.',
      'A memory drifts close enough to touch.',
      'The current bends, but does not break.',
      'You learn to move with it.',
      'The passage opens into a wider sky.',
    ],
  },
  {
    id: 'map-of-morning',
    chapter: '03 — FIND YOUR WAY',
    title: 'A map of morning',
    subtitle: 'The open sky',
    description: 'The sky is scattered with distant lights. They are waiting to be connected.',
    objective: 'Find seven constellations of light. The currents are stronger here; steer gently.',
    total: 7,
    drift: 3,
    currentStrength: 1.7,
    currentCount: 4,
    colors: { sky: 0xf0c2dc, light: 0xffe3b8, accent: 0xe6a9d0 },
    storyBeats: [
      'The sky is wide enough for a new beginning.',
      'One light remembers where it belongs.',
      'Another answers from far away.',
      'A path appears between the stars.',
      'The dark becomes a little less certain.',
      'The scattered pieces begin to make sense.',
      'You can see the shape of home.',
      'Morning was never very far away.',
    ],
  },
]

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [scene, setScene] = useState<RelaxScene>('bloom')
  const [breathing, setBreathing] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
  const [activeLevelId, setActiveLevelId] = useState<string | null>(null)
  const [collected, setCollected] = useState(0)
  const [levelComplete, setLevelComplete] = useState(false)
  const [resetToken, setResetToken] = useState(0)
  const { progress, setProgress } = useProgress()
  const selectedScene = useMemo(() => scenes.find((item) => item.id === scene) ?? scenes[0], [scene])
  const activeLevel = levels.find((item) => item.id === activeLevelId) ?? null
  const storyBeat = activeLevel?.storyBeats[Math.min(collected, activeLevel.storyBeats.length - 1)] ?? ''

  useEffect(() => {
    if (screen !== 'relax' || !breathing) return
    const timer = window.setTimeout(() => setBreathing(false), 12000)
    return () => window.clearTimeout(timer)
  }, [screen, breathing])

  const startAdventure = () => {
    setActiveLevelId(null)
    setCollected(0)
    setLevelComplete(false)
    setScreen('adventure')
  }

  const openLevel = (id: string) => {
    setActiveLevelId(id)
    setCollected(0)
    setLevelComplete(false)
    setResetToken((value) => value + 1)
  }

  const restartLevel = () => {
    setCollected(0)
    setLevelComplete(false)
    setResetToken((value) => value + 1)
  }

  const saveLevel = () => {
    if (!activeLevel) return
    setProgress((current) => ({
      ...current,
      completedLevels: current.completedLevels.includes(activeLevel.id) ? current.completedLevels : [...current.completedLevels, activeLevel.id],
      lastLevel: activeLevel.id,
      bestScores: { ...current.bestScores, [activeLevel.id]: Math.max(current.bestScores[activeLevel.id] ?? 0, collected) },
    }))
    setActiveLevelId(null)
    setCollected(0)
    setLevelComplete(false)
  }

  const isUnlocked = (index: number) => index === 0 || progress.completedLevels.includes(levels[index - 1].id)

  return (
    <main className={'app-shell screen-' + screen}>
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
            <button className="button button-quiet" onClick={startAdventure}>Play adventure <span>→</span></button>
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
            <span className="mode-number">02</span><span className="mode-icon adventure-icon">⌁</span><span className="mode-text"><b>Adventure</b><small>Move through worlds. Follow the story.</small></span><span className="mode-arrow">↗</span>
          </button>
        </div>
      </section>}

      {screen === 'relax' && <section className="play-view relax-view">
        <button className="back-link" onClick={() => setScreen('home')}>← Back to home</button>
        <div className="play-heading"><p className="eyebrow">YOUR QUIET CORNER</p><h2>Nothing to do.<br /><em>Nowhere to be.</em></h2><p>Choose a space, settle in, and let the motion do its thing.</p></div>
        <div className={'relax-stage scene-' + scene + ' ' + (breathing ? 'is-breathing' : '')}>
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
        <div className="adventure-topline">
          <button className="back-link" onClick={() => activeLevel ? setActiveLevelId(null) : setScreen('home')}>{activeLevel ? '← All chapters' : '← Back to home'}</button>
          <span className="adventure-save-label">YOUR JOURNEY · {progress.completedLevels.length} / {levels.length} CHAPTERS</span>
        </div>

        {!activeLevel && <div className="chapter-select">
          <div className="chapter-select-heading">
            <p className="eyebrow">THE ADVENTURE</p>
            <h2>Every light has<br /><em>a story.</em></h2>
            <p>Move through quiet worlds, follow their currents, and find the pieces of a story waiting for you.</p>
          </div>
          <div className="chapter-grid">
            {levels.map((item, index) => {
              const unlocked = isUnlocked(index)
              const completed = progress.completedLevels.includes(item.id)
              return <button key={item.id} className={'chapter-card ' + (unlocked ? 'unlocked' : 'locked') + (completed ? ' completed' : '')} disabled={!unlocked} onClick={() => openLevel(item.id)}>
                <span className="chapter-card-top"><span>{item.chapter}</span><span>{completed ? '✓ COMPLETE' : unlocked ? 'PLAY ↗' : 'LOCKED · ' + (index)}</span></span>
                <span className="chapter-card-art"><i /><i /><i /><b>{index === 0 ? '✦' : index === 1 ? '〰' : '✧'}</b></span>
                <strong>{item.title}</strong>
                <small>{item.description}</small>
                <span className="chapter-card-bottom">{completed ? 'Replay chapter' : item.total + ' lights to find'} <span>→</span></span>
              </button>
            })}
          </div>
        </div>}

        {activeLevel && <div className="adventure-layout game-layout">
          <div className="story-copy">
            <p className="eyebrow">A HUMANIZE STORY · {activeLevel.chapter}</p>
            <h2>{activeLevel.title}</h2>
            <p className="story-description">{activeLevel.description}</p>
            <p className="story-objective">{activeLevel.objective}</p>
            <div className="collect-progress">
              <div className="collect-meta"><span>LIGHTS FOUND</span><b>{collected} / {activeLevel.total}</b></div>
              <div className="progress-track"><span style={{ width: (collected / activeLevel.total * 100) + '%' }} /></div>
            </div>
            <div className="current-story-beat" aria-live="polite">“{storyBeat}”</div>
            <div className="game-instructions">
              <span className="instruction-icon">✧</span>
              <div><b>Guide your lantern</b><small>Move your mouse or drag on the field. On desktop, use WASD or the arrow keys.</small></div>
            </div>
            <button className="restart-link" onClick={restartLevel}>↻ Restart this chapter</button>
          </div>

          <div className="adventure-stage game-stage">
            <AdventureGame
              key={activeLevel.id + '-' + resetToken}
              level={activeLevel}
              resetToken={resetToken}
              onProgress={setCollected}
              onComplete={() => setLevelComplete(true)}
            />
            <div className="game-stage-top"><span>{activeLevel.subtitle.toUpperCase()}</span><span>{activeLevel.chapter}</span></div>
            <div className="game-stage-bottom"><span>DRAG / MOVE TO STEER</span><span>WASD · ARROWS</span></div>
            {levelComplete && <div className="game-complete-overlay">
              <span className="complete-spark">✧</span>
              <p className="eyebrow">CHAPTER COMPLETE</p>
              <h3>{activeLevel.title}</h3>
              <p>You found every light. The world feels a little different now.</p>
              <button className="button button-primary" onClick={saveLevel}>Save progress <span>↗</span></button>
            </div>}
          </div>
        </div>}
      </section>}

      <footer className="site-footer"><span>© HUMANIZE</span><span>Made for the moments in between.</span><span>TAKE IT EASY <b>✳</b></span></footer>
    </main>
  )
}
