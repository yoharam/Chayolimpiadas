const playTone = (freq, duration, type = 'sine') => {
  const ctx = new (window.AudioContext || window.webkitAudioContext)()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  
  osc.type = type
  osc.frequency.value = freq
  gain.gain.value = 0.3
  
  osc.connect(gain)
  gain.connect(ctx.destination)
  
  osc.start()
  osc.stop(ctx.currentTime + duration)
}

export const playAtacar = () => {
  playTone(200, 0.1, 'square')
  setTimeout(() => playTone(300, 0.1, 'square'), 100)
}

export const playBonus = () => {
  playTone(400, 0.15, 'sine')
  setTimeout(() => playTone(500, 0.15, 'sine'), 100)
  setTimeout(() => playTone(600, 0.2, 'sine'), 200)
}

export const playHumillar = () => {
  playTone(150, 0.2, 'sawtooth')
  setTimeout(() => playTone(100, 0.3, 'sawtooth'), 150)
}