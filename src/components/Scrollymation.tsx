import { useEffect, useRef, useState } from 'react'

const FRAME_COUNT = 534
const MID_BEAT_CENTER = 300 / (FRAME_COUNT - 1)
const MID_BEAT_WIDTH = 0.045

function smooth(t: number) {
  const x = Math.min(1, Math.max(0, t))
  return x*x*(3-2*x)
}

export default function Scrollymation() {
  const section = useRef<HTMLDivElement>(null)
  const reel = useRef<HTMLVideoElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [paused,setPaused] = useState(false)
  const intro = useRef<HTMLDivElement>(null)
  const hint = useRef<HTMLButtonElement>(null)
  const middle = useRef<HTMLDivElement>(null)
  const arrival = useRef<HTMLDivElement>(null)
  const loader = useRef<HTMLDivElement>(null)
  const viewer = useRef<HTMLDialogElement>(null)
  const film = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = reel.current!
    const container = section.current!
    const screen = canvas.current!
    const ctx = screen.getContext('2d')!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const frames = FRAME_COUNT
    const sheets = new Map<number, HTMLImageElement>()
    let raf = 0, disposed = false, drawn = -1, desired = 0
    let visible = true
    let initial = 0
    const loaded = new Set<number>()
    function report(n:number){
      if(disposed || loaded.has(n))return
      loaded.add(n)
      if(n>3)return
      initial++
      loader.current!.style.setProperty('--load',initial*25+'%')
      loader.current!.querySelector('output')!.value=initial*25+'%'
      if(initial===4)loader.current!.style.opacity='0'
    }
    function playback() {
      if (!visible || paused || motion.matches || viewer.current?.open || document.hidden) video.pause()
      else video.play().catch(() => {})
    }
    function requestSheet(n:number) {
      if (n < 0 || n >= Math.ceil(frames/9) || sheets.has(n)) return
      const image = new Image()
      sheets.set(n, image)
      image.decoding = 'async'
      image.onload = async () => {
        await image.decode().catch(()=>{})
        if (!disposed) { report(n); schedule() }
      }
      image.onerror = () => { report(n); sheets.delete(n) }
      image.src = './assets/approach/'+String(n+1).padStart(2,'0')+'.jpg'
    }
    function draw(){
      const id = Math.floor(desired/9)
      requestSheet(id)
      const direction = desired >= drawn ? 1 : -1
      for (const delta of [direction,-direction,2*direction,3*direction]) requestSheet(id+delta)
      for (const i of sheets.keys()) if(Math.abs(i-id)>4) sheets.delete(i)
      const img = sheets.get(id)
      if(!img?.naturalWidth || drawn===desired)return
      const w=screen.width, h=screen.height
      const scale=Math.max(w/1152,h/648)
      const sw=w/scale, sh=h/scale
      ctx.drawImage(img,desired%3*1152+(1152-sw)/2,Math.floor(desired%9/3)*648+(648-sh)/2,sw,sh,0,0,w,h)
      drawn=desired
      screen.dataset.frame=String(drawn)
    }
    function update() {
      raf = 0
      const distance=container.offsetHeight-screen.clientHeight
      const progress=motion.matches ? 0 : Math.max(0,Math.min(1,-container.getBoundingClientRect().top/Math.max(1,distance)))
      const opacity=Math.max(0,1-progress/.035)
      intro.current!.style.transform='translateY('+(-20*(1-opacity))+'px)'
      hint.current!.style.opacity=String(Math.max(0,1-progress/.015))
      hint.current!.inert=progress>=.015
      middle.current!.style.opacity=String(1-smooth(Math.abs(progress-MID_BEAT_CENTER)/MID_BEAT_WIDTH))
      const end=smooth((progress-.94)/.06)
      arrival.current!.style.opacity=String(end)
      arrival.current!.style.transform='translateY('+((1-end)*18)+'px)' 
      intro.current!.style.opacity=String(opacity)
      intro.current!.inert=opacity<.1
      desired=Math.round(progress*(frames-1))
      if(!motion.matches && container.getBoundingClientRect().bottom>0) draw()
      const fade=drawn<0 ? 0 : smooth(progress/.035)
      screen.style.opacity=String(fade)
      if(visible!==(fade<1)){visible=fade<1;playback()}
    }
    function schedule(){if(!raf)raf=requestAnimationFrame(update)}
    function resize(){
      const dpr=Math.min(devicePixelRatio,1.25)
      screen.width=Math.round(screen.clientWidth*dpr)
      screen.height=Math.round(screen.clientHeight*dpr)
      ctx.imageSmoothingQuality="medium"
      drawn=-1
      update()
      playback()
    }
    if(motion.matches || location.hash==='#compare')loader.current!.style.opacity='0'
    else [0,1,2,3].forEach(requestSheet)
    const timeout=window.setTimeout(()=>{loader.current!.style.opacity='0'},4500)
    resize()
    const modal=viewer.current!
    modal.addEventListener('close',playback)
    document.addEventListener('visibilitychange',playback)
    window.addEventListener('scroll',schedule,{passive:true})
    window.addEventListener('resize',resize)
    motion.addEventListener('change',resize)
    return ()=>{
      disposed=true
      clearTimeout(timeout)
      cancelAnimationFrame(raf)
      modal.removeEventListener('close',playback)
      document.removeEventListener('visibilitychange',playback)
      window.removeEventListener('scroll',schedule)
      window.removeEventListener('resize',resize)
      motion.removeEventListener('change',resize)
    }
  },[paused])

  function watch() {
    reel.current!.pause()
    viewer.current!.showModal()
    film.current!.play().catch(() => { /* Native controls remain available. */ })
  }

  return (
    <div id="villa" ref={section} className="tour">
      <section className="tour-stage">
        <video ref={reel} src="./assets/coast.mp4" poster="./assets/coast.jpg" muted loop playsInline preload="auto" aria-label="Cemagi villa and coastline"/>
        <canvas ref={canvas} className="scrub" aria-label="Scroll through the villa to the coast"/>
        <div className="shade"/>
        <div className="preload" ref={loader}><span>K Club Cemagi</span><div/><output>0%</output></div>
        <div className="tour-intro" ref={intro}>
          <span className="place">Bali, Indonesia</span>
          <h1>K Club<br/>Cemagi</h1>
          <p>Private pool villas from $399,000</p>
          <button className="glass film-play" onClick={watch}>
            <svg aria-hidden="true" width="13" height="14" viewBox="0 0 13 14"><path fill="currentColor" d="M2 1v12l10-6z"/></svg>
            Watch film
          </button>
          <button className="glass pause-bg" aria-label={paused?'Play background':'Pause background'} onClick={()=>setPaused(!paused)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={paused?'M3 1L14 8 3 15Z':'M3 2h3v12H3zM10 2h3v12h-3z'}/></svg>
          </button>
        </div>
        <button ref={hint} className="cue" onClick={()=>window.scrollTo({top:section.current!.offsetHeight*.12,behavior:'smooth'})}>
          Scroll to begin
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="animate-bounce" aria-hidden="true"><path d="M3.5 6l4.5 4.5L12.5 6" stroke="currentColor" strokeWidth="1.5"/></svg>
        </button>
        <div className="interior" ref={middle}><span className="place">Inside the villa</span></div>
        <div className="arrival" ref={arrival}><span>Bali, Indonesia</span><h2>Cemagi</h2></div>
      </section>
      <dialog ref={viewer} aria-label="Cemagi film" className="full-film"
        onClose={()=>film.current!.pause()}>
        <video ref={film} controls playsInline preload="none" src="./assets/cemagi.mp4"/>
        <button className="glass close-gallery" aria-label="Close film" onClick={()=>viewer.current!.close()}>×</button>
      </dialog>
    </div>
  )
}

