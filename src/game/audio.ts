type Effect = 'collect' | 'complete' | 'recover' | 'tap'
let context: AudioContext | null = null

function getContext() {
  if (typeof window === 'undefined') return null
  const Constructor = window.AudioContext
  if (!Constructor) return null
  if (!context) context = new Constructor()
  if (context.state === 'suspended') void context.resume()
  return context
}

export function startAmbientSound() {
  const audio = getContext()
  if (!audio) return () => undefined
  const master = audio.createGain()
  master.gain.setValueAtTime(0.0001, audio.currentTime)
  master.gain.exponentialRampToValueAtTime(0.025, audio.currentTime + 2.2)
  master.connect(audio.destination)

  const filter = audio.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 520
  filter.Q.value = 0.45
  filter.connect(master)

  const tones: OscillatorNode[] = []
  const levels = [0.34, 0.19, 0.1]
  const frequencies = [110, 164.81, 220]
  frequencies.forEach((frequency, index) => {
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = frequency
    oscillator.detune.value = index === 1 ? -4 : index === 2 ? 5 : 0
    gain.gain.value = levels[index]
    oscillator.connect(gain)
    gain.connect(filter)
    oscillator.start()
    tones.push(oscillator)
  })

  const pulse = audio.createOscillator()
  const pulseGain = audio.createGain()
  pulse.type = 'sine'
  pulse.frequency.value = 0.11
  pulseGain.gain.value = 0.004
  pulse.connect(pulseGain)
  pulseGain.connect(master.gain)
  pulse.start()

  let stopped = false
  return () => {
    if (stopped) return
    stopped = true
    const now = audio.currentTime
    master.gain.cancelScheduledValues(now)
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now)
    master.gain.exponentialRampToValueAtTime(0.0001, now + 0.6)
    window.setTimeout(() => {
      tones.forEach((tone) => { try { tone.stop() } catch { /* already stopped */ } })
      try { pulse.stop() } catch { /* already stopped */ }
      master.disconnect()
      filter.disconnect()
    }, 700)
  }
}

export function playEffect(effect: Effect) {
  const audio = getContext()
  if (!audio) return
  const now = audio.currentTime
  const notes: Record<Effect, number[]> = {
    collect: [660, 880],
    complete: [523.25, 659.25, 783.99],
    recover: [180, 140],
    tap: [440],
  }
  const durations: Record<Effect, number> = {
    collect: 0.16,
    complete: 0.42,
    recover: 0.23,
    tap: 0.08,
  }
  const master = audio.createGain()
  master.gain.setValueAtTime(0.0001, now)
  master.gain.exponentialRampToValueAtTime(effect === 'tap' ? 0.018 : 0.045, now + 0.012)
  master.gain.exponentialRampToValueAtTime(0.0001, now + durations[effect])
  master.connect(audio.destination)
  notes[effect].forEach((frequency, index) => {
    const oscillator = audio.createOscillator()
    oscillator.type = effect === 'recover' ? 'triangle' : 'sine'
    oscillator.frequency.setValueAtTime(frequency, now + index * 0.075)
    oscillator.connect(master)
    oscillator.start(now + index * 0.075)
    oscillator.stop(now + durations[effect])
  })
  window.setTimeout(() => master.disconnect(), durations[effect] * 1000 + 80)
}
