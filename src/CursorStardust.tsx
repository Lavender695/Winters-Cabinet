import { useEffect, useRef } from 'react'

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  born: number
  life: number
  radius: number
  warm: boolean
  star: boolean
}

export default function CursorStardust() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const particles: Particle[] = []
    let frame = 0
    let lastX = -100
    let lastY = -100
    let lastTime = 0
    let width = 0
    let height = 0

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas!.width = Math.round(width * ratio)
      canvas!.height = Math.round(height * ratio)
      canvas!.style.width = `${width}px`
      canvas!.style.height = `${height}px`
      context!.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    function draw(now: number) {
      frame = 0
      context!.clearRect(0, 0, width, height)
      context!.globalCompositeOperation = 'screen'

      for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i]
        const progress = (now - particle.born) / particle.life
        if (progress >= 1) {
          particles.splice(i, 1)
          continue
        }
        const opacity = Math.pow(1 - progress, 1.8) * 0.42
        const x = particle.x + particle.vx * progress
        const y = particle.y + particle.vy * progress
        const radius = particle.radius * (1 + progress * 0.7)
        const glow = context!.createRadialGradient(x, y, 0, x, y, radius * 4)
        const color = particle.warm ? '226, 205, 159' : '235, 246, 250'
        glow.addColorStop(0, `rgba(${color}, ${opacity})`)
        glow.addColorStop(0.25, `rgba(${color}, ${opacity * 0.38})`)
        glow.addColorStop(1, `rgba(${color}, 0)`)
        context!.fillStyle = glow
        context!.beginPath()
        context!.arc(x, y, radius * 4, 0, Math.PI * 2)
        context!.fill()

        if (particle.star) {
          context!.strokeStyle = `rgba(${color}, ${opacity * 0.8})`
          context!.lineWidth = 0.6
          context!.beginPath()
          context!.moveTo(x - radius * 2, y)
          context!.lineTo(x + radius * 2, y)
          context!.moveTo(x, y - radius * 2)
          context!.lineTo(x, y + radius * 2)
          context!.stroke()
        }
      }

      context!.globalCompositeOperation = 'source-over'
      if (particles.length) frame = requestAnimationFrame(draw)
    }

    function move(event: PointerEvent) {
      if (!finePointer.matches || reducedMotion.matches || event.pointerType !== 'mouse') return
      const now = performance.now()
      const distance = Math.hypot(event.clientX - lastX, event.clientY - lastY)
      if (distance < 19 || now - lastTime < 28) return
      lastX = event.clientX
      lastY = event.clientY
      lastTime = now
      const angle = Math.random() * Math.PI * 2
      const speed = 12 + Math.random() * 32
      particles.push({
        x: event.clientX + (Math.random() - 0.5) * 8,
        y: event.clientY + (Math.random() - 0.5) * 8,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        born: now,
        life: 430 + Math.random() * 410,
        radius: 1 + Math.random() * 3.1,
        warm: Math.random() < 0.28,
        star: Math.random() < 0.22,
      })
      if (particles.length > 24) particles.shift()
      if (!frame) frame = requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return <canvas ref={canvasRef} className="cursor-stardust" aria-hidden="true" />
}
