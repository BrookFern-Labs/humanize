import { useEffect, useRef } from 'react'
import { Application, Container, Graphics } from 'pixi.js'

interface ParticleCanvasProps {
  interactive?: boolean
  calm?: boolean
  className?: string
}

type Dot = {
  graphic: Graphics
  x: number
  y: number
  vx: number
  vy: number
  phase: number
  radius: number
}

export default function ParticleCanvas({ interactive = true, calm = false, className = '' }: ParticleCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let disposed = false
    let app: Application | undefined
    let resizeObserver: ResizeObserver | undefined
    let width = 0
    let height = 0
    let pointerX = -10000
    let pointerY = -10000
    let pointerActive = false
    let dots: Dot[] = []
    let elapsed = 0

    const setup = async () => {
      app = new Application()
      await app.init({
        backgroundAlpha: 0,
        antialias: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
        resizeTo: host,
      })
      if (disposed) { app.destroy(true); return }
      host.appendChild(app.canvas)
      app.canvas.setAttribute('aria-hidden', 'true')
      const layer = new Container()
      app.stage.addChild(layer)

      const rebuild = () => {
        width = host.clientWidth
        height = host.clientHeight
        layer.removeChildren()
        dots = []
        const spacing = width < 600 ? 27 : 32
        const columns = Math.ceil(width / spacing) + 1
        const rows = Math.ceil(height / spacing) + 1
        const offsetX = (width - (columns - 1) * spacing) / 2
        const offsetY = (height - (rows - 1) * spacing) / 2
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < columns; col++) {
            const graphic = new Graphics()
            const radius = 0.8 + Math.random() * 1.15
            graphic.circle(0, 0, radius).fill({ color: 0xc4b5fd, alpha: 0.38 + Math.random() * 0.32 })
            layer.addChild(graphic)
            dots.push({
              graphic,
              x: offsetX + col * spacing + (row % 2) * 3,
              y: offsetY + row * spacing,
              vx: 0, vy: 0, phase: Math.random() * Math.PI * 2, radius,
            })
          }
        }
      }
      rebuild()
      resizeObserver = new ResizeObserver(rebuild)
      resizeObserver.observe(host)
      app.ticker.add((ticker) => {
        const dt = Math.min(ticker.deltaTime, 2)
        elapsed += ticker.deltaTime / 60
        for (const dot of dots) {
          const drift = calm ? 0.12 : 0.24
          const targetX = dot.x + Math.sin(elapsed * 0.42 + dot.phase) * drift * 5
          const targetY = dot.y + Math.cos(elapsed * 0.34 + dot.phase) * drift * 5
          let ax = (targetX - dot.graphic.x) * 0.018
          let ay = (targetY - dot.graphic.y) * 0.018
          if (interactive && pointerActive) {
            const dx = dot.graphic.x - pointerX
            const dy = dot.graphic.y - pointerY
            const distance = Math.sqrt(dx * dx + dy * dy) || 1
            const reach = 118
            if (distance < reach) {
              const force = ((reach - distance) / reach) * (calm ? 2.4 : 5.8)
              ax += (dx / distance) * force
              ay += (dy / distance) * force
            }
          }
          dot.vx = (dot.vx + ax * dt) * 0.91
          dot.vy = (dot.vy + ay * dt) * 0.91
          dot.graphic.x += dot.vx * dt
          dot.graphic.y += dot.vy * dt
        }
      })
    }
    void setup()

    const move = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect()
      pointerX = event.clientX - rect.left
      pointerY = event.clientY - rect.top
      pointerActive = true
    }
    const leave = () => { pointerActive = false }
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerdown', move)
    host.addEventListener('pointerleave', leave)
    return () => {
      disposed = true
      resizeObserver?.disconnect()
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerdown', move)
      host.removeEventListener('pointerleave', leave)
      app?.destroy(true, { children: true })
    }
  }, [interactive, calm])

  return <div ref={hostRef} className={`particle-canvas ${className}`} />
}
