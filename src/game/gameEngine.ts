import type { HazardDef, LevelDef, PlatformDef, Point } from './levelCatalog'

export interface GameInput {
  left: boolean
  right: boolean
  jump: boolean
  charge: boolean
  pulse: boolean
  action: boolean
  shield: boolean
  gravity: boolean
}

export interface GameState {
  player: { x:number; y:number; vx:number; vy:number; grounded:boolean; facing:1|-1 }
  collected: boolean[]
  revealed: boolean[]
  switches: boolean[]
  echoStep: number
  energy: number
  bridgeActive: boolean
  pulseComplete: boolean
  gravityInverted: boolean
  shieldTimer: number
  deaths: number
  elapsed: number
  finished: boolean
  checkpoint: Point
  trail: Point[]
  pulseFlash: number
  notice: string
  noticeTime: number
  platformRects: PlatformDef[]
  areaGates: boolean[]
}

export interface GameEvents {
  collectedIndex?: number
  completed?: boolean
  died?: boolean
  switchChanged?: number
}

export const VIEW_WIDTH = 960
export const VIEW_HEIGHT = 600

export function getWorldWidth(level:LevelDef):number { return Math.max(VIEW_WIDTH,level.worldWidth??VIEW_WIDTH) }
export function getCurrentArea(level:LevelDef,worldX:number) { return level.areas?.find(area=>worldX>=area.startX&&worldX<area.endX)??level.areas?.[level.areas.length-1] }
const PLAYER_RADIUS = 13
const clamp = (value:number,min:number,max:number) => Math.max(min,Math.min(max,value))
const distance = (a:Point,b:Point) => Math.hypot(a.x-b.x,a.y-b.y)

export function createGameState(level: LevelDef): GameState {
  return {
    player: { x:level.spawn.x, y:level.spawn.y, vx:0, vy:0, grounded:false, facing:1 },
    collected: level.fragments.map(() => false),
    revealed: level.fragments.map((fragment) => fragment.kind !== 'hidden'),
    switches: level.switches.map(() => false),
    echoStep:0,
    energy:0,
    bridgeActive:false,
    pulseComplete:false,
    gravityInverted:false,
    shieldTimer:0,
    deaths:0,
    elapsed:0,
    finished:false,
    checkpoint:{...level.spawn},
    trail:[],
    pulseFlash:0,
    notice:'Find the light fragments.',
    noticeTime:2.4,
    platformRects: level.platforms.map((platform) => ({...platform})),
    areaGates: (level.areaGates??[]).map(()=>false),
  }
}

function platformAt(platform:PlatformDef,time:number):PlatformDef {
  if (!platform.moving) return platform
  const offset = Math.sin(time*(platform.speed ?? 1)+(platform.x+platform.y)*0.01)*(platform.range ?? 30)
  return {...platform, x:platform.x+(platform.moving==='x'?offset:0), y:platform.y+(platform.moving==='y'?offset:0)}
}

function puzzleReady(level:LevelDef,state:GameState) {
  if (level.mechanic === 'bridge' && !state.bridgeActive) return false
  if (['gate','beam','deep-core','signal','finale'].includes(level.mechanic) && !state.pulseComplete) return false
  if (['gate','trail','echo','secrets','forest-heart','beam','deep-core','signal','finale','forest-guardian'].includes(level.mechanic)) {
    if (state.switches.some((value) => !value)) return false
  }
  return true
}

export function getExitReady(level:LevelDef,state:GameState) {
  if(state.areaGates.some(open=>!open))return false
  const count = state.collected.filter(Boolean).length
  return count >= level.requiredLights && puzzleReady(level,state)
}

