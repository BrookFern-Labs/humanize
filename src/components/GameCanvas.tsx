import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { gsap } from 'gsap'
import { calculateRewards, createGameState, getCurrentArea, getExitReady, getObjectiveStatus, getWorldWidth, stepGame, type GameInput, type GameState, VIEW_HEIGHT, VIEW_WIDTH } from '../game/gameEngine'
import type { LevelDef } from '../game/levelCatalog'
import { playEffect } from '../game/audio'

interface Props {
  level: LevelDef
  input: GameInput
  paused: boolean
  soundEffects: boolean
  reducedMotion: boolean
  onUpdate: (state: { collected:number; deaths:number; energy:number; notice:string; exitReady:boolean; objective:string; areaName:string }) => void
  onComplete: (rewards:ReturnType<typeof calculateRewards>) => void
}

type PlatformVisual = { group:THREE.Group; width:number; height:number }
type FragmentVisual = { group:THREE.Group; crystal:THREE.Mesh }
type GateVisual = { group:THREE.Group; wall:THREE.Mesh; wallMaterial:THREE.MeshPhysicalMaterial }
type SwitchVisual = { group:THREE.Group; ring:THREE.Mesh; core:THREE.Mesh }

export default function GameCanvas({ level,input,paused,soundEffects,reducedMotion,onUpdate,onComplete }:Props) {
  const hostRef=useRef<HTMLDivElement>(null)
  const inputRef=useRef(input)
  const pausedRef=useRef(paused)
  const soundRef=useRef(soundEffects)
  const motionRef=useRef(reducedMotion)
  pausedRef.current=paused
  soundRef.current=soundEffects
  motionRef.current=reducedMotion||(typeof window!=='undefined'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const callbacks=useRef({onUpdate,onComplete})
  inputRef.current=input
  callbacks.current={onUpdate,onComplete}

  useEffect(()=>{
    const host=hostRef.current
    if(!host)return
    let disposed=false
    let frameId=0
    let previousTime=0
    let updateClock=0
    let visualTime=0
    let cameraTarget=VIEW_WIDTH/2
    let tapJumpTimer=0
    let pointerDown=false
    let pointerStartX=0
    let pointerStartY=0
    let pointerAxis=0
    let pointerCharge=false
    let pointerStartedAt=0
    let actionLatch=false
    let pulseLatch=false
    let gravityLatch=false
    const keys=new Set<string>()
    const motionQuery=window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncMotionPreference=()=>{motionRef.current=reducedMotion||motionQuery.matches}
    motionQuery.addEventListener('change',syncMotionPreference)
    syncMotionPreference()
    const state:GameState=createGameState(level)
    const worldWidth=getWorldWidth(level)
    const theme=levelTheme(level.worldId)
    const worldY=(screenY:number)=>VIEW_HEIGHT-screenY
    const clamp=(value:number,min:number,max:number)=>Math.max(min,Math.min(max,value))
    const animate=(target:object,vars:gsap.TweenVars)=>{
      if(motionRef.current)gsap.to(target,vars)
      else gsap.set(target,vars)
    }

    const scene=new THREE.Scene()
    scene.fog=new THREE.FogExp2(theme.sky,0.00028)
    const camera=new THREE.OrthographicCamera(-VIEW_WIDTH/2,VIEW_WIDTH/2,VIEW_HEIGHT/2,-VIEW_HEIGHT/2,0.1,3000)
    camera.position.set(VIEW_WIDTH/2,VIEW_HEIGHT/2,1320)
    camera.lookAt(VIEW_WIDTH/2,VIEW_HEIGHT/2,0)

    const renderer=new THREE.WebGLRenderer({
      alpha:true,
      antialias:true,
      powerPreference:'high-performance',
      precision:'highp',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75))
    renderer.setSize(Math.max(1,host.clientWidth),Math.max(1,host.clientHeight),false)
    renderer.setClearColor(theme.sky,0)
    renderer.outputColorSpace=THREE.SRGBColorSpace
    renderer.toneMapping=THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure=1.12
    renderer.domElement.className='three-game-canvas'
    renderer.domElement.setAttribute('aria-hidden','true')
    renderer.domElement.setAttribute('role','presentation')
    renderer.domElement.style.touchAction='none'
    host.appendChild(renderer.domElement)

    const ambient=new THREE.HemisphereLight(0xc8e8ff,0x10131f,1.65)
    scene.add(ambient)
    const keyLight=new THREE.DirectionalLight(0xffffff,2.1)
    keyLight.position.set(-260,620,580)
    scene.add(keyLight)
    const rimLight=new THREE.DirectionalLight(theme.glow,1.35)
    rimLight.position.set(worldWidth*.7,180,-260)
    scene.add(rimLight)

    const basic=(color:number,opacity=1)=>new THREE.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity>=1})
    const standard=(color:number,emissive=0,roughness=.42,metalness=.22)=>new THREE.MeshStandardMaterial({color,emissive,emissiveIntensity:emissive?0.55:0,roughness,metalness})
    const worldRoot=new THREE.Group()
    scene.add(worldRoot)

    const backPlane=new THREE.Mesh(
      new THREE.PlaneGeometry(worldWidth+1500,780),
      basic(theme.sky)
    )
    backPlane.position.set(worldWidth/2,VIEW_HEIGHT/2,-150)
    worldRoot.add(backPlane)

    const atmosphericGlows:THREE.Mesh[]=[]
    const areas=level.areas?.length?level.areas:[{id:'world',title:'',subtitle:'',startX:0,endX:worldWidth,landmark:'sanctuary' as const}]
    areas.forEach((area,index)=>{
      const center=(area.startX+area.endX)/2
      const aura=new THREE.Mesh(new THREE.CircleGeometry(level.worldId==='beyond'?310:250,64),basic(theme.glow,level.worldId==='forest'?.055:.045))
      aura.position.set(center,worldY(level.worldId==='deep'?310:280),-118)
      worldRoot.add(aura)
      atmosphericGlows.push(aura)
      const architecture=new THREE.Group()
      architecture.position.set(center,0,-48)
      const stone=standard(theme.platform,theme.deep,.7,.22)
      const brightStone=standard(theme.accent,theme.glow,.42,.32)
      const glowMaterial=basic(theme.glow,.42)
      const accentMaterial=basic(theme.accent,.28)

      if(level.worldId==='awakening'){
        // Ancient sanctuary: broken arches, carved pillars and a sealed circular sigil.
        const outerRing=new THREE.Mesh(new THREE.TorusGeometry(190,4,10,96),basic(theme.glow,.22))
        outerRing.scale.y=.88
        outerRing.position.set(0,worldY(330),0)
        architecture.add(outerRing)
        const innerRing=new THREE.Mesh(new THREE.TorusGeometry(145,2.1,8,80),accentMaterial)
        innerRing.scale.y=.9
        innerRing.position.set(0,worldY(330),-2)
        architecture.add(innerRing)
        for(let pillar=0;pillar<5;pillar++){
          const px=-350+pillar*175
          const height=125+(pillar%3)*46
          const column=new THREE.Mesh(new THREE.CylinderGeometry(8,13,height,8),stone)
          column.position.set(px,worldY(565-height/2),-8)
          architecture.add(column)
          const capital=new THREE.Mesh(new THREE.BoxGeometry(39,8,34),brightStone)
          capital.position.set(px,worldY(565-height-6),-7)
          architecture.add(capital)
          const rune=new THREE.Mesh(new THREE.TorusGeometry(12,1.3,6,32),glowMaterial)
          rune.position.set(px,worldY(565-height+22),2)
          architecture.add(rune)
        }
        const seal=new THREE.Mesh(new THREE.TorusGeometry(index===3?74:58,2,8,64),basic(theme.glow,.28))
        seal.position.set(0,worldY(250),-18)
        architecture.add(seal)
      }else if(level.worldId==='forest'){
        // Forgotten Forest: enormous trunks, layered crowns, hanging roots and firefly blooms.
        for(let tree=0;tree<5;tree++){
          const x=-365+tree*180
          const scale=.78+(tree%3)*.16
          const trunk=new THREE.Mesh(new THREE.CylinderGeometry(10*scale,20*scale,280*scale,9),standard(0x385842,0x14271d,.82,.05))
          trunk.position.set(x,worldY(420),-8)
          architecture.add(trunk)
          for(let crown=0;crown<4;crown++){
            const canopy=new THREE.Mesh(new THREE.IcosahedronGeometry((49+(crown%2)*14)*scale,2),standard(crown%2?0x2c6849:0x3c845d,0x123a24,.9,.02))
            canopy.position.set(x+(crown-1.5)*26*scale,worldY(250+(crown%2)*38),-14-crown*2)
            canopy.scale.set(1.1,.86,1)
            architecture.add(canopy)
          }
          const root=new THREE.Mesh(new THREE.TorusGeometry(34*scale,5*scale,7,28,Math.PI*1.25),standard(0x6a8050,0x273c24,.9,.02))
          root.rotation.z=Math.PI
          root.position.set(x,worldY(551),-2)
          architecture.add(root)
        }
        for(let bloom=0; bloom<9; bloom++){
          const flower=new THREE.Mesh(new THREE.SphereGeometry(3+(bloom%3),10,8),new THREE.MeshBasicMaterial({color:bloom%2?0xe8dba2:theme.glow}))
          flower.position.set(-390+(bloom*91)%780,worldY(330+(bloom*47)%190),18)
          architecture.add(flower)
        }
      }else if(level.worldId==='deep'){
        // The Deep: coral towers, shell arches, luminous anemones and drifting bubbles.
        for(let reef=0;reef<6;reef++){
          const x=-385+reef*154
          const height=105+(reef%3)*42
          const coral=new THREE.Mesh(new THREE.ConeGeometry(24+(reef%2)*8,height,7),standard(reef%2?0x236879:0x1a5269,0x0b3546,.52,.12))
          coral.position.set(x,worldY(565-height/2),-12)
          architecture.add(coral)
          for(let branch=0;branch<3;branch++){
            const stem=new THREE.Mesh(new THREE.CylinderGeometry(3,6,62,6),standard(0x3b9b9f,0x12565c,.42,.18))
            stem.position.set(x+(branch-1)*17,worldY(495-branch*19),-5)
            stem.rotation.z=(branch-1)*-.28
            architecture.add(stem)
            const tip=new THREE.Mesh(new THREE.SphereGeometry(9,12,10),new THREE.MeshStandardMaterial({color:theme.glow,emissive:theme.glow,emissiveIntensity:.52,roughness:.3}))
            tip.position.set(x+(branch-1)*28,worldY(458-branch*22),-4)
            architecture.add(tip)
          }
        }
        for(let arch=0;arch<3;arch++){
          const reefArc=new THREE.Mesh(new THREE.TorusGeometry(86+arch*26,3,8,60,Math.PI),basic(arch===1?theme.glow:theme.accent,.28))
          reefArc.rotation.z=Math.PI
          reefArc.scale.y=.82
          reefArc.position.set(-220+arch*220,worldY(360+arch*22),-25)
          architecture.add(reefArc)
        }
        for(let bubble=0;bubble<14;bubble++){
          const orb=new THREE.Mesh(new THREE.SphereGeometry(3+(bubble%4),10,8),new THREE.MeshBasicMaterial({color:0x9fefff,transparent:true,opacity:.32}))
          orb.position.set(-400+(bubble*61)%800,worldY(155+(bubble*79)%350),-30)
          architecture.add(orb)
        }
      }else{
        // Beyond: fractured celestial rocks, orbit rings and a star-map suspended in space.
        const planet=new THREE.Mesh(new THREE.SphereGeometry(78,32,24),new THREE.MeshStandardMaterial({color:0x33345e,emissive:0x211d4e,emissiveIntensity:.42,roughness:.72,metalness:.12}))
        planet.position.set(0,worldY(260),-38)
        architecture.add(planet)
        const planetHalo=new THREE.Mesh(new THREE.TorusGeometry(116,3,8,90),basic(theme.accent,.42))
        planetHalo.rotation.x=Math.PI/2.8
        planetHalo.rotation.y=-.28
        planetHalo.position.copy(planet.position)
        architecture.add(planetHalo)
        for(let rock=0;rock<8;rock++){
          const x=-390+(rock*103)%780
          const y=120+(rock*67)%330
          const asteroid=new THREE.Mesh(new THREE.DodecahedronGeometry(18+(rock%4)*7,1),standard(rock%2?0x55527f:0x39395f,0x25214f,.88,.12))
          asteroid.position.set(x,worldY(y),-18-(rock%3)*9)
          asteroid.rotation.set(rock*.31,rock*.57,rock*.19)
          architecture.add(asteroid)
          const shard=new THREE.Mesh(new THREE.OctahedronGeometry(4+(rock%3)*2,1),new THREE.MeshStandardMaterial({color:theme.glow,emissive:theme.glow,emissiveIntensity:.82,roughness:.2}))
          shard.position.set(x+16,worldY(y-21),-12)
          architecture.add(shard)
        }
        for(let orbit=0;orbit<3;orbit++){
          const ring=new THREE.Mesh(new THREE.TorusGeometry(150+orbit*54,1.8,6,96),basic(orbit===1?theme.glow:theme.accent,.3))
          ring.rotation.set(.25+orbit*.28,.4+orbit*.17,orbit*.62)
          ring.position.set(0,worldY(315),-20-orbit*4)
          architecture.add(ring)
        }
        const constellationPoints=[[-260,180],[-155,240],[-35,175],[95,230],[210,145],[300,205]]
        const linePoints:number[]=[]
        for(let point=0;point<constellationPoints.length-1;point++){
          const a=constellationPoints[point],b=constellationPoints[point+1]
          linePoints.push(a[0],worldY(a[1]),-9,b[0],worldY(b[1]),-9)
        }
        const constellationGeometry=new THREE.BufferGeometry()
        constellationGeometry.setAttribute('position',new THREE.Float32BufferAttribute(linePoints,3))
        architecture.add(new THREE.LineSegments(constellationGeometry,new THREE.LineBasicMaterial({color:theme.glow,transparent:true,opacity:.38})))
      }
      worldRoot.add(architecture)
    })

    const starPositions=new Float32Array(280*3)
    for(let i=0;i<280;i++){
      starPositions[i*3]=((i*127.13)%997)/997*worldWidth
      starPositions[i*3+1]=((i*71.37)%991)/991*VIEW_HEIGHT
      starPositions[i*3+2]=-90-(i%6)*5
    }
    const starGeometry=new THREE.BufferGeometry()
    starGeometry.setAttribute('position',new THREE.BufferAttribute(starPositions,3))
    const stars=new THREE.Points(starGeometry,new THREE.PointsMaterial({color:theme.glow,size:2.2,transparent:true,opacity:.62,sizeAttenuation:false,depthWrite:false}))
    worldRoot.add(stars)

    const ground=new THREE.Mesh(new THREE.BoxGeometry(worldWidth,36,110),standard(theme.deep,theme.deep,.8,.12))
    ground.position.set(worldWidth/2,worldY(583),0)
    worldRoot.add(ground)
    const floorEdge=new THREE.Mesh(new THREE.BoxGeometry(worldWidth,3,112),basic(theme.accent,.72))
    floorEdge.position.set(worldWidth/2,worldY(565),8)
    worldRoot.add(floorEdge)
    const floorMarks:number[]=[]
    for(let x=0;x<worldWidth;x+=86){
      floorMarks.push(x,worldY(565),24,x+25,worldY(600),24)
    }
    const floorGeometry=new THREE.BufferGeometry()
    floorGeometry.setAttribute('position',new THREE.Float32BufferAttribute(floorMarks,3))
    worldRoot.add(new THREE.LineSegments(floorGeometry,new THREE.LineBasicMaterial({color:theme.accent,transparent:true,opacity:.14})))

    const platformVisuals:PlatformVisual[]=[]
    for(const platform of level.platforms){
      const group=new THREE.Group()
      const height=Math.max(9,platform.h)
      const body=new THREE.Mesh(new THREE.BoxGeometry(platform.w,height,72),standard(theme.platform,theme.deep,.36,.38))
      group.add(body)
      const top=new THREE.Mesh(new THREE.BoxGeometry(Math.max(4,platform.w-3),3,74),basic(theme.glow,.7))
      top.position.set(0,height/2+1.5,0)
      group.add(top)
      const underside=new THREE.Mesh(new THREE.BoxGeometry(Math.max(4,platform.w-10),2,66),basic(0x07111e,.35))
      underside.position.set(0,-height/2+1,0)
      group.add(underside)
      if(level.worldId==='forest'){
        const moss=new THREE.Mesh(new THREE.BoxGeometry(Math.max(8,platform.w-8),4,74),standard(0x4f9365,0x245d3d,.94,.02))
        moss.position.set(0,height/2+3,1)
        group.add(moss)
        for(let tuft=0;tuft<Math.min(5,Math.floor(platform.w/80));tuft++){
          const leaf=new THREE.Mesh(new THREE.ConeGeometry(7,20,5),standard(0x7da86a,0x386b46,.82,.02))
          leaf.position.set(-platform.w/2+22+tuft*63,height/2+11,22)
          leaf.rotation.z=-.18+(tuft%2)*.36
          group.add(leaf)
        }
      }else if(level.worldId==='deep'){
        const reefRim=new THREE.Mesh(new THREE.BoxGeometry(Math.max(8,platform.w-6),2,74),basic(0x6ce3df,.8))
        reefRim.position.set(0,height/2+2,0)
        group.add(reefRim)
        const coral=new THREE.Mesh(new THREE.ConeGeometry(7,22,6),standard(0x2a8f98,0x0d5968,.52,.2))
        coral.position.set(-platform.w/2+24,height/2+13,22)
        group.add(coral)
        const bubble=new THREE.Mesh(new THREE.SphereGeometry(4,12,10),basic(0xa7f3ff,.58))
        bubble.position.set(platform.w/2-26,height/2+15,-18)
        group.add(bubble)
      }else if(level.worldId==='beyond'){
        const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(10,1),new THREE.MeshStandardMaterial({color:theme.glow,emissive:theme.glow,emissiveIntensity:.42,metalness:.32,roughness:.18}))
        crystal.position.set(-platform.w/2+24,height/2+12,23)
        group.add(crystal)
        const star=new THREE.Mesh(new THREE.TorusGeometry(9,1.2,6,32),basic(theme.accent,.75))
        star.position.set(platform.w/2-24,height/2+8,-22)
        group.add(star)
      }else{
        const rune=new THREE.Mesh(new THREE.TorusGeometry(8,1.2,6,24),basic(theme.accent,.58))
        rune.position.set(-platform.w/2+19,height/2+3,27)
        group.add(rune)
      }
      group.position.set(platform.x+platform.w/2,worldY(platform.y+platform.h/2),18)
      worldRoot.add(group)
      platformVisuals.push({group,width:platform.w,height:platform.h})
    }

    const bridgeGroup=new THREE.Group()
    const bridgeBody=new THREE.Mesh(new THREE.BoxGeometry(390,20,70),standard(theme.platform,theme.deep,.38,.3))
    bridgeGroup.add(bridgeBody)
    const bridgeTop=new THREE.Mesh(new THREE.BoxGeometry(386,3,72),basic(theme.glow,.68))
    bridgeTop.position.y=11.5
    bridgeGroup.add(bridgeTop)
    bridgeGroup.position.set(465,worldY(545),18)
    bridgeGroup.visible=false
    worldRoot.add(bridgeGroup)

    const hazardMaterial=standard(0x9c617a,0x50253d,.32,.22)
    const hazardEdge=basic(0xe9b5cb,.52)
    level.hazards.forEach(hazard=>{
      const group=new THREE.Group()
      const count=Math.max(2,Math.min(5,Math.round(hazard.w/17)))
      for(let i=0;i<count;i++){
        const spike=new THREE.Mesh(new THREE.ConeGeometry(Math.max(8,hazard.w/count*.46),Math.max(16,hazard.h*1.5),5),hazardMaterial)
        spike.position.set(-hazard.w/2+(i+.5)*hazard.w/count,worldY(hazard.y+hazard.h/2)-worldY(hazard.y+hazard.h/2)+hazard.h*.35,0)
        group.add(spike)
        const cap=new THREE.Mesh(new THREE.ConeGeometry(Math.max(8,hazard.w/count*.46)+.7,Math.max(16,hazard.h*1.5)+1,5),hazardEdge)
        cap.position.copy(spike.position)
        cap.scale.set(1.025,1.025,1.025)
        group.add(cap)
      }
      group.position.set(hazard.x+hazard.w/2,worldY(hazard.y+hazard.h/2),28)
      worldRoot.add(group)
    })

    const gateVisuals:GateVisual[]=[]
    ;(level.areaGates??[]).forEach(gate=>{
      const group=new THREE.Group()
      const wallMaterial=new THREE.MeshPhysicalMaterial({color:theme.accent,transparent:true,opacity:.36,transmission:.16,metalness:.28,roughness:.2,depthWrite:false})
      const wall=new THREE.Mesh(new THREE.BoxGeometry(12,355,74),wallMaterial)
      wall.position.set(0,0,0)
      group.add(wall)
      const arch=new THREE.Mesh(new THREE.TorusGeometry(43,3,10,60),basic(theme.glow,.78))
      arch.position.set(0,worldY(290)-worldY(387.5),14)
      group.add(arch)
      const columnMaterial=standard(theme.platform,theme.accent,.3,.4)
      for(const side of [-1,1]){
        const column=new THREE.Mesh(new THREE.CylinderGeometry(7,10,350,8),columnMaterial)
        column.position.set(side*25,0,-7)
        group.add(column)
      }
      group.position.set(gate.x,worldY(387.5),32)
      worldRoot.add(group)
      gateVisuals.push({group,wall,wallMaterial})
    })

    const switchVisuals:SwitchVisual[]=[]
    level.switches.forEach(node=>{
      const group=new THREE.Group()
      const ring=new THREE.Mesh(new THREE.TorusGeometry(17,2.8,10,48),basic(theme.accent,.75))
      const core=new THREE.Mesh(new THREE.SphereGeometry(6,18,14),standard(theme.glow,theme.glow,.22,.1))
      group.add(ring,core)
      group.position.set(node.x,worldY(node.y),44)
      worldRoot.add(group)
      switchVisuals.push({group,ring,core})
    })

    const areaGateNodes:THREE.Group[]=[]
    ;(level.areaGates??[]).forEach(gate=>{
      const node=new THREE.Group()
      const ring=new THREE.Mesh(new THREE.TorusGeometry(16,2.5,10,48),basic(theme.glow,.85))
      const core=new THREE.Mesh(new THREE.SphereGeometry(5,16,12),standard(theme.accent,theme.accent,.2,.1))
      node.add(ring,core)
      node.position.set(gate.x-35,worldY(gate.y),52)
      worldRoot.add(node)
      areaGateNodes.push(node)
    })

    const fragmentVisuals:FragmentVisual[]=[]
    level.fragments.forEach(fragment=>{
      const color=fragment.kind==='challenge'?0xffdf9c:fragment.kind==='hidden'?0xd4ffcf:theme.glow
      const group=new THREE.Group()
      const glow=new THREE.Mesh(new THREE.SphereGeometry(15,16,12),basic(color,.1))
      const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(8.5,0),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.75,metalness:.24,roughness:.16}))
      const halo=new THREE.Mesh(new THREE.TorusGeometry(13,1,8,36),basic(color,.55))
      halo.rotation.x=.18
      group.add(glow,halo,crystal)
      group.position.set(fragment.x,worldY(fragment.y),66)
      worldRoot.add(group)
      fragmentVisuals.push({group,crystal})
    })

    const portalGroup=new THREE.Group()
    const portalOuter=new THREE.Mesh(new THREE.TorusGeometry(39,4,12,80),basic(theme.accent,.86))
    const portalInner=new THREE.Mesh(new THREE.TorusGeometry(25,1.8,10,64),basic(theme.glow,.74))
    const portalCore=new THREE.Mesh(new THREE.CircleGeometry(16,48),basic(theme.glow,.14))
    portalGroup.add(portalOuter,portalInner,portalCore)
    portalGroup.position.set(level.exit.x,worldY(level.exit.y),55)
    worldRoot.add(portalGroup)
    let previousPortalReady=false

    const playerGroup=new THREE.Group()
    const playerHalo=new THREE.Mesh(new THREE.SphereGeometry(26,24,18),basic(theme.glow,.055))
    const playerShell=new THREE.Mesh(new THREE.SphereGeometry(14,28,22),new THREE.MeshStandardMaterial({color:theme.glow,emissive:theme.glow,emissiveIntensity:1.05,roughness:.18,metalness:.1}))
    const playerCore=new THREE.Mesh(new THREE.SphereGeometry(7.2,24,18),new THREE.MeshBasicMaterial({color:0xffffff}))
    const playerRing=new THREE.Mesh(new THREE.TorusGeometry(20,1.1,8,48),basic(theme.glow,.78))
    const playerMotes:THREE.Mesh[]=[]
    for(let i=0;i<4;i++){
      const mote=new THREE.Mesh(new THREE.SphereGeometry(1.7,10,8),basic(theme.accent,.9))
      playerGroup.add(mote)
      playerMotes.push(mote)
    }
    playerGroup.add(playerHalo,playerShell,playerCore,playerRing)
    playerGroup.position.set(state.player.x,worldY(state.player.y),82)
    worldRoot.add(playerGroup)
    const playerLight=new THREE.PointLight(theme.glow,2.8,210,2)
    playerGroup.add(playerLight)
    if(!motionRef.current)gsap.fromTo(playerGroup.scale,{x:.2,y:.2,z:.2},{x:1,y:1,z:1,duration:.8,ease:'back.out(1.8)'})
    const contactShadow=new THREE.Mesh(new THREE.CircleGeometry(22,32),basic(0x020711,.4))
    contactShadow.scale.set(1.6,.42,1)
    contactShadow.position.set(state.player.x,worldY(558),78)
    worldRoot.add(contactShadow)

    const pulseRing=new THREE.Mesh(new THREE.TorusGeometry(16,2,8,48),basic(theme.glow,.8))
    pulseRing.visible=false
    pulseRing.position.z=76
    worldRoot.add(pulseRing)
    const shieldRing=new THREE.Mesh(new THREE.SphereGeometry(29,22,18),new THREE.MeshBasicMaterial({color:0xc8edff,transparent:true,opacity:.14,wireframe:true,depthWrite:false}))
    shieldRing.visible=false
    worldRoot.add(shieldRing)

    const trailGeometry=new THREE.BufferGeometry()
    const trailLine=new THREE.Line(trailGeometry,new THREE.LineBasicMaterial({color:theme.glow,transparent:true,opacity:.32}))
    trailLine.position.z=38
    worldRoot.add(trailLine)

    const resize=()=>{
      const width=Math.max(1,host.clientWidth)
      const height=Math.max(1,host.clientHeight)
      const visibleWidth=VIEW_HEIGHT*width/height
      camera.left=-visibleWidth/2
      camera.right=visibleWidth/2
      camera.top=VIEW_HEIGHT/2
      camera.bottom=-VIEW_HEIGHT/2
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75))
      renderer.setSize(width,height,false)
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
      if(Math.abs(dx)>12||Math.abs(dy)>12)pointerAxis=clamp(dx/58,-1,1)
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
    const keyDown=(event:KeyboardEvent)=>{
      const key=event.key.toLowerCase()
      if(['arrowleft','arrowright','arrowup','arrowdown','a','d','w','s',' ','e','q','p','g','shift'].includes(key)){
        keys.add(key)
        event.preventDefault()
      }
    }
    const keyUp=(event:KeyboardEvent)=>keys.delete(event.key.toLowerCase())
    host.addEventListener('pointerdown',pointerDownHandler)
    host.addEventListener('pointermove',pointerMoveHandler)
    host.addEventListener('pointerup',pointerUpHandler)
    host.addEventListener('pointercancel',pointerUpHandler)
    window.addEventListener('keydown',keyDown)
    window.addEventListener('keyup',keyUp)

    let lastGateStates=(level.areaGates??[]).map(()=>false)
    let lastSwitchStates=level.switches.map(()=>false)
    let lastCollected=level.fragments.map(()=>false)

    const animateGateOpen=(index:number)=>{
      const visual=gateVisuals[index]
      if(!visual)return
      if(motionRef.current){
        gsap.to(visual.group.scale,{x:.025,y:1.08,z:1,duration:.62,ease:'power3.in'})
        gsap.to(visual.wallMaterial,{opacity:0,duration:.45,ease:'power2.out',onComplete:()=>{visual.group.visible=false}})
      }else visual.group.visible=false
    }
    const animateSwitch=(index:number)=>{
      const visual=switchVisuals[index]
      if(!visual)return
      animate(visual.group.scale,{x:1.4,y:1.4,z:1.4,duration:.2,yoyo:true,repeat:1,ease:'power2.inOut'})
      animate(visual.core.scale,{x:1.7,y:1.7,z:1.7,duration:.24,yoyo:true,repeat:1})
    }

    const draw=()=>{
      const time=visualTime
      const visibleWidth=VIEW_HEIGHT*Math.max(1,host.clientWidth)/Math.max(1,host.clientHeight)
      const desiredCamera=clamp(state.player.x+visibleWidth*.08,visibleWidth/2,Math.max(visibleWidth/2,worldWidth-visibleWidth/2))
      if(Math.abs(desiredCamera-cameraTarget)>44){
        cameraTarget=desiredCamera
        if(motionRef.current){
          gsap.killTweensOf(camera.position)
          gsap.to(camera.position,{x:cameraTarget,duration:.82,ease:'power3.out',overwrite:true})
        }else camera.position.x=cameraTarget
      }
      camera.lookAt(camera.position.x,VIEW_HEIGHT/2,0)

      atmosphericGlows.forEach((aura,index)=>{
        const pulse=1+Math.sin(time*.42+index*1.7)*.045
        aura.scale.set(pulse,pulse,1)
      })
      worldRoot.children.forEach(child=>{
        if(child.userData.orbit)child.rotation.z=time*.09
      })

      state.platformRects.forEach((platform,index)=>{
        const visual=platformVisuals[index]
        if(!visual)return
        visual.group.position.set(platform.x+platform.w/2,worldY(platform.y+platform.h/2),18)
        if(visual.width!==platform.w||visual.height!==platform.h){
          visual.width=platform.w
          visual.height=platform.h
        }
      })
      bridgeGroup.visible=state.bridgeActive
      bridgeGroup.position.x=465
      bridgeGroup.position.y=worldY(545)

      level.fragments.forEach((fragment,index)=>{
        const visual=fragmentVisuals[index]
        if(!visual)return
        const collected=Boolean(state.collected[index])
        const revealed=Boolean(state.revealed[index])
        if(collected&&!lastCollected[index]){
          lastCollected[index]=true
          if(motionRef.current){
            gsap.to(visual.group.scale,{x:.01,y:.01,z:.01,duration:.3,ease:'back.in(1.6)',onComplete:()=>{visual.group.visible=false}})
            gsap.to(playerGroup.scale,{x:1.22,y:1.22,z:1.22,duration:.12,yoyo:true,repeat:1,ease:'power2.out'})
          }else visual.group.visible=false
        }
        if(!collected){
          visual.group.visible=revealed
        }
        if(!collected&&revealed){
          visual.group.position.y=worldY(fragment.y)+Math.sin(time*2.5+index)*5
          visual.crystal.rotation.y=time*.72+index
          visual.crystal.rotation.x=Math.sin(time*.48+index)*.22
          visual.group.rotation.z=Math.sin(time*.65+index)*.12
          const pulse=1+Math.sin(time*3+index)*.08
          visual.group.scale.setScalar(pulse)
        }
      })

      ;(level.areaGates??[]).forEach((_,index)=>{
        const isOpen=Boolean(state.areaGates[index])
        if(isOpen&&!lastGateStates[index]){
          lastGateStates[index]=true
          animateGateOpen(index)
          animate(index<areaGateNodes.length?areaGateNodes[index].scale:{x:1,y:1,z:1},{x:1.6,y:1.6,z:1.6,duration:.3,yoyo:true,repeat:1})
        }
        const node=areaGateNodes[index]
        if(node&&!isOpen)node.rotation.z=Math.sin(time*1.1+index)*.12
      })

      state.switches.forEach((active,index)=>{
        if(active&&!lastSwitchStates[index]){
          lastSwitchStates[index]=true
          animateSwitch(index)
        }
        const visual=switchVisuals[index]
        if(visual){
          visual.group.rotation.z=time*.18+index*.8
          visual.ring.material && ((visual.ring.material as THREE.MeshBasicMaterial).opacity=active?.95:.56)
          visual.core.scale.setScalar(active?1.24:1+Math.sin(time*2+index)*.08)
        }
      })

      const portalReady=getExitReady(level,state)
      if(portalReady&&!previousPortalReady){
        animate(portalGroup.scale,{x:1.18,y:1.18,z:1.18,duration:.35,yoyo:true,repeat:2,ease:'power2.inOut'})
      }
      previousPortalReady=portalReady
      portalOuter.rotation.z=time*.24
      portalInner.rotation.z=-time*.32
      portalCore.scale.setScalar(.82+Math.sin(time*2.4)*.08)
      portalOuter.material && ((portalOuter.material as THREE.MeshBasicMaterial).opacity=portalReady?.98:.35)
      portalInner.material && ((portalInner.material as THREE.MeshBasicMaterial).opacity=portalReady?.82:.22)

      const player=state.player
      playerGroup.position.set(player.x,worldY(player.y),82)
      playerRing.rotation.z=time*.85
      playerHalo.scale.setScalar(1+Math.sin(time*2.2)*.06)
      playerMotes.forEach((mote,index)=>{
        const angle=time*(1.1+index*.08)+index*Math.PI/2
        const radius=18+Math.sin(time*2+index)*2
        mote.position.set(Math.cos(angle)*radius,Math.sin(angle)*radius,Math.sin(angle*1.2)*4)
      })
      playerLight.intensity=2.3+Math.sin(time*3.2)*.38
      contactShadow.position.x=player.x
      contactShadow.scale.x=1.6+Math.min(1,Math.abs(player.vy)/260)*.35
      contactShadow.material && ((contactShadow.material as THREE.MeshBasicMaterial).opacity=.34-Math.min(.16,Math.abs(player.vy)/1500))

      pulseRing.visible=state.pulseFlash>0
      if(pulseRing.visible){
        pulseRing.position.set(player.x,worldY(player.y),76)
        const radius=1+(1-state.pulseFlash/.45)*12
        pulseRing.scale.setScalar(radius)
        ;(pulseRing.material as THREE.MeshBasicMaterial).opacity=state.pulseFlash/.45*.72
      }
      shieldRing.visible=state.shieldTimer>0
      shieldRing.position.set(player.x,worldY(player.y),75)
      shieldRing.scale.setScalar(1+Math.sin(time*14)*.035)
      ;(shieldRing.material as THREE.MeshBasicMaterial).opacity=state.shieldTimer>0?.18:.0
      trailGeometry.setFromPoints(state.trail.map(point=>new THREE.Vector3(point.x,worldY(point.y),38)))
      renderer.render(scene,camera)
    }

    const tick=(now:number)=>{
      if(disposed)return
      const dt=previousTime?Math.min((now-previousTime)/1000,.035):1/60
      previousTime=now
      visualTime+=dt
      if(!pausedRef.current){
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
      }
      draw()
      frameId=requestAnimationFrame(tick)
    }
    frameId=requestAnimationFrame(tick)

    return ()=>{
      disposed=true
      cancelAnimationFrame(frameId)
      observer.disconnect()
      motionQuery.removeEventListener('change',syncMotionPreference)
      host.removeEventListener('pointerdown',pointerDownHandler)
      host.removeEventListener('pointermove',pointerMoveHandler)
      host.removeEventListener('pointerup',pointerUpHandler)
      host.removeEventListener('pointercancel',pointerUpHandler)
      window.removeEventListener('keydown',keyDown)
      window.removeEventListener('keyup',keyUp)
      gsap.killTweensOf(camera.position)
      gsap.killTweensOf(playerGroup.scale)
      gateVisuals.forEach(visual=>{gsap.killTweensOf(visual.group.scale);gsap.killTweensOf(visual.wallMaterial)})
      switchVisuals.forEach(visual=>gsap.killTweensOf(visual.group.scale))
      fragmentVisuals.forEach(visual=>gsap.killTweensOf(visual.group.scale))
      gsap.killTweensOf(portalGroup.scale)
      const geometries=new Set<THREE.BufferGeometry>()
      const materials=new Set<THREE.Material>()
      scene.traverse(object=>{
        const mesh=object as THREE.Mesh
        if(mesh.geometry)geometries.add(mesh.geometry)
        if(mesh.material){
          if(Array.isArray(mesh.material))mesh.material.forEach(material=>materials.add(material))
          else materials.add(mesh.material)
        }
      })
      geometries.forEach(geometry=>geometry.dispose())
      materials.forEach(material=>material.dispose())
      renderer.dispose()
      renderer.forceContextLoss()
      if(renderer.domElement.parentElement===host)host.removeChild(renderer.domElement)
    }
  },[level])

  return <div ref={hostRef} className="three-game-world" />
}

function levelTheme(worldId:string){
  switch(worldId){
    case 'forest':return {sky:0x10251f,deep:0x07140f,glow:0xb8f0bd,platform:0x426d57,accent:0x83c99b}
    case 'deep':return {sky:0x0b283b,deep:0x061522,glow:0xa8efff,platform:0x397f97,accent:0x63c8da}
    case 'beyond':return {sky:0x1d1736,deep:0x0b0a1b,glow:0xe3d5ff,platform:0x61558d,accent:0xb7a1ef}
    default:return {sky:0x101b2d,deep:0x080e1b,glow:0xc8e9ff,platform:0x40536f,accent:0x81bce7}
  }
}
