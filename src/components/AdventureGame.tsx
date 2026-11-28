import { useEffect, useRef } from 'react'
import { Application, Container, Graphics } from 'pixi.js'

export interface AdventureLevel {
  id: string
  chapter: string
  title: string
  subtitle: string
  description: string
  objective: string
  total: number
  drift: number
  currentStrength: number
  currentCount: number
  colors: { sky: number; light: number; accent: number }
}

interface AdventureGameProps {
  level: AdventureLevel
  onProgress: (count: number) => void
  onComplete: () => void
  resetToken: number
}

type Seed = {
  root: Container
  halo: Graphics
  core: Graphics
  baseX: number
  baseY: number
  x: number
  y: number
  phase: number
  collected: boolean
}

type Particle = {
  graphic: Graphics
  vx: number
  vy: number
  life: number
  maxLife: number
}

const positions = [
  [0.17, 0.28], [0.39, 0.68], [0.61, 0.3], [0.82, 0.65],
  [0.27, 0.78], [0.72, 0.17], [0.51, 0.49], [0.88, 0.34],
  [0.1, 0.56], [0.58, 0.83],
]

export default function AdventureGame({ level, onProgress, onComplete, resetToken }: AdventureGameProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const callbacks = useRef({ onProgress, onComplete })
  callbacks.current = { onProgress, onComplete }

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let disposed = false
    let app: Application | undefined
    let resizeObserver: ResizeObserver | undefined
    let width = Math.max(host.clientWidth, 320)
    let height = Math.max(host.clientHeight, 260)
    let elapsed = 0
    let collected = 0
    let completionSent = false
    let trailClock = 0
    let playerX = width * 0.5
    let playerY = height * 0.82
    let velocityX = 0
    let velocityY = 0
    let targetX = playerX
    let targetY = playerY
    let pointerActive = false
    let pointerDown = false
    const keys = new Set<string>()
    const particles: Particle[] = []
    const seeds: Seed[] = []
    const currents: { graphic: Graphics; x: number; y: number; radius: number; phase: number }[] = []

    const keyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(key)) {
        keys.add(key)
        event.preventDefault()
      }
    }
    const keyUp = (event: KeyboardEvent) => keys.delete(event.key.toLowerCase())

    const setup = async () => {
      app = new Application()
      await app.init({
        backgroundAlpha: 0,
        antialias: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
        resizeTo: host,
      })
      if (disposed) {
        app.destroy(true)
        return
      }

      const canvas = app.canvas
      canvas.setAttribute('aria-label', 'Adventure game. Move the glowing lantern with the pointer or arrow keys to gather light fragments.')
      canvas.setAttribute('role', 'img')
      host.appendChild(canvas)

      const background = new Container()
      const currentLayer = new Container()
      const seedLayer = new Container()
      const particleLayer = new Container()
      const playerLayer = new Container()
      app.stage.addChild(background, currentLayer, seedLayer, particleLayer, playerLayer)

      const ambient: Graphics[] = []
      for (let i = 0; i < 118; i++) {
        const dot = new Graphics()
        const size = 0.7 + Math.random() * 1.4
        dot.circle(0, 0, size).fill({ color: level.colors.sky, alpha: 0.18 + Math.random() * 0.28 })
        dot.position.set(Math.random() * width, Math.random() * height)
        background.addChild(dot)
        ambient.push(dot)
      }

      const currentTotal = level.currentCount
      for (let i = 0; i < currentTotal; i++) {
        const x = width * (0.22 + (i / Math.max(currentTotal - 1, 1)) * 0.56)
        const y = height * (i % 2 === 0 ? 0.42 : 0.62)
        const radius = Math.min(width, height) * (0.2 + (i % 2) * 0.035)
        const graphic = new Graphics()
        graphic.circle(0, 0, radius).stroke({ color: level.colors.accent, alpha: 0.13, width: 1 })
        graphic.circle(0, 0, radius * 0.72).stroke({ color: level.colors.accent, alpha: 0.08, width: 1 })
        currentLayer.addChild(graphic)
        currents.push({ graphic, x, y, radius, phase: i * 1.7 })
      }

      const seedPositions = positions.slice(0, level.total)
      for (let i = 0; i < seedPositions.length; i++) {
        const [nx, ny] = seedPositions[i]
        const root = new Container()
        const halo = new Graphics()
        halo.circle(0, 0, 22).fill({ color: level.colors.light, alpha: 0.09 })
        halo.circle(0, 0, 13).stroke({ color: level.colors.light, alpha: 0.45, width: 1 })
        const core = new Graphics()
        core.circle(0, 0, 5.5).fill({ color: 0xffffff, alpha: 0.98 })
        core.circle(0, 0, 10).stroke({ color: level.colors.light, alpha: 0.48, width: 1 })
        root.addChild(halo, core)
        root.position.set(nx * width, ny * height)
        seedLayer.addChild(root)
        seeds.push({
          root, halo, core,
          baseX: nx, baseY: ny,
          x: nx * width, y: ny * height,
          phase: i * 1.37,
          collected: false,
        })
      }

      const playerGlow = new Graphics()
      playerGlow.circle(0, 0, 31).fill({ color: level.colors.light, alpha: 0.1 })
      playerGlow.circle(0, 0, 23).fill({ color: level.colors.light, alpha: 0.1 })
      playerGlow.circle(0, 0, 17).stroke({ color: level.colors.light, alpha: 0.76, width: 1.3 })
      playerGlow.circle(0, 0, 7).fill({ color: 0xffffff, alpha: 1 })
      playerGlow.circle(0, 0, 3).fill({ color: level.colors.light, alpha: 1 })
      playerLayer.addChild(playerGlow)

      const burst = (x: number, y: number) => {
        for (let i = 0; i < 18; i++) {
          const angle = Math.random() * Math.PI * 2
          const speed = 1.2 + Math.random() * 3.1
          const graphic = new Graphics()
          graphic.circle(0, 0, 1.2 + Math.random() * 2).fill({ color: i % 3 === 0 ? 0xffffff : level.colors.light, alpha: 0.95 })
          graphic.position.set(x, y)
          particleLayer.addChild(graphic)
          particles.push({ graphic, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0.65 + Math.random() * 0.45, maxLife: 1.1 })
        }
      }

      const addTrail = (x: number, y: number) => {
        const graphic = new Graphics()
        graphic.circle(0, 0, 1 + Math.random() * 1.5).fill({ color: level.colors.light, alpha: 0.68 })
        graphic.position.set(x + (Math.random() - 0.5) * 9, y + (Math.random() - 0.5) * 9)
        particleLayer.addChild(graphic)
        particles.push({ graphic, vx: (Math.random() - 0.5) * 0.55, vy: (Math.random() - 0.5) * 0.55, life: 0.32 + Math.random() * 0.2, maxLife: 0.55 })
      }

      const resize = () => {
        width = Math.max(host.clientWidth, 320)
        height = Math.max(host.clientHeight, 260)
        for (let i = 0; i < ambient.length; i++) {
          const dot = ambient[i]
          dot.x = (i * 73.17 % 997) / 997 * width
          dot.y = (i * 37.71 % 991) / 991 * height
        }
        for (const current of currents) {
          current.graphic.position.set(current.x / Math.max(width, 1) * width, current.y / Math.max(height, 1) * height)
        }
        for (const seed of seeds) {
          seed.x = seed.baseX * width
          seed.y = seed.baseY * height
          seed.root.position.set(seed.x, seed.y)
        }
        playerX = Math.min(Math.max(playerX, 24), width - 24)
        playerY = Math.min(Math.max(playerY, 24), height - 24)
        targetX = playerX
        targetY = playerY
      }
      resizeObserver = new ResizeObserver(resize)
      resizeObserver.observe(host)

      app.ticker.add((ticker) => {
        const dt = Math.min(ticker.deltaTime / 60, 0.04)
        elapsed += dt
        const t = elapsed

        for (let i = 0; i < ambient.length; i++) {
          ambient[i].alpha = 0.23 + Math.sin(t * 0.65 + i * 0.7) * 0.12
        }

        for (const current of currents) {
          const sway = Math.sin(t * 0.32 + current.phase) * 15
          current.graphic.position.set(current.x + sway, current.y + Math.cos(t * 0.26 + current.phase) * 9)
          current.graphic.alpha = 0.65 + Math.sin(t + current.phase) * 0.18
        }

        for (const seed of seeds) {
          if (seed.collected) continue
          seed.x = seed.baseX * width + Math.sin(t * (0.34 + level.drift * 0.1) + seed.phase) * (10 + level.drift * 2)
          seed.y = seed.baseY * height + Math.cos(t * (0.29 + level.drift * 0.08) + seed.phase) * (8 + level.drift)
          seed.root.position.set(seed.x, seed.y)
          const pulse = 1 + Math.sin(t * 2.2 + seed.phase) * 0.12
          seed.halo.scale.set(pulse)
          seed.core.scale.set(1 + Math.sin(t * 2.2 + seed.phase) * 0.07)
        }

        const up = keys.has('arrowup') || keys.has('w')
        const down = keys.has('arrowdown') || keys.has('s')
        const left = keys.has('arrowleft') || keys.has('a')
        const right = keys.has('arrowright') || keys.has('d')
        const keyboardX = Number(right) - Number(left)
        const keyboardY = Number(down) - Number(up)
        if (keyboardX !== 0 || keyboardY !== 0) {
          const magnitude = Math.hypot(keyboardX, keyboardY) || 1
          velocityX += keyboardX / magnitude * 235 * dt
          velocityY += keyboardY / magnitude * 235 * dt
          pointerActive = false
        } else if (pointerActive) {
          velocityX += (targetX - playerX) * 8.5 * dt
          velocityY += (targetY - playerY) * 8.5 * dt
        }

        if (level.currentStrength > 0) {
          for (const current of currents) {
            const dx = playerX - current.x
            const dy = playerY - current.y
            const distance = Math.hypot(dx, dy)
            if (distance < current.radius && distance > 1) {
              const influence = (1 - distance / current.radius) * level.currentStrength
              velocityX += (-dy / distance) * influence * 42 * dt
              velocityY += (dx / distance) * influence * 42 * dt
            }
          }
        }

        const damping = pointerActive ? 0.88 : 0.84
        velocityX *= Math.pow(damping, dt * 60)
        velocityY *= Math.pow(damping, dt * 60)
        playerX = Math.min(Math.max(playerX + velocityX, 18), width - 18)
        playerY = Math.min(Math.max(playerY + velocityY, 18), height - 18)
        playerGlow.position.set(playerX, playerY)
        playerGlow.scale.set(1 + Math.sin(t * 3.1) * 0.045)

        trailClock += dt
        if (trailClock > 0.045 && Math.hypot(velocityX, velocityY) > 14) {
          addTrail(playerX, playerY)
          trailClock = 0
        }

        for (const seed of seeds) {
          if (seed.collected) continue
          if (Math.hypot(playerX - seed.x, playerY - seed.y) < 31) {
            seed.collected = true
            seed.root.visible = false
            collected += 1
            burst(seed.x, seed.y)
            callbacks.current.onProgress(collected)
            if (collected >= level.total && !completionSent) {
              completionSent = true
              burst(playerX, playerY)
              callbacks.current.onComplete()
            }
          }
        }

        for (let i = particles.length - 1; i >= 0; i--) {
          const particle = particles[i]
          particle.life -= dt
          particle.graphic.x += particle.vx
          particle.graphic.y += particle.vy
          particle.graphic.alpha = Math.max(0, particle.life / particle.maxLife)
          particle.graphic.scale.set(Math.max(0.1, particle.life / particle.maxLife))
          if (particle.life <= 0) {
            particleLayer.removeChild(particle.graphic)
            particle.graphic.destroy()
            particles.splice(i, 1)
          }
        }
      })

      const point = (event: PointerEvent) => {
        const rect = host.getBoundingClientRect()
        targetX = event.clientX - rect.left
        targetY = event.clientY - rect.top
        pointerActive = true
      }
      const pointerDownHandler = (event: PointerEvent) => {
        pointerDown = true
        point(event)
        host.setPointerCapture?.(event.pointerId)
      }
      const pointerMoveHandler = (event: PointerEvent) => {
        if (event.pointerType === 'mouse' || pointerDown) point(event)
      }
      const pointerUpHandler = () => { pointerDown = false }
      host.addEventListener('pointerdown', pointerDownHandler)
      host.addEventListener('pointermove', pointerMoveHandler)
      host.addEventListener('pointerup', pointerUpHandler)
      host.addEventListener('pointercancel', pointerUpHandler)
      host.addEventListener('pointerleave', () => { if (!pointerDown) pointerActive = false })
      window.addEventListener('keydown', keyDown)
      window.addEventListener('keyup', keyUp)

      return () => {
        host.removeEventListener('pointerdown', pointerDownHandler)
        host.removeEventListener('pointermove', pointerMoveHandler)
        host.removeEventListener('pointerup', pointerUpHandler)
        host.removeEventListener('pointercancel', pointerUpHandler)
        window.removeEventListener('keydown', keyDown)
        window.removeEventListener('keyup', keyUp)
      }
    }

    let removeListeners: (() => void) | undefined
    void setup().then((cleanup) => { removeListeners = cleanup })
    return () => {
      disposed = true
      resizeObserver?.disconnect()
      removeListeners?.()
      keys.clear()
      app?.destroy(true, { children: true })
    }
  }, [level, resetToken])

  return <div ref={hostRef} className="adventure-game-canvas" />
}