export function getObjectiveStatus(level:LevelDef,state:GameState) {
  if (state.finished) return 'The portal is open.'
  const count = state.collected.filter(Boolean).length
  const nextGateIndex=state.areaGates.findIndex(open=>!open)
  if(nextGateIndex>=0){
    const gate=level.areaGates?.[nextGateIndex]
    if(gate){
      const found=gate.fragmentIndices.filter(index=>state.collected[index]).length
      const missing=Math.max(0,gate.requiredFragments-found)
      return missing>0?`${gate.label}: find ${missing} more fragment${missing===1?'':'s'} in this area`:`${gate.label}: press ACTION to open the way`
    }
  }
  if (count < level.requiredLights) return `Find ${level.requiredLights-count} more light fragment${level.requiredLights-count===1?'':'s'}`
  const missing = state.switches.filter((value)=>!value).length
  if (missing) return level.mechanic==='echo' ? `Repeat the echo pattern · ${state.echoStep}/${level.switches.length}` : `Activate ${missing} more node${missing===1?'':'s'}`
  if (level.mechanic==='bridge'&&!state.bridgeActive) return 'Hold CHARGE to form the bridge'
  if (['beam','deep-core','signal','finale'].includes(level.mechanic)&&!state.pulseComplete) return 'All nodes are aligned — send an Energy Pulse'
  if (level.mechanic==='trail'&&state.echoStep<level.switches.length) return 'Follow the guide lights and pass through each trail ring'
  return 'The exit portal is open — reach it!'
}

function activateNearbySwitch(level:LevelDef,state:GameState,events:GameEvents) {
  const player=state.player
  let nearestSwitch=-1
  let nearestSwitchDistance=76
  for(let i=0;i<level.switches.length;i++){
    if(state.switches[i])continue
    const d=distance(player,level.switches[i])
    if(d<nearestSwitchDistance){nearestSwitch=i;nearestSwitchDistance=d}
  }

  let nearestGate=-1
  let nearestGateDistance=76
  for(let i=0;i<(level.areaGates??[]).length;i++){
    if(state.areaGates[i])continue
    const gate=level.areaGates![i]
    const d=distance(player,{x:gate.x-35,y:gate.y})
    if(d<nearestGateDistance){nearestGate=i;nearestGateDistance=d}
  }

  if(nearestGate>=0&&nearestGateDistance<=nearestSwitchDistance){
    const gate=level.areaGates![nearestGate]
    const found=gate.fragmentIndices.filter(index=>state.collected[index]).length
    if(found<gate.requiredFragments){
      const missing=gate.requiredFragments-found
      state.notice=`The ${gate.label} needs ${missing} more light fragment${missing===1?'':'s'}.`
      state.noticeTime=2
      return
    }
    state.areaGates[nearestGate]=true
    state.notice=`The ${gate.label} opens. The path continues.`
    state.noticeTime=2.4
    events.switchChanged=nearestGate
    return
  }

  if(nearestSwitch<0){
    state.notice='Move closer to a light node or sealed area gate.'
    state.noticeTime=1.4
    return
  }
  if(level.mechanic==='echo'){
    if(nearestSwitch===state.echoStep){
      state.switches[nearestSwitch]=true
      state.echoStep+=1
      events.switchChanged=nearestSwitch
      state.notice='The echo answers.'
    }else{
      state.switches.fill(false)
      state.echoStep=0
      state.notice='The pattern faded. Listen and try again.'
    }
  }else{
    state.switches[nearestSwitch]=true
    events.switchChanged=nearestSwitch
    state.notice=level.switches[nearestSwitch].label+' awakened.'
  }
  state.noticeTime=1.8
}

function respawn(state:GameState) {
  state.player.x=state.checkpoint.x
  state.player.y=state.checkpoint.y
  state.player.vx=0
  state.player.vy=0
  state.deaths += 1
  state.notice='Your light returns at the last safe place.'
  state.noticeTime=2
}

