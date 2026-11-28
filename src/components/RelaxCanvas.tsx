import { useEffect, useRef } from 'react'
import { Application, Container, Graphics } from 'pixi.js'
import { playEffect } from '../game/audio'

export type RelaxExperience = 'particle-pop'|'magnetic-field'|'liquid-touch'|'particle-flow'|'infinite-ripple'|'gravity-playground'|'universe'|'bloom'|'aurora-drift'|'resonance-garden'

interface Props { experience:RelaxExperience; density:number; soundEffects:boolean; onCanvasReady?:(canvas:HTMLCanvasElement|null)=>void }

type Dot={graphic:Graphics;x:number;y:number;vx:number;vy:number;homeX:number;homeY:number;phase:number;size:number}
type Ripple={x:number;y:number;radius:number;life:number;maxLife:number}

const palettes:Record<RelaxExperience,{background:number;particle:number;accent:number}> = {
  'particle-pop':{background:0x11101d,particle:0xd9c7ff,accent:0xffd1e6},
  'magnetic-field':{background:0x101923,particle:0xa9dfff,accent:0x7ff0dc},
  'liquid-touch':{background:0x101b27,particle:0x83d8e6,accent:0xc2f3ff},
  'particle-flow':{background:0x10121f,particle:0xd7c4ff,accent:0xffc8e7},
  'infinite-ripple':{background:0x0c1823,particle:0x9ddded,accent:0xc6f4ff},
  'gravity-playground':{background:0x171323,particle:0xf0c5df,accent:0xffe1b5},
  universe:{background:0x0c0d1d,particle:0xd8ceff,accent:0xb9c9ff},
  bloom:{background:0x131923,particle:0xc5ebc9,accent:0xf6c7e0},
  'aurora-drift':{background:0x061a29,particle:0xb7fff0,accent:0x6edfc8},
  'resonance-garden':{background:0x0a1e1b,particle:0xd4f4cf,accent:0x8ed5bd},
}

