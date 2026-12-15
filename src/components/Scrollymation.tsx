import { useEffect, useRef, useState } from 'react'

const FRAME_COUNT = 534
const SCROLL_LENGTH_VH = 700 // total scroll distance for the whole sequence
const INTRO_FADE_END = 0.035 // intro copy is gone by this progress
const MID_BEAT_CENTER = 300 / (FRAME_COUNT - 1) // frame 300 = the moment the camera enters the villa
const MID_BEAT_WIDTH = 0.045
const ARRIVAL_START = 0.94 // final "K Club Cemagi" beat

const framePath = (i: number) => `./frames/frame-${String(i).padStart(4, '0')}.jpg`

function ramp(x: number, a: number, b: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// A symmetric bump that rises then falls back to 0 — for the brief mid-scroll label.
function bump(x: number, center: number, width: number) {
  const t = Math.abs(x - center) / width
  return t >= 1 ? 0 : 1 - t * t * (3 - 2 * t)
}

export default function Scrollymation() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const introRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLDivElement>(null)
  const midRef = useRef<HTMLDivElement>(null)
  const arrivalRef = useRef<HTMLDivElement>(null)

  const scrub = useRef<HTMLInputElement>(null)
  const imagesRef = useRef<HTMLImageElement[]>([])
  const drawnFrameRef = useRef(-1)
  const tickingRef = useRef(false)
  const loadedCountRef = useRef(0)

  const [progressPct, setProgressPct] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    if (!section || !canvas) return
    loadedCountRef.current = 0
    const ctx = canvas.getContext('2d')!
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'medium'

    let destRect = { dx: 0, dy: 0, dw: 0, dh: 0 }
    let disposed = false

    function computeRect() {
      const w = canvas!.clientWidth
      const h = canvas!.clientHeight
      const img = imagesRef.current[0]
      const ir = img && img.naturalWidth ? img.naturalWidth / img.naturalHeight : 16 / 9
      const cr = w / h
      if (cr > ir) destRect = { dw: w, dh: w / ir, dx: 0, dy: (h - w / ir) / 2 }
      else destRect = { dh: h, dw: h * ir, dy: 0, dx: (w - h * ir) / 2 }
    }

    function drawFrame(index: number) {
      const img = imagesRef.current[index]
      if (!img || !img.complete || img.naturalWidth === 0) return
      drawnFrameRef.current = index
      const { dx, dy, dw, dh } = destRect
      ctx.clearRect(0, 0, canvas!.clientWidth, canvas!.clientHeight)
      ctx.drawImage(img, dx * (1 + .74 * ramp(index, 410, 533)), dy, dw, dh)
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25)
      const w = section!.clientWidth
      const h = canvas!.parentElement!.clientHeight
      canvas!.width = Math.round(w * dpr)
      canvas!.height = Math.round(h * dpr)
      canvas!.style.width = w + 'px'
      canvas!.style.height = h + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'medium'
      computeRect()
      drawFrame(Math.max(0, drawnFrameRef.current))
    }

    function syncText(progress: number) {
      if (introRef.current) {
        const fade = 1 - Math.min(1, progress / INTRO_FADE_END)
        introRef.current.style.opacity = String(fade)
        introRef.current.style.transform = `translateY(${(1 - fade) * -20}px)`
        introRef.current.style.pointerEvents = progress > INTRO_FADE_END ? 'none' : 'auto'
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = String(1 - Math.min(1, progress / 0.015))
      }
      if (midRef.current) {
        midRef.current.style.opacity = String(bump(progress, MID_BEAT_CENTER, MID_BEAT_WIDTH))
      }
      if (arrivalRef.current) {
        arrivalRef.current.style.opacity = String(ramp(progress, ARRIVAL_START, 1))
      }
    }

    let displayed = -1
    let previousTime = 0
    function update(time = performance.now()) {
      tickingRef.current = false
      if (disposed) return
      const rect = section!.getBoundingClientRect()
      const total = rect.height - window.innerHeight
      const progress = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0

      if (scrub.current) {
        scrub.current.value = String(Math.round(progress * 533))
        scrub.current.style.setProperty('--position', progress * 100 + '%')
      }
      const frame = Math.min(FRAME_COUNT - 1, Math.round(progress * (FRAME_COUNT - 1)))
      // Ease coarse wheel steps. A direct seek always tracks the pointer.
      const elapsed = Math.min(36, time - previousTime)
      previousTime = time
      const delta = frame - displayed
      if (displayed < 0 || Math.abs(delta) < .5 || Math.abs(delta) > 60 ||
          scrub.current?.matches(':active') || rect.bottom < innerHeight) {
        displayed = frame
      } else {
        displayed += delta * (1 - Math.exp(-elapsed / 42))
        onScroll()
      }
      const target = Math.round(displayed)
      for (let offset = 0; offset < FRAME_COUNT; offset++) {
        const nearest = imagesRef.current[target-offset]?.naturalWidth ? target-offset : target+offset
        if (!imagesRef.current[nearest]?.naturalWidth) continue
        if (nearest !== drawnFrameRef.current) drawFrame(nearest)
        break
      }
      syncText(displayed / (FRAME_COUNT - 1))
      // Clear the arrival title before it passes under the fixed navigation.
      if (arrivalRef.current && rect.bottom < window.innerHeight) {
        arrivalRef.current.style.opacity = String(ramp(rect.bottom, 260, 420))
      }
    }

    function onScroll() {
      if (tickingRef.current) return
      tickingRef.current = true
      requestAnimationFrame(update)
    }

    // Decode chapter stops and a sparse pass first for early scrubbing.
    const images: HTMLImageElement[] = new Array(FRAME_COUNT)
    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image()
      img.decoding = 'async'
      images[i] = img
    }
    imagesRef.current = images

    const progressInterval = window.setInterval(() => {
      setProgressPct(Math.round((loadedCountRef.current / FRAME_COUNT) * 100))
    }, 80)

    // Skip the throwaway StrictMode mount before requesting the sequence.
    queueMicrotask(() => {
      if (disposed) return
      const order = new Set([0, 167, 343, 533])
      for (const stride of [16, 8, 4, 2, 1]) {
        for (let k = 0; k < FRAME_COUNT; k += stride) order.add(k)
      }
      Promise.all(Array.from(order, async k => {
        const img = images[k]
        img.src = framePath(k + 1)
        try {
          await img.decode()
        } catch {
          if (disposed) return
          img.src = framePath(k + 1) + '?retry=1'
          await img.decode().catch(() => undefined)
        }
        if (disposed) return
        if (++loadedCountRef.current === 1) resize()
        onScroll()
      })).then(() => {
        if (disposed) return
        window.clearInterval(progressInterval)
        setProgressPct(100)
        onScroll()
        setReady(true)
      })
    })

    window.addEventListener('resize', resize)
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      disposed = true
      window.clearInterval(progressInterval)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  function seek(frame: number, animate = false) {
    const section = sectionRef.current!
    const distance = section.offsetHeight - innerHeight
    const top = scrollY + section.getBoundingClientRect().top + distance * frame / (FRAME_COUNT - 1)
    scrollTo({top, behavior: animate && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant'})
  }

  return (
    <div ref={sectionRef} id="villa" className="relative w-full" style={{ height: `${SCROLL_LENGTH_VH}vh` }}>
      <section className="sticky top-0 h-screen w-full overflow-hidden stage">
        <img className="poster" src={framePath(1)} alt="Cemagi Beach, Bali" />
        <canvas ref={canvasRef} className="absolute inset-0" aria-label="Tour from Cemagi Beach through the villa to the pool"/>
        <div className="shade"/>
        <div ref={introRef} className="opening">
          <h1>Cemagi</h1>
          <p>Freehold villas in Bali &nbsp; / &nbsp; From $399,000</p>
        </div>
        <div ref={hintRef} className="hint">Scroll to tour ↓</div>
        <div ref={midRef} className="beat">Inside the villa</div>
        <div ref={arrivalRef} className="beat">The pool</div>
        <div className="timeline">
          <input aria-label="Scrub villa tour" ref={scrub} type="range" min="0" max={FRAME_COUNT-1} defaultValue="0" onChange={e=>seek(+e.currentTarget.value)} />
          <div>
            <button onClick={()=>seek(0,true)}>Beach</button>
            <button onClick={()=>seek(167,true)}>Entrance</button>
            <button onClick={()=>seek(343,true)}>Living room</button>
            <button onClick={()=>seek(533,true)}>Pool</button>
          </div>
        </div>
        {!ready && <div className="loading" style={{width:progressPct+'%'}}/>}
      </section>
    </div>
  )
}