export function stepGame(level:LevelDef,state:GameState,input:GameInput,dt:number):GameEvents {
  const events:GameEvents={}
  if (state.finished) return events
  const delta=clamp(dt,0,0.035)
  state.elapsed += delta
  state.pulseFlash=Math.max(0,state.pulseFlash-delta)
  state.shieldTimer=Math.max(0,state.shieldTimer-delta)
  state.noticeTime=Math.max(0,state.noticeTime-delta)
  const player=state.player
  const wasGrounded=player.grounded

  if (input.gravity && (level.ability==='gravity' || level.ability==='multi')) {
    state.gravityInverted=!state.gravityInverted
    player.vy *= 0.3
    state.notice=state.gravityInverted?'Gravity turned upside down.':'Gravity restored.'
    state.noticeTime=1.6
  }

  if (input.pulse && (level.ability==='pulse' || level.ability==='multi')) {
    state.pulseFlash=0.45
    let revealedAny=false
    for (let i=0;i<level.fragments.length;i++) {
      if (level.fragments[i].kind==='hidden' && !state.revealed[i] && distance(player,level.fragments[i])<230) {
        state.revealed[i]=true
        revealedAny=true
      }
    }
    if (revealedAny) state.notice='A hidden fragment reveals itself.'
    else if (['beam','deep-core','signal','finale'].includes(level.mechanic) && state.switches.every(Boolean)) {
      state.pulseComplete=true
      state.notice='The light connects. The mechanism responds.'
    } else state.notice='The pulse travels through the world.'
    state.noticeTime=1.6
  }

  if (input.action) activateNearbySwitch(level,state,events)

  if (input.charge && (level.ability==='attraction' || level.ability==='multi')) {
    state.energy=clamp(state.energy+delta*58,0,100)
    if (state.energy>=100 && !state.bridgeActive && level.mechanic==='bridge') {
      state.bridgeActive=true
      state.notice='The particles connect. The bridge is alive!'
      state.noticeTime=3
    }
  } else if (!input.charge) {
    state.energy=Math.max(0,state.energy-delta*18)
  }

  if (input.shield && (level.ability==='shield' || level.ability==='multi')) state.shieldTimer=Math.max(state.shieldTimer,0.16)

  const horizontal=(Number(input.right)-Number(input.left))
  const maxSpeed=level.water?205:260
  const acceleration=level.water?680:1120
  player.vx += horizontal*acceleration*delta
  if (!horizontal) player.vx *= Math.pow(level.water?0.94:0.82,delta*60)
  player.vx=clamp(player.vx,-maxSpeed,maxSpeed)
  if (horizontal) player.facing=horizontal>0?1:-1

  if (input.jump && wasGrounded) {
    player.vy=level.water?-320:-590
    player.grounded=false
  } else if (input.jump && level.water && !wasGrounded) {
    player.vy -= 570*delta
  }

  const gravity=(state.gravityInverted?-1:1)*980*level.gravity*(level.water?0.47:1)
  player.vy=clamp(player.vy+gravity*delta,-720,720)

  if (level.current>0) {
    for (let i=0;i<3;i++) {
      const cx=235+i*255
      const cy=235+(i%2)*145
      const dx=player.x-cx
      const dy=player.y-cy
      const d=Math.hypot(dx,dy)
      if (d<150 && d>1) {
        const force=(1-d/150)*level.current*165
        player.vx += (-dy/d)*force*delta
        player.vy += (dx/d)*force*delta
      }
    }
  }

  if (input.charge && (level.ability==='attraction' || level.ability==='multi')) {
    for (let i=0;i<level.fragments.length;i++) {
      if (state.collected[i]) continue
      const fragment=level.fragments[i]
      const d=distance(player,fragment)
      if (fragment.kind==='hidden' && !state.revealed[i] && d<155) {
        state.revealed[i]=true
        state.notice='The attraction field reveals a hidden memory.'
        state.noticeTime=1.6
      }
      if (!state.revealed[i] || d<28 || d>=155) continue
      const pull=(1-d/155)*620*delta
      player.vx += (fragment.x-player.x)/d*pull
      player.vy += (fragment.y-player.y)/d*pull
    }
  }

  const oldY=player.y
  const worldWidth=getWorldWidth(level)
  const previousX=player.x
  const proposedX=clamp(player.x+player.vx*delta,PLAYER_RADIUS,worldWidth-PLAYER_RADIUS)
  const blockingGate=(level.areaGates??[]).find((gate,index)=>!state.areaGates[index]&&previousX<=gate.x-PLAYER_RADIUS&&proposedX+PLAYER_RADIUS>=gate.x)
  if(blockingGate){
    player.x=blockingGate.x-PLAYER_RADIUS
    player.vx=0
    if(state.noticeTime<=0){
      const index=level.areaGates?.indexOf(blockingGate)??-1
      const found=blockingGate.fragmentIndices.filter(fragmentIndex=>state.collected[fragmentIndex]).length
      const missing=Math.max(0,blockingGate.requiredFragments-found)
      state.notice=missing>0?`The way is sealed. Find ${missing} more fragment${missing===1?'':'s'} in this area.`:`The ${blockingGate.label} is waiting. Press ACTION nearby.`
      state.noticeTime=1.7
      if(index>=0)state.noticeTime=1.7
    }
  }else{
    player.x=proposedX
  }
  let newY=player.y+player.vy*delta
  state.platformRects=level.platforms.map((platform)=>platformAt(platform,state.elapsed))
  if (state.bridgeActive && level.mechanic==='bridge') state.platformRects.push({x:270,y:535,w:390,h:20})
  player.grounded=false
  if (!state.gravityInverted && player.vy>=0) {
    for (const platform of state.platformRects) {
      const crossed=oldY+PLAYER_RADIUS<=platform.y+4 && newY+PLAYER_RADIUS>=platform.y
      if (crossed && player.x+PLAYER_RADIUS>platform.x && player.x-PLAYER_RADIUS<platform.x+platform.w) {
        newY=platform.y-PLAYER_RADIUS
        player.vy=0
        player.grounded=true
      }
    }
  } else if (state.gravityInverted && player.vy<=0) {
    for (const platform of state.platformRects) {
      const crossed=oldY-PLAYER_RADIUS>=platform.y+platform.h-4 && newY-PLAYER_RADIUS<=platform.y+platform.h
      if (crossed && player.x+PLAYER_RADIUS>platform.x && player.x-PLAYER_RADIUS<platform.x+platform.w) {
        newY=platform.y+platform.h+PLAYER_RADIUS
        player.vy=0
        player.grounded=true
      }
    }
  }

  if (!state.gravityInverted && newY+PLAYER_RADIUS>=565) {
    newY=565-PLAYER_RADIUS
    player.vy=0
    player.grounded=true
  }
  if (state.gravityInverted && newY-PLAYER_RADIUS<=35) {
    newY=35+PLAYER_RADIUS
    player.vy=0
    player.grounded=true
  }
  player.y=newY

  if (player.grounded && player.y<545 && player.x>state.checkpoint.x+120) {
    state.checkpoint={x:player.x,y:player.y}
  }

  const trailPoint={x:player.x,y:player.y}
  if (level.mechanic==='trail') {
    const next=state.echoStep
    if(next<level.switches.length && distance(player,level.switches[next])<34) {
      state.switches[next]=true
      state.echoStep += 1
      events.switchChanged=next
      state.notice='Your trail reconnects a broken path.'
      state.noticeTime=1.5
    }
  }
  if (level.ability==='attraction' || level.ability==='multi') {
    for(let i=0;i<level.switches.length;i++) {
      if(!state.switches[i] && input.charge && distance(player,level.switches[i])<92 && state.energy>26) {
        state.switches[i]=true
        events.switchChanged=i
        state.notice=level.switches[i].label+' drawn into place.'
        state.noticeTime=1.5
      }
    }
  }
  if (state.trail.length===0 || distance(trailPoint,state.trail[state.trail.length-1])>9) {
    state.trail.push(trailPoint)
    if (state.trail.length>45) state.trail.shift()
  }

  for (let i=0;i<level.fragments.length;i++) {
    if (state.collected[i] || !state.revealed[i]) continue
    const fragment=level.fragments[i]
    if (distance(player,fragment)<28) {
      state.collected[i]=true
      events.collectedIndex=i
      state.notice=fragment.kind==='challenge'?'Challenge fragment found!':fragment.kind==='hidden'?'A hidden memory recovered.':'Light fragment collected.'
      state.noticeTime=1.8
    }
  }

  if (!input.shield || state.shieldTimer<=0) {
    for (const hazard of level.hazards as HazardDef[]) {
      if (player.x+PLAYER_RADIUS>hazard.x && player.x-PLAYER_RADIUS<hazard.x+hazard.w && player.y+PLAYER_RADIUS>hazard.y && player.y-PLAYER_RADIUS<hazard.y+hazard.h) {
        respawn(state)
        events.died=true
        break
      }
    }
  }

  if (getExitReady(level,state) && distance(player,level.exit)<72) {
    state.finished=true
    events.completed=true
    state.notice='You restored a little more light to the universe.'
    state.noticeTime=5
  }
  return events
}

export function calculateRewards(state:GameState) {
  const completion=1
  const optional=state.collected.some((value,index)=>value && index>0)?1:0
  const challenge=state.collected.some((value,index)=>value && index===state.collected.length-1)?1:0
  return { completion, optional, challenge: state.deaths===0?challenge:0, total: completion+optional+(state.deaths===0?challenge:0) }
}
