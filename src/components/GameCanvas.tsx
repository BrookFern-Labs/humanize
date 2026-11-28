import { useEffect, useRef } from 'react'
import { Application, Container, Graphics } from 'pixi.js'
import { calculateRewards, createGameState, getCurrentArea, getExitReady, getObjectiveStatus, getWorldWidth, stepGame, type GameInput, type GameState, VIEW_HEIGHT, VIEW_WIDTH } from '../game/gameEngine'
import type { LevelDef } from '../game/levelCatalog'
import { playEffect } from '../game/audio'

interface Props {
  level: LevelDef
  input: GameInput
  paused: boolean
  soundEffects: boolean
  onUpdate: (state: { collected:number; deaths:number; energy:number; notice:string; exitReady:boolean; objective:string; areaName:string }) => void
  onComplete: (rewards:ReturnType<typeof calculateRewards>) => void
}

type Dot = { x:number; y:number; r:number; alpha:number; phase:number }

export default function GameCanvas({ level,input,paused,soundEffects,onUpdate,onComplete }:Props) {
  const hostRef=useRef<HTMLDivElement>(null)
  const inputRef=useRef(input)
  const pausedRef=useRef(paused)
  const soundRef=useRef(soundEffects)
  pausedRef.current=paused
  soundRef.current=soundEffects
  const callbacks=useRef({onUpdate,onComplete})
  inputRef.current=input
  callbacks.current={onUpdate,onComplete}

  useEffect(()=>{
    const host=hostRef.current
    if(!host)return
    let disposed=false
    let app:Application|undefined
    let updateClock=0
    let viewportScale=1
    let cameraX=0
    let actionLatch=false
    let pulseLatch=false
    let gravityLatch=false
    const keys=new Set<string>()
    let pointerDown=false
    let pointerStartX=0
    let pointerStartY=0
    let pointerAxis=0
    let pointerCharge=false
    let pointerStartedAt=0
    let tapJumpTimer=0
    const keyDown=(event:KeyboardEvent)=>{const key=event.key.toLowerCase();if(['arrowleft','arrowright','arrowup','arrowdown','a','d','w','s',' ','e','q','p','g','shift'].includes(key)){keys.add(key);event.preventDefault()}}
    const keyUp=(event:KeyboardEvent)=>keys.delete(event.key.toLowerCase())
    window.addEventListener('keydown',keyDown)
    window.addEventListener('keyup',keyUp)
    const state:GameState=createGameState(level)
    const worldWidth=getWorldWidth(level)
    const dots:Dot[]=Array.from({length:Math.max(150,Math.round(worldWidth/VIEW_WIDTH*150))},(_,i)=>({
      x:(i*127.13%997)/997*worldWidth,
      y:(i*71.37%991)/991*VIEW_HEIGHT,
      r:0.6+(i%5)*0.28,
      alpha:0.12+(i%7)*0.035,
      phase:i*0.7,
    }))

    const setup=async()=>{
      app=new Application()
      await app.init({
        backgroundAlpha:0,
        antialias:true,
        resolution:Math.min(window.devicePixelRatio||1,2),
        autoDensity:true,
        resizeTo:host,
      })
      if(disposed){app.destroy(true);return}
      host.appendChild(app.canvas)
      app.canvas.setAttribute('aria-hidden','true')

      const viewport=new Container()
      const backdrop=new Graphics()
      const environment=new Graphics()
      const trail=new Graphics()
      const platforms=new Graphics()
      const hazards=new Graphics()
      const switchGraphics=new Graphics()
      const fragmentGraphics=new Graphics()
      const portalGraphics=new Graphics()
      const playerGraphics=new Graphics()
      const effectGraphics=new Graphics()
      viewport.addChild(backdrop,environment,trail,platforms,hazards,switchGraphics,fragmentGraphics,portalGraphics,effectGraphics,playerGraphics)
      app.stage.addChild(viewport)

      const resize=()=>{
        viewportScale=Math.min(host.clientWidth/VIEW_WIDTH,host.clientHeight/VIEW_HEIGHT)
        viewport.scale.set(viewportScale)
        viewport.position.set((host.clientWidth-VIEW_WIDTH*viewportScale)/2-cameraX*viewportScale,(host.clientHeight-VIEW_HEIGHT*viewportScale)/2)
      }
      const observer=new ResizeObserver(resize)
      observer.observe(host)
      resize()
      const pointerDownHandler=(event:PointerEvent)=>{
        pointerDown=true
        pointerStartX=event.clientX
        pointerStartY=event.clientY
        pointerAxis=0
        pointerCharge=false
        pointerStartedAt=performance.now()
        try{host.setPointerCapture(event.pointerId)}catch{}
      }
      const pointerMoveHandler=(event:PointerEvent)=>{
        if(!pointerDown)return
        const dx=event.clientX-pointerStartX
        const dy=event.clientY-pointerStartY
        if(Math.abs(dx)>12||Math.abs(dy)>12)pointerAxis=Math.max(-1,Math.min(1,dx/58))
        if(level.ability==='attraction'||level.ability==='multi')pointerCharge=performance.now()-pointerStartedAt>550
      }
      const pointerUpHandler=(event:PointerEvent)=>{
        if(!pointerDown)return
        const dx=event.clientX-pointerStartX
        const dy=event.clientY-pointerStartY
        if(Math.hypot(dx,dy)<18)tapJumpTimer=.18
        pointerDown=false
        pointerAxis=0
        pointerCharge=false
      }
      host.addEventListener('pointerdown',pointerDownHandler)
      host.addEventListener('pointermove',pointerMoveHandler)
      host.addEventListener('pointerup',pointerUpHandler)
      host.addEventListener('pointercancel',pointerUpHandler)

      const draw=()=>{
        const t=state.elapsed
        const maxCamera=Math.max(0,worldWidth-VIEW_WIDTH)
        const targetCamera=Math.max(0,Math.min(maxCamera,state.player.x-VIEW_WIDTH*.42))
        cameraX+=(targetCamera-cameraX)*.16
        viewport.position.set((host.clientWidth-VIEW_WIDTH*viewportScale)/2-cameraX*viewportScale,(host.clientHeight-VIEW_HEIGHT*viewportScale)/2)
        backdrop.clear()
        backdrop.rect(0,0,worldWidth,VIEW_HEIGHT).fill({color:0x07111e,alpha:0.28})
        backdrop.circle(480,275,280).fill({color:levelTheme(level.worldId).glow,alpha:0.035})
        backdrop.circle(480,280,170).fill({color:levelTheme(level.worldId).accent,alpha:0.035})
        for(const dot of dots){
          const alpha=dot.alpha*(0.65+Math.sin(t*0.55+dot.phase)*0.3)
          backdrop.circle(dot.x+Math.sin(t*0.18+dot.phase)*3,dot.y+Math.cos(t*0.15+dot.phase)*3,dot.r).fill({color:levelTheme(level.worldId).glow,alpha})
        }

        environment.clear()
        environment.rect(0,565,worldWidth,35).fill({color:levelTheme(level.worldId).deep,alpha:0.98})
        environment.rect(0,565,worldWidth,2).fill({color:levelTheme(level.worldId).accent,alpha:0.5})
        for(let i=0;i<Math.ceil(worldWidth/86);i++){
          const x=i*86+Math.sin(t*.24+i)*8
          environment.moveTo(x,565).lineTo(x+25,VIEW_HEIGHT).stroke({color:levelTheme(level.worldId).accent,alpha:.08,width:1})
        }
        for(const [areaIndex,area] of (level.areas??[]).entries()){
          const center=area.startX+480
          const glow=levelTheme(level.worldId).glow
          environment.roundRect(center-190,165,380,405,150).stroke({color:glow,alpha:.11,width:5})
          environment.roundRect(center-160,190,320,375,130).stroke({color:levelTheme(level.worldId).accent,alpha:.16,width:2})
          environment.rect(center-220,548,440,17).fill({color:levelTheme(level.worldId).platform,alpha:.28})
          for(let column=0;column<5;column++){
            const cx=area.startX+80+column*190
            const columnHeight=135+(column%3)*48
            environment.roundRect(cx,565-columnHeight,28,columnHeight,6).fill({color:levelTheme(level.worldId).platform,alpha:.18})
            environment.roundRect(cx-6,565-columnHeight-5,40,8,4).fill({color:glow,alpha:.22})
          }
          environment.circle(center,252,areaIndex===3?72:56).stroke({color:glow,alpha:.12,width:2})
          environment.circle(center,252,areaIndex===3?42:31).stroke({color:glow,alpha:.1,width:1})
        }
        for(const [gateIndex,gate] of (level.areaGates??[]).entries()){
          const open=state.areaGates[gateIndex]
          environment.rect(gate.x-7,210,14,355).fill({color:levelTheme(level.worldId).platform,alpha:open ? .06 : .32})
          environment.rect(gate.x-3,210,6,355).fill({color:levelTheme(level.worldId).glow,alpha:open ? .08 : .32})
          environment.arc(gate.x,290,42,Math.PI,Math.PI*2).stroke({color:levelTheme(level.worldId).glow,alpha:open ? .08 : .3,width:3})
          environment.circle(gate.x-35,gate.y,open?21:17).stroke({color:open?0xd9ffe6:levelTheme(level.worldId).accent,alpha:.92,width:2})
        }
        if(level.mechanic==='beam'){
          const route=[{x:24,y:505},...level.switches,{x:level.exit.x,y:level.exit.y}]
          for(let i=0;i<route.length-1;i++){
            environment.moveTo(route[i].x,route[i].y).lineTo(route[i+1].x,route[i+1].y).stroke({color:levelTheme(level.worldId).glow,alpha:state.pulseComplete?.72:.2,width:state.pulseComplete?4:2})
          }
          if(state.pulseComplete)environment.circle(level.exit.x,level.exit.y,46).stroke({color:levelTheme(level.worldId).glow,alpha:.55,width:3})
        }
        if(level.current>0){
          for(let i=0;i<Math.max(3,(level.areas?.length??1)*2);i++){
            const x=(Math.floor(i/2)*(level.areas?960:0))+235+(i%2)*410
            const y=235+(i%2)*145
            environment.circle(x,y,130).stroke({color:levelTheme(level.worldId).accent,alpha:.11,width:1})
            environment.circle(x,y,90).stroke({color:levelTheme(level.worldId).accent,alpha:.08,width:1})
            environment.arc(x,y,96,t*.45+i,t*.45+i+Math.PI*1.25).stroke({color:levelTheme(level.worldId).glow,alpha:.23,width:2})
          }
        }

        trail.clear()
        if(state.trail.length>1){
          trail.moveTo(state.trail[0].x,state.trail[0].y)
          for(let i=1;i<state.trail.length;i++)trail.lineTo(state.trail[i].x,state.trail[i].y)
          trail.stroke({color:levelTheme(level.worldId).glow,alpha:.25,width:2})
        }

        platforms.clear()
        for(const platform of state.platformRects){
          platforms.roundRect(platform.x,platform.y,platform.w,platform.h,6).fill({color:levelTheme(level.worldId).platform,alpha:.93})
          platforms.roundRect(platform.x,platform.y,platform.w,4,3).fill({color:levelTheme(level.worldId).glow,alpha:.48})
          platforms.roundRect(platform.x+4,platform.y+platform.h-3,Math.max(0,platform.w-8),2,1).fill({color:0x07111e,alpha:.26})
        }
        if(level.mechanic==='bridge'&&!state.bridgeActive){
          platforms.moveTo(270,535).lineTo(660,535).stroke({color:levelTheme(level.worldId).accent,alpha:.17,width:2})
          for(let i=0;i<7;i++)platforms.circle(285+i*56,535,2).fill({color:levelTheme(level.worldId).glow,alpha:.24})
        }

        hazards.clear()
        for(const hazard of level.hazards){
          hazards.moveTo(hazard.x,hazard.y+hazard.h)
          hazards.lineTo(hazard.x+hazard.w*.2,hazard.y)
          hazards.lineTo(hazard.x+hazard.w*.4,hazard.y+hazard.h)
          hazards.lineTo(hazard.x+hazard.w*.6,hazard.y)
          hazards.lineTo(hazard.x+hazard.w*.8,hazard.y+hazard.h)
          hazards.lineTo(hazard.x+hazard.w,hazard.y)
          hazards.lineTo(hazard.x+hazard.w,hazard.y+hazard.h)
          hazards.closePath().fill({color:0x9c617a,alpha:.82}).stroke({color:0xe4a9c0,alpha:.38,width:1})
        }

        switchGraphics.clear()
        ;(level.areaGates??[]).forEach((gate,index)=>{
          const open=state.areaGates[index]
          const x=gate.x-35
          switchGraphics.circle(x,gate.y,open?24:21).fill({color:levelTheme(level.worldId).accent,alpha:open ? .2 : .1})
          switchGraphics.circle(x,gate.y,open?15:12).stroke({color:open?0xd9ffe6:levelTheme(level.worldId).glow,alpha:.92,width:2})
          switchGraphics.moveTo(x-6,gate.y).lineTo(x+6,gate.y).stroke({color:0xffffff,alpha:open ? .9 : .55,width:2})
        })
        level.switches.forEach((node,index)=>{
          const active=state.switches[index]
          switchGraphics.circle(node.x,node.y,active?20:17).fill({color:levelTheme(level.worldId).accent,alpha:active?.22:.08})
          switchGraphics.circle(node.x,node.y,active?12:10).stroke({color:active?0xd9ffe6:levelTheme(level.worldId).accent,alpha:active?.95:.55,width:2})
          switchGraphics.circle(node.x,node.y,active?4:3).fill({color:active?0xffffff:levelTheme(level.worldId).glow,alpha:.9})
        })

        fragmentGraphics.clear()
        level.fragments.forEach((fragment,index)=>{
          if(state.collected[index]||!state.revealed[index])return
          const pulse=1+Math.sin(t*3.1+index)*.13
          const color=fragment.kind==='challenge'?0xffdf9c:fragment.kind==='hidden'?0xd4ffcf:levelTheme(level.worldId).glow
          fragmentGraphics.circle(fragment.x,fragment.y,14*pulse).fill({color,alpha:.1})
          fragmentGraphics.moveTo(fragment.x,fragment.y-8*pulse).lineTo(fragment.x+7*pulse,fragment.y).lineTo(fragment.x,fragment.y+8*pulse).lineTo(fragment.x-7*pulse,fragment.y).closePath().fill({color,alpha:.95})
          fragmentGraphics.circle(fragment.x,fragment.y,2).fill({color:0xffffff,alpha:1})
        })

        portalGraphics.clear()
        const portalReady=getExitReady(level,state)
        portalGraphics.circle(level.exit.x,level.exit.y,32+Math.sin(t*2)*3).stroke({color:levelTheme(level.worldId).accent,alpha:portalReady?.9:.2,width:2})
        portalGraphics.circle(level.exit.x,level.exit.y,22).stroke({color:levelTheme(level.worldId).glow,alpha:portalReady?.62:.14,width:1})
        portalGraphics.circle(level.exit.x,level.exit.y,13).fill({color:levelTheme(level.worldId).glow,alpha:portalReady?.28:.05})
        if(portalReady){
          portalGraphics.arc(level.exit.x,level.exit.y,39,t*1.2,t*1.2+Math.PI*1.6).stroke({color:levelTheme(level.worldId).glow,alpha:.5,width:2})
        }

        effectGraphics.clear()
        if(state.pulseFlash>0){
          const radius=(1-state.pulseFlash/.45)*230
          effectGraphics.circle(state.player.x,state.player.y,radius).stroke({color:levelTheme(level.worldId).glow,alpha:state.pulseFlash/.45*.45,width:3})
        }
        if(state.shieldTimer>0){
          effectGraphics.circle(state.player.x,state.player.y,29+Math.sin(t*16)*2).stroke({color:0xc8edff,alpha:.8,width:2})
        }
        if(state.energy>0){
          effectGraphics.circle(state.player.x,state.player.y,33+state.energy*.22).stroke({color:levelTheme(level.worldId).glow,alpha:.18+state.energy/150,width:2})
        }

        playerGraphics.clear()
        const p=state.player
        playerGraphics.circle(p.x,p.y,25).fill({color:levelTheme(level.worldId).glow,alpha:.035+Math.sin(t*4)*.012})
        playerGraphics.circle(p.x,p.y,14).fill({color:levelTheme(level.worldId).glow,alpha:.12})
        playerGraphics.circle(p.x,p.y,8).stroke({color:levelTheme(level.worldId).glow,alpha:.95,width:1.8})
        playerGraphics.circle(p.x,p.y,4.7).fill({color:0xffffff,alpha:1})
        for(let mote=0;mote<4;mote++){
          const angle=t*(1.1+mote*.08)+mote*Math.PI/2
          const radius=15+Math.sin(t*2+mote)*2
          playerGraphics.circle(p.x+Math.cos(angle)*radius,p.y+Math.sin(angle)*radius,1.35).fill({color:levelTheme(level.worldId).glow,alpha:.74})
        }
        playerGraphics.circle(p.x+p.facing*3,p.y-1,1.2).fill({color:levelTheme(level.worldId).accent,alpha:1})
      }

      app.ticker.add((ticker)=>{
        if(pausedRef.current){draw();return}
        const dt=Math.min(ticker.deltaTime/60,.035)
        const currentInput={...inputRef.current}
        currentInput.left=currentInput.left||keys.has('arrowleft')||keys.has('a')||pointerAxis<-.15
        currentInput.right=currentInput.right||keys.has('arrowright')||keys.has('d')||pointerAxis>.15
        currentInput.jump=currentInput.jump||keys.has('arrowup')||keys.has('w')||keys.has(' ')||tapJumpTimer>0
        tapJumpTimer=Math.max(0,tapJumpTimer-dt)
        currentInput.charge=currentInput.charge||pointerCharge||(pointerDown&&(level.ability==='attraction'||level.ability==='multi')&&performance.now()-pointerStartedAt>550)
        currentInput.action=currentInput.action||keys.has('e')
        currentInput.charge=currentInput.charge||keys.has('q')
        currentInput.pulse=currentInput.pulse||keys.has('p')
        currentInput.gravity=currentInput.gravity||keys.has('g')
        currentInput.shield=currentInput.shield||keys.has('shift')
        const action=currentInput.action&&!actionLatch
        const pulse=currentInput.pulse&&!pulseLatch
        const gravity=currentInput.gravity&&!gravityLatch
        actionLatch=currentInput.action
        pulseLatch=currentInput.pulse
        gravityLatch=currentInput.gravity
        const events=stepGame(level,state,{...currentInput,action,pulse,gravity},dt)
        if(events.collectedIndex!==undefined&&soundRef.current)playEffect('collect')
        if(events.died&&soundRef.current)playEffect('recover')
        if(events.completed){
          if(soundRef.current)playEffect('complete')
          callbacks.current.onComplete(calculateRewards(state))
        }
        updateClock+=dt
        if(updateClock>.08){
          callbacks.current.onUpdate({
            collected:state.collected.filter(Boolean).length,
            deaths:state.deaths,
            energy:Math.round(state.energy),
            notice:state.noticeTime>0?state.notice:'',
            exitReady:getExitReady(level,state),
            objective:getObjectiveStatus(level,state),
            areaName:getCurrentArea(level,state.player.x)?.title??'',
          })
          updateClock=0
        }
        draw()
      })
      return ()=>{
        observer.disconnect()
        host.removeEventListener('pointerdown',pointerDownHandler)
        host.removeEventListener('pointermove',pointerMoveHandler)
        host.removeEventListener('pointerup',pointerUpHandler)
        host.removeEventListener('pointercancel',pointerUpHandler)
      }
    }
    let cleanup:(()=>void)|undefined
    void setup().then(value=>{cleanup=value})
    return ()=>{
      disposed=true
      cleanup?.()
      window.removeEventListener('keydown',keyDown)
      window.removeEventListener('keyup',keyUp)
      keys.clear()
      app?.destroy(true,{children:true})
    }
  },[level])

  return <div ref={hostRef} className="pixi-game-world" />
}

function levelTheme(worldId:string){
  switch(worldId){
    case 'forest':return {sky:0x10251f,deep:0x07140f,glow:0xb8f0bd,platform:0x426d57,accent:0x83c99b}
    case 'deep':return {sky:0x0b283b,deep:0x061522,glow:0xa8efff,platform:0x397f97,accent:0x63c8da}
    case 'beyond':return {sky:0x1d1736,deep:0x0b0a1b,glow:0xe3d5ff,platform:0x61558d,accent:0xb7a1ef}
    default:return {sky:0x101b2d,deep:0x080e1b,glow:0xc8e9ff,platform:0x40536f,accent:0x81bce7}
  }
}