export default function RelaxCanvas({experience,density,soundEffects,onCanvasReady}:Props){
  const hostRef=useRef<HTMLDivElement>(null)
  const readyRef=useRef(onCanvasReady)
  const soundRef=useRef(soundEffects)
  readyRef.current=onCanvasReady
  soundRef.current=soundEffects
  useEffect(()=>{
    const host=hostRef.current
    if(!host)return
    let disposed=false
    let app:Application|undefined
    let width=host.clientWidth||800
    let height=host.clientHeight||440
    let pointer={x:width/2,y:height/2,active:false,down:false,lastX:width/2,lastY:height/2}
    const dots:Dot[]=[]
    const ripples:Ripple[]=[]
    let time=0
    const palette=palettes[experience]

    const setup=async()=>{
      app=new Application()
      await app.init({backgroundAlpha:0,antialias:true,resolution:Math.min(window.devicePixelRatio||1,2),autoDensity:true,resizeTo:host})
      if(disposed){app.destroy(true);return}
      host.appendChild(app.canvas)
      readyRef.current?.(app.canvas)
      const layer=new Container()
      const effects=new Graphics()
      app.stage.addChild(layer,effects)
      const count=Math.round(220*density)
      for(let i=0;i<count;i++){
        const graphic=new Graphics()
        const size=.7+Math.random()*1.7
        graphic.circle(0,0,size).fill({color:i%9===0?palette.accent:palette.particle,alpha:.46+Math.random()*.42})
        const x=Math.random()*width
        const y=Math.random()*height
        graphic.position.set(x,y)
        layer.addChild(graphic)
        dots.push({graphic,x,y,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25,homeX:x,homeY:y,phase:Math.random()*Math.PI*2,size})
      }
      const observer=new ResizeObserver(()=>{
        width=host.clientWidth
        height=host.clientHeight
        if(experience==='universe'){
          for(const dot of dots){dot.homeX=width/2+Math.cos(dot.phase)*Math.random()*width*.42;dot.homeY=height/2+Math.sin(dot.phase)*Math.random()*height*.42}
        }
      })
      observer.observe(host)
      const move=(event:PointerEvent)=>{
        const rect=host.getBoundingClientRect()
        pointer.lastX=pointer.x
        pointer.lastY=pointer.y
        pointer.x=event.clientX-rect.left
        pointer.y=event.clientY-rect.top
        pointer.active=true
      }
      const down=(event:PointerEvent)=>{
        move(event)
        pointer.down=true
        if(soundRef.current)playEffect('tap')
        try{host.setPointerCapture(event.pointerId)}catch{}
        ripples.push({x:pointer.x,y:pointer.y,radius:3,life:1.4,maxLife:1.4})
      }
      const up=()=>{pointer.down=false}
      const leave=()=>{pointer.active=false;pointer.down=false}
      host.addEventListener('pointermove',move)
      host.addEventListener('pointerdown',down)
      host.addEventListener('pointerup',up)
      host.addEventListener('pointercancel',up)
      host.addEventListener('pointerleave',leave)

      app.ticker.add((ticker)=>{
        const dt=Math.min(ticker.deltaTime/60,.035)
        time+=dt
        const dx=pointer.x-pointer.lastX
        const dy=pointer.y-pointer.lastY
        effects.clear()

        for(let i=0;i<dots.length;i++){
          const dot=dots[i]
          const px=dot.graphic.x
          const py=dot.graphic.y
          const mx=px-pointer.x
          const my=py-pointer.y
          const dist=Math.hypot(mx,my)||1
          const reach=experience==='magnetic-field'?210:experience==='liquid-touch'?170:experience==='bloom'||experience==='resonance-garden'?145:experience==='aurora-drift'?230:125

          if(pointer.active&&dist<reach){
            const direction=experience==='magnetic-field'?-1:1
            const force=(1-dist/reach)*(experience==='particle-flow'?9:experience==='liquid-touch'?3.1:experience==='bloom'?1.6:4.2)*direction
            dot.vx+=(mx/dist)*force*dt*12
            dot.vy+=(my/dist)*force*dt*12
            if(experience==='particle-flow'){
              dot.vx+=dx*.045
              dot.vy+=dy*.045
            }
            if(experience==='liquid-touch'){
              dot.vx+=dx*.08
              dot.vy+=dy*.08
            }
            if(experience==='bloom'||experience==='resonance-garden'){
              const angle=Math.atan2(my,mx)
              dot.vx+=Math.cos(angle+Math.PI/2)*force*dt*7
              dot.vy+=Math.sin(angle+Math.PI/2)*force*dt*7
            }
          }

          if(experience==='gravity-playground'){
            dot.vy+=260*dt
            if(dot.graphic.y>height-8){dot.graphic.y=height-8;dot.vy*=-.86;dot.vx*=.985}
          }else if(experience==='aurora-drift'){
            const wave=Math.sin(time*.42+dot.phase)*.8
            dot.vx+=(dot.homeX-dot.graphic.x)*.0015+wave*.18
            dot.vy+=(dot.homeY-dot.graphic.y)*.0012+Math.cos(time*.55+dot.phase)*.14
          }else if(experience==='resonance-garden'){
            dot.vx+=(dot.homeX-dot.graphic.x)*.003
            dot.vy+=(dot.homeY-dot.graphic.y)*.003
            if(pointer.active&&dist<reach){const angle=Math.atan2(my,mx);dot.vx+=Math.cos(angle+Math.PI/2)*.8*dt*12;dot.vy+=Math.sin(angle+Math.PI/2)*.8*dt*12}
          }else if(experience==='universe'){
            const cx=width/2;const cy=height/2
            const ox=dot.graphic.x-cx;const oy=dot.graphic.y-cy
            dot.vx+=(-oy)*.0008
            dot.vy+=(ox)*.0008
          }else if(experience==='infinite-ripple'){
            const wave=Math.sin(time*2.5-dot.phase*1.5)*.18
            dot.vx+=(dot.homeX-dot.graphic.x)*.003+wave*dot.vx
            dot.vy+=(dot.homeY-dot.graphic.y)*.003+wave*dot.vy
          }else{
            dot.vx+=(dot.homeX-dot.graphic.x)*.0025
            dot.vy+=(dot.homeY-dot.graphic.y)*.0025
          }

          if(experience==='particle-pop'&&pointer.down&&dist<80&&Math.random()<.035){
            dot.vx+=(mx/dist)*13
            dot.vy+=(my/dist)*13
          }
          dot.vx*=Math.pow(.965,dt*60)
          dot.vy*=Math.pow(.965,dt*60)
          dot.graphic.x+=dot.vx
          dot.graphic.y+=dot.vy
          if(dot.graphic.x<-15)dot.graphic.x=width+15
          if(dot.graphic.x>width+15)dot.graphic.x=-15
          if(dot.graphic.y<-15)dot.graphic.y=height+15
          if(dot.graphic.y>height+15&&experience!=='gravity-playground')dot.graphic.y=-15
          const pulse=experience==='bloom'?1+Math.sin(time*1.6+dot.phase)*.13:1
          dot.graphic.scale.set(pulse)
        }

        if(experience==='bloom'&&pointer.active){
          const petals=8
          for(let i=0;i<petals;i++){
            const angle=i/petals*Math.PI*2+time*.22
            effects.ellipse(pointer.x+Math.cos(angle)*35,pointer.y+Math.sin(angle)*35,7,19).stroke({color:palette.accent,alpha:.25,width:1})
          }
          effects.circle(pointer.x,pointer.y,8+Math.sin(time*2)*2).stroke({color:palette.accent,alpha:.55,width:1})
        }
        if(experience==='liquid-touch'&&pointer.active){
          effects.ellipse(pointer.x,pointer.y,47+Math.abs(dx)*.22,30+Math.abs(dy)*.18).stroke({color:palette.accent,alpha:.42,width:2})
          effects.ellipse(pointer.x,pointer.y,30,18).stroke({color:palette.particle,alpha:.27,width:1})
        }
        if(experience==='aurora-drift'){
          for(let band=0;band<4;band++){
            const y=height*.2+band*height*.13
            effects.moveTo(0,y+Math.sin(time*.45+band)*18).bezierCurveTo(width*.25,y-35+Math.sin(time*.3+band)*22,width*.62,y+45+Math.cos(time*.35+band)*25,width,y-12+Math.sin(time*.4+band)*18).stroke({color:palette.accent,alpha:.2-band*.025,width:2+band})
          }
        }
        if(experience==='resonance-garden'&&pointer.active){
          for(let ring=0;ring<4;ring++)effects.circle(pointer.x,pointer.y,28+ring*18+Math.sin(time*2+ring)*4).stroke({color:palette.accent,alpha:.28-ring*.05,width:1.2})
        }
        if(experience==='universe'){
          effects.circle(width/2,height/2,Math.min(width,height)*.2).stroke({color:palette.accent,alpha:.08,width:1})
          effects.circle(width/2,height/2,Math.min(width,height)*.35).stroke({color:palette.accent,alpha:.05,width:1})
        }
        if(experience==='particle-flow'&&pointer.down){
          effects.moveTo(pointer.lastX,pointer.lastY).lineTo(pointer.x,pointer.y).stroke({color:palette.accent,alpha:.4,width:2})
        }

        if(experience==='infinite-ripple'){
          if(pointer.down&&Math.random()<.05)ripples.push({x:pointer.x,y:pointer.y,radius:4,life:1.7,maxLife:1.7})
          for(let i=ripples.length-1;i>=0;i--){
            const ripple=ripples[i]
            ripple.life-=dt
            ripple.radius+=115*dt
            effects.circle(ripple.x,ripple.y,ripple.radius).stroke({color:palette.accent,alpha:Math.max(0,ripple.life/ripple.maxLife)*.5,width:1.5})
            if(ripple.life<=0)ripples.splice(i,1)
          }
        }else{
          for(let i=ripples.length-1;i>=0;i--){
            const ripple=ripples[i]
            ripple.life-=dt
            ripple.radius+=145*dt
            effects.circle(ripple.x,ripple.y,ripple.radius).stroke({color:palette.accent,alpha:Math.max(0,ripple.life/ripple.maxLife)*.42,width:1.5})
            if(ripple.life<=0)ripples.splice(i,1)
          }
        }
        pointer.lastX=pointer.x
        pointer.lastY=pointer.y
      })
      return ()=>{
        observer.disconnect()
        host.removeEventListener('pointermove',move)
        host.removeEventListener('pointerdown',down)
        host.removeEventListener('pointerup',up)
        host.removeEventListener('pointercancel',up)
        host.removeEventListener('pointerleave',leave)
      }
    }
    let cleanup:(()=>void)|undefined
    void setup().then(value=>{cleanup=value})
    return ()=>{
      disposed=true
      cleanup?.()
      readyRef.current?.(null)
      app?.destroy(true,{children:true})
    }
  },[experience,density])
  return <div className="relax-canvas" ref={hostRef} />
}
