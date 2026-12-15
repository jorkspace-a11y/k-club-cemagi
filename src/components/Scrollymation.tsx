import { useEffect, useRef, useState } from 'react'

const FRAME_COUNT = 534
const SCROLL_LENGTH_VH = 700 // total scroll distance for the whole sequence
const INTRO_FADE_END = 0.035 // intro copy is gone by this progress
const MID_BEAT_CENTER = 300 / (FRAME_COUNT - 1) // frame 300 = the moment the camera enters the villa
const MID_BEAT_WIDTH = 0.045
const ARRIVAL_START = 0.94 // final "K Club Cemagi" beat

const shots = [4, 2, 1, 0]

function ramp(x: number, a: number, b: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// A symmetric bump that rises then falls back to 0 â€” for the brief mid-scroll label.
function bump(x: number, center: number, width: number) {
  const t = Math.abs(x - center) / width
  return t >= 1 ? 0 : 1 - t * t * (3 - 2 * t)
}

export default function Scrollymation() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const introRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLDivElement>(null)
  const midRef = useRef<HTMLDivElement>(null)
  const arrivalRef = useRef<HTMLDivElement>(null)
  const [progressPct,setProgressPct]=useState(0)
  const [ready,setReady]=useState(false)

  useEffect(()=>{
    const section=sectionRef.current!
    const stage=stageRef.current!
    const photos=Array.from(stage.querySelectorAll('img'))
    let disposed=false, loaded=0, task=0
    photos.forEach(img=>img.decode().catch(()=>undefined).then(()=>{
      if(disposed)return
      setProgressPct(++loaded*25)
      if(loaded===4)setReady(true)
    }))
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


    // Each photograph is a projection plane in a 720 by 405 reference view.
    // Map a rectangular source onto four measured corners, retaining perspective.
    const full=[0,0,720,0,720,405,0,405]
    function mix(a:number[],b:number[],t:number){
      return a.map((v,i)=>v+(b[i]-v)*t)
    }
    function project(q:number[]){
      const [x,y,b,c,d,e,f,g]=q
      const ux=b-d,uy=c-e,vx=f-d,vy=g-e
      const sx=x-b+d-f,sy=y-c+e-g,det=ux*vy-uy*vx
      const u=(sx*vy-sy*vx)/det,v=(ux*sy-uy*sx)/det
      return 'matrix3d('+[(b-x+u*b)/720,(c-y+u*c)/720,0,u/720,
        (f-x+v*f)/405,(g-y+v*g)/405,0,v/405,0,0,1,0,x,y,0,1].join(',')+')'
    }
    function update(){
      task=0
      const w=stage.clientWidth,h=stage.clientHeight
      const progress=Math.max(0,Math.min(1,-section.getBoundingClientRect().top/(section.offsetHeight-h)))
      const t=Math.round(progress*(FRAME_COUNT-1))/(FRAME_COUNT-1)
      syncText(progress)
      const fit=Math.max(w/720,h/405)
      const still=matchMedia('(prefers-reduced-motion: reduce)').matches
      const view=still?Math.round(t*3): -1
      photos.forEach(img=>img.style.opacity='0')
      function place(i:number,quad:number[],opacity:number,zoom=1,x=360,y=202.5){
        if(opacity<=0)return
        const img=photos[i], scale=fit*zoom
        img.style.transform='translate3d('+w/2+'px,'+h/2+'px,0) scale('+scale+') translate('+(-x)+'px,'+(-y)+'px) '+project(quad)
        const feather = still ? 0 : i===1 ? (t<.43 ? 1-ramp(t,.30,.43) : ramp(t,.43,.52)) : i===3 ? 1-ramp(t,.87,.965) : 0
        const edge=feather*18
        img.style.maskImage=edge>0 ? ['right','bottom'].map(d=>'linear-gradient(to '+d+',transparent,black '+edge+'%,black '+(100-edge)+'%,transparent)').join(',') : 'none'
        img.style.maskComposite='intersect'
        img.style.opacity=String(opacity)
      }
      if(still){place(view,full,1);return}
      if(t<.43){
        // The glass opening and the far living room wall share a sight line.
        const travel=ramp(t,.012,.43)
        const z=Math.pow(6.8,travel)
        const x=360-10*travel,y=202.5-28*travel
        const inside=[297,151,403,119,403,221,297,207]
        place(0,full,1,z,x,y)
        const q=mix(inside,full.map((v,i)=>(v-(i%2?202.5:360))/z+(i%2?y:x)),ramp(t,.16,.43))
        place(1,q,ramp(t,.1,.27),z,x,y)
      }else if(t<.74){
        // Pull back from the timber wall into the wider dining-room photograph.
        const k=ramp(t,.43,.74)
        const z=Math.pow(4.55,1-k)
        const x=360+137*(1-k),y=202.5-57*(1-k)
        place(2,full,1,z,x,y)
        const target=[392,86,633,71,595,219,391,187]
        const center=full.map((v,i)=>(v-(i%2?202.5:360))/z+(i%2?y:x))
        place(1,mix(center,target,k),1-ramp(t,.475,.565),z,x,y)
        photos[1].style.zIndex='2'
      }else{
        // Move left through the pool-facing glazing and widen out over the water.
        const k=ramp(t,.74,.986)
        const z=Math.pow(3.95,k)
        const x=360-194*k,y=202.5-46*k
        place(2,full,1,z,x,y)
        const glass=[18,16,252,66,253,209,16,285]
        const end=full.map((v,i)=>(v-(i%2?202.5:360))/z+(i%2?y:x))
        place(3,mix(glass,end,ramp(t,.775,.965)),ramp(t,.778,.858),z,x,y)
      }
    }
    function request(){if(!task)task=requestAnimationFrame(update)}
    addEventListener('scroll',request,{passive:true})
    addEventListener('resize',request)
    update()
    return ()=>{
      disposed=true
      cancelAnimationFrame(task)
      removeEventListener('scroll',request)
      removeEventListener('resize',request)
    }
  },[])

  return (
    <div ref={sectionRef} id="villa" className="relative w-full" style={{ height: `${SCROLL_LENGTH_VH}vh` }}>
      <section className="sticky top-0 h-screen w-full overflow-hidden bg-[#0a0a08]">
        {/* Preloader */}
        <div
          className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-5 bg-[#0a0a08] transition-opacity duration-700"
          style={{ opacity: ready ? 0 : 1, pointerEvents: ready ? 'none' : 'auto' }}
        >
          <span
            className="text-white/85 text-[15px] tracking-[0.06em]"
            style={{ fontFamily: 'var(--font-display)', fontWeight: 500 }}
          >
            K Club Cemagi
          </span>
          <div className="w-52 h-[2px] rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.12)' }}>
            <div
              className="h-full rounded-full"
              style={{ width: `${progressPct}%`, background: '#e7d9b8', transition: 'width 0.15s ease' }}
            />
          </div>
          <span className="text-white/40 text-[12px] tabular-nums">{progressPct}%</span>
        </div>

        <div ref={stageRef} aria-label="Villa 3 photo tour" className="absolute inset-0 overflow-hidden">
          {shots.map((shot,i) => (
            <img key={shot} src={'./assets/unit3-'+shot+'.jpg'} alt={['Pool entrance','Living room','Dining room','Pool'][i]}
              className="absolute top-0 left-0 max-w-none" width="720" height="405"
              style={{width:720,height:405,transformOrigin:'0 0',willChange:'transform',opacity:0}}/>
          ))}
        </div>

        {/* Legibility scrims */}
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-black/45 via-transparent to-black/55" />

        {/* Intro copy */}
        <div
          ref={introRef}
          style={{background:"linear-gradient(90deg,rgba(0,0,0,.60),transparent 78%)",transition:"opacity .4s ease,transform .4s ease"}} className="relative z-10 h-full flex flex-col justify-center px-6 md:px-12 lg:px-16"

        >
          <div className="max-w-lg">
            <span
              className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] tracking-[0.2em] uppercase text-white/75"
              style={{ background: 'rgba(20,20,16,0.55)', border: '1px solid rgba(255,255,255,0.12)', fontWeight: 500 }}
            >
              Villa 3 · Photo tour
            </span>
            <h1
              className="mt-6 text-[clamp(2.3rem,5.4vw,3.75rem)] leading-[1.07] tracking-[-0.02em] text-white"
              style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}
            >
              K Club Cemagi
              <br />
              Bali, Indonesia
            </h1>
            <p className="mt-5 text-white/95 text-[15px] md:text-[16.5px] leading-[1.72] max-w-md" style={{ fontWeight: 400 }}>
              Four private pool villas, five minutes on foot from Cemagi Beach. From $399,000.
            </p>
          </div>
        </div>

        {/* Scroll hint */}
        <div
          ref={hintRef}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 pointer-events-none"
        >
          <span className="text-white/55 text-[11px] tracking-[0.22em] uppercase">Scroll to begin</span>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-white/50 animate-bounce">
            <path d="M3.5 6l4.5 4.5L12.5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        {/* Mid beat â€” appears as the camera crosses the threshold into the villa */}
        <div
          ref={midRef}
          className="absolute inset-x-0 bottom-14 z-10 flex justify-center pointer-events-none"
          style={{ opacity: 0 }}
        >
          <span
            className="text-white text-[13px] tracking-[0.28em] uppercase px-4 py-2 rounded-full"
            style={{ background: 'rgba(10,10,8,0.5)', border: '1px solid rgba(255,255,255,0.14)', fontWeight: 500 }}
          >
            Villa 3 · Dining room
          </span>
        </div>

        {/* Arrival beat â€” the final poolside reveal */}
        <div
          ref={arrivalRef}
          className="absolute inset-0 z-20 flex flex-col items-center justify-end text-center px-6 pb-20 pointer-events-none"
          style={{ opacity: 0 }}
        >
          <span className="text-[11px] tracking-[0.4em] uppercase text-white/70" style={{ fontWeight: 500 }}>
            Villa 3 · Private pool
          </span>
          <h2
            className="mt-4 text-white text-[clamp(2.2rem,5.4vw,3.6rem)] leading-[1.05]"
            style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}
          >
            K Club Cemagi
          </h2>
        </div>
      </section>
    </div>
  )
}
