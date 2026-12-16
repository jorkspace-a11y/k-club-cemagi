import {useLayoutEffect, useRef, useState} from 'react'

const shore=matchMedia('(orientation: portrait)').matches?'./cemagi/shore-mobile':'./cemagi/shore'
function startVideo(video:HTMLVideoElement){
  video.muted=true
  if(video.networkState===video.NETWORK_NO_SOURCE)video.src=shore+'.mp4'
  void video.play().catch(()=>{}) // The play button remains available if autoplay is blocked.
}

const count = 534
const path = (i:number) => './frames/frame-'+String(i+1).padStart(4,'0')+'.jpg'
const clamp = (x:number) => Math.max(0,Math.min(1,x))
function smooth(x:number){
  const t=clamp(x)
  return t*t*(3-2*t)
}

export default function Scrollymation(){
  const root=useRef<HTMLDivElement>(null)
  const screen=useRef<HTMLCanvasElement>(null)
  // Reuse the player started by the HTML parser without restarting its download.
  const video=document.getElementById('beach') as HTMLVideoElement
  const paused=useRef(false)
  const [playing,setPlaying]=useState(false)
  const [still,setStill]=useState(false)
  useLayoutEffect(()=>{
    const section=root.current!
    const canvas=screen.current!
    canvas.after(video)
    const sync=()=>setPlaying(!video.paused)
    video.addEventListener('playing',sync)
    video.addEventListener('pause',sync)
    const cleanup=()=>{
      video.removeEventListener('playing',sync)
      video.removeEventListener('pause',sync)
      video.pause()
    }
    queueMicrotask(sync)
    const toggle=section.querySelector<HTMLButtonElement>('.beach-toggle')!
    const ctx=canvas.getContext('2d')
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    if(!ctx || reduced.matches){
      toggle.hidden=false
      video.pause()
      video.removeAttribute('autoplay')
      queueMicrotask(()=>setStill(true))
      return cleanup
    }
    let onBeach=false
    function playBeach(){
      toggle.hidden=!onBeach
      if(onBeach && !document.hidden && !paused.current){
        startVideo(video)
      }else video.pause()
    }
    const cache=new Map<number,HTMLImageElement>()
    const pending=new Set<number>()
    const failed=new Set<number>()
    let disposed=false, raf=0, displayed=-1, last=-1, previous=0, desired=0
    const limit=innerWidth<800?28:58
    const anchors=[0,167,300,420,533]
    let queue:number[]=[]
    const schedule=()=>{
      if(!raf && !disposed)raf=requestAnimationFrame(update)
    }
    function fill(){
      if(disposed)return
      while(pending.size<7 && queue.length){
        const i=queue.shift()!
        if(cache.has(i)||pending.has(i)||failed.has(i))continue
        pending.add(i)
        const img=new Image()
        img.decoding='async'
        img.src=path(i)
        img.decode().catch(async()=>{
          if(disposed)return
          img.src=path(i)+'?retry'
          await img.decode()
        }).then(()=>{
          if(disposed)return
          cache.set(i,img)
          if(cache.size>limit){
            let distance=-1, remove=-1
            for(const key of cache.keys()){
              const d=Math.abs(key-desired)
              if(!anchors.includes(key) && d>distance){remove=key;distance=d}
            }
            cache.delete(remove)
          }
          schedule()
        }).catch(()=>{
          failed.add(i)
          if(failed.size>=8){disposed=true;setStill(true)}
        }).finally(()=>{pending.delete(i);fill()})
      }
    }
    function update(time:number){
      raf=0
      if(disposed)return
      const rect=section.getBoundingClientRect()
      const visible=rect.top> -canvas.clientHeight*.09
      if(onBeach!==visible){
        onBeach=visible
        playBeach()
      }
      const range=rect.height-canvas.clientHeight
      if(range<=0 || rect.bottom<0)return
      const target=clamp(-rect.top/range)*(count-1)
      // Reserve startup bandwidth for the beach until playback or a real scroll.
      if(target===0 && video.readyState<2 && !cache.size)return
      if(!onBeach && !warming && !connection?.saveData){
        warming=true
        void warm()
        void warm()
      }
      const delta=target-displayed
      const elapsed=Math.min(40,time-previous)
      previous=time
      if(displayed<0||Math.abs(delta)>64||Math.abs(delta)<.35)displayed=target
      else{
        displayed+=delta*(1-Math.exp(-elapsed/42))
        schedule()
      }
      const p=displayed/(count-1)
      section.style.setProperty('--surf',String(1-smooth(displayed/8)))
      section.style.setProperty('--intro',String(1-clamp(p/.035)))
      section.style.setProperty('--cue',String(1-clamp(p/.015)))
      section.style.setProperty('--inside',String(1-smooth(Math.abs(p-300/533)/.045)))
      section.style.setProperty('--pool',String(smooth((p-.94)/.06)))
      const index=Math.round(displayed)
      // Keep a small window of decoded frames around the current scroll position.
      if(index!==desired || !cache.size){
        desired=index
        const direction=delta<0?-1:1
        queue=[index,...anchors]
        for(let i=1;i<=Math.floor((limit-6)/2);i++)queue.push(index+i*direction,index-i*direction)
        queue=queue.filter(i=>i>=0 && i<count)
        fill()
      }
      let nearest=-1
      for(const i of cache.keys()){
        if(nearest<0||Math.abs(index-i)<Math.abs(index-nearest))nearest=i
      }
      if(nearest<0||last===nearest)return
      const img=cache.get(nearest)!
      // Match the stabilised beach crop as the drone starts moving inland.
      const crop=1-smooth(nearest/68)
      const scale=Math.max(canvas.width/img.width,canvas.height/img.height)*(1+.42*crop)
      const w=img.width*scale,h=img.height*scale
      const focus=.5+.34*smooth((nearest-410)/123)
      ctx!.drawImage(img,(canvas.width-w)*focus,(canvas.height-h)*(.5-.1*crop),w,h)
      last=nearest
    }
    function resize(){
      const dpr=Math.min(devicePixelRatio,1.25)
      canvas.width=Math.round(canvas.clientWidth*dpr)
      canvas.height=Math.round(canvas.clientHeight*dpr)
      ctx!.imageSmoothingQuality='medium'
      last=-1
      schedule()
    }
    // Warm the browser cache in coarse passes without decoding the full film.
    const controller=new AbortController()
    const connection=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection
    const sequence=new Set<number>()
    for(const stride of [12,6,3,1]){
      for(let i=stride;i<count;i+=stride)sequence.add(i)
    }
    const steps=sequence.values()
    async function warm(){
      for(const i of steps){
        if(disposed || section.getBoundingClientRect().bottom<=0)return
        if(cache.has(i) || pending.has(i))continue
        try{
          const response=await fetch(path(i),{signal:controller.signal,priority:'low',cache:'force-cache'})
          await response.blob()
        }catch{
          if(disposed)return
        }
      }
    }
    let warming=false
    video.addEventListener('playing',schedule)
    // Start before the first animation frame, including on a restored page.
    onBeach=section.getBoundingClientRect().top> -canvas.clientHeight*.09
    playBeach()
    resize()
    document.addEventListener('visibilitychange',playBeach)
    window.addEventListener('resize',resize)
    window.addEventListener('scroll',schedule,{passive:true})
    return ()=>{
      disposed=true
      cleanup()
      document.removeEventListener('visibilitychange',playBeach)
      video.removeEventListener('playing',schedule)
      controller.abort()
      cancelAnimationFrame(raf)
      window.removeEventListener('resize',resize)
      window.removeEventListener('scroll',schedule)
    }
  },[video])
  return <div id="villa" ref={root} className={still?'still':''} tabIndex={-1}>
    <div className="stage">
      <img src={shore+'.webp'} alt="Cemagi Beach from the water" fetchPriority="low"/>
      <canvas ref={screen} aria-label="From the coast through the villa entrance and living room to the pool"/>
      <button type="button" hidden className="beach-toggle" aria-label={playing?'Pause beach video':'Play beach video'}
        onClick={()=>{
          paused.current=!video.paused
          if(paused.current)video.pause()
          else startVideo(video)
        }}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d={playing?'M3 2h3v12H3zM10 2h3v12h-3z':'M3 1l11 7-11 7z'}/>
        </svg>
      </button>
      <div className="opening">
        <span>K Club Group</span>
        <h1>Freehold ownership<br/>at K Club Cemagi</h1>
      </div>
      <div className="cue">Scroll to tour <svg width="16" height="28" viewBox="0 0 16 28" fill="none" stroke="currentColor" aria-hidden="true"><path d="M8 0v26m-6-6 6 6 6-6"/></svg></div>
      <div className="inside">Living room</div><div className="pool">Private pool</div>
    </div>
    {still && <div className="static-tour"><img src={path(167)} alt="Villa entrance"/><img src={path(533)} alt="Pool terrace"/></div>}
  </div>
}
