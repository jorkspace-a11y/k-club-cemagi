import { useEffect, useRef } from 'react'
import { turn } from '../motion'

const COUNT = 265
const SHEETS = Math.ceil(COUNT/9)
const path = (sheet:number) => './assets/walk/'+String(sheet+1).padStart(2,'0')+'.jpg'

// Give the fast pan more scroll distance. Median filtering rejects moving foreground details.
const shifts = Array.from({length:COUNT},(_,i)=>{
  const samples=turn.slice(Math.max(0,i-96),Math.max(0,i-93))
  return [0,1].map(axis=>samples.length===3 ? samples.map(p=>p[axis]).sort((a,b)=>a-b)[1] : 0)
})
const stops=[0]
for(let i=1;i<COUNT;i++) stops.push(stops[i-1]+1+Math.abs(shifts[i-1][0])/12)
const length=stops[COUNT-1]

export default function Scrollymation(){
  const section=useRef<HTMLDivElement>(null)
  const canvas=useRef<HTMLCanvasElement>(null)
  const intro=useRef<HTMLDivElement>(null)
  const slider=useRef<HTMLInputElement>(null)
  const step=useRef<(amount:number)=>void>(()=>{})
  const action=useRef<HTMLButtonElement>(null)
  const back=useRef<HTMLButtonElement>(null)
  const loader=useRef<HTMLDivElement>(null)

  useEffect(()=>{
    const container=section.current!
    const screen=canvas.current!
    const ctx=screen.getContext('2d',{alpha:false})!
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    const abort=new AbortController()
    const images=new Map<number,HTMLImageElement>()
    const ready=new Set<number>()
    let raf=0, last=0, position=0, painted=-1
    let sw=0,sh=0, loaded=0, disposed=false
    const preload=loader.current!
    const track=slider.current!
    const stage=screen.parentElement!
    const preview=new Image()
    preview.onload=schedule
    preview.src='./assets/preview.jpg'
    let manual=0, dragging=false, origin=0, x=0, y=0, moved=false, quick=false
    const clamp=(v:number)=>Math.max(0,Math.min(1,v))
    const distance=()=>Math.max(1,container.offsetHeight-screen.clientHeight)
    const current=()=>motion.matches?manual:clamp(-container.getBoundingClientRect().top/distance())
    function seek(value:number, animate=false){
      manual=clamp(value)
      if(!motion.matches) window.scrollTo({top:container.offsetTop+manual*distance(),behavior:animate?'smooth':'instant'})
      schedule()
    }
    const steps=[0,.21,.48,.72,1]
    step.current=(amount)=>{
      const at=current()
      if(amount>0 && at>.99){
        document.getElementById('compare')?.scrollIntoView({behavior:motion.matches?'instant':'smooth'})
        return
      }
      const next=amount>0?steps.find(v=>v>at+.01):[...steps].reverse().find(v=>v<at-.01)
      seek(next??0,true)
    }
    function down(e:PointerEvent){
      if(!e.isPrimary || e.button!==0 || (e.target as Element).closest('button,input,a,.walk-controls'))return
      origin=current();x=e.clientX;y=e.clientY;moved=false;dragging=true
      stage.setPointerCapture(e.pointerId)
      stage.classList.add('dragging')
    }
    function move(e:PointerEvent){
      if(!dragging || !stage.hasPointerCapture(e.pointerId))return
      const dx=x-e.clientX,dy=y-e.clientY
      if(!moved && Math.hypot(dx,dy)<5)return
      moved=true
      seek(origin+(Math.abs(dx)>Math.abs(dy)?dx/stage.clientWidth:dy/stage.clientHeight)*1.25)
    }
    function up(e:PointerEvent){
      if(!dragging || !e.isPrimary)return
      dragging=false
      stage.classList.remove('dragging')
      if(!moved && e.type==='pointerup')step.current(e.clientX<stage.clientWidth*.25 && origin>.01?-1:1)
    }
    function input(){seek(Number(track.value)/1000)}
    function key(e:KeyboardEvent){
      if(document.querySelector('dialog[open]') || container.getBoundingClientRect().bottom<screen.clientHeight-2)return
      if(e.key==='ArrowRight' || e.key==='ArrowLeft'){
        e.preventDefault()
        step.current(e.key==='ArrowRight'?1:-1)
      }
    }
    stage.addEventListener('pointerdown',down)
    stage.addEventListener('pointermove',move)
    stage.addEventListener('pointerup',up)
    stage.addEventListener('pointercancel',up)
    track.addEventListener('input',input)
    window.addEventListener('keydown',key)


    function schedule(){
      if(!raf && !disposed)raf=requestAnimationFrame(update)
    }

    // Keep the compressed photos in the browser cache. Decode a short window either side.
    function request(n:number){
      if(n<0 || n>=SHEETS || images.has(n))return
      const img=new Image()
      images.set(n,img)
      img.decoding='async'
      img.src=path(n)
      img.decode().then(()=>{
        if(disposed || images.get(n)!==img)return
        ready.add(n)
        if(n<4 && preload.style.opacity!=='0'){
          const percent=Math.min(100,++loaded*25)+'%'
          preload.style.setProperty('--load',percent)
          preload.querySelector('output')!.value=percent
        }
        schedule()
      }).catch(()=>{
        if(!disposed && images.get(n)===img)images.delete(n)
      })
    }

    function paint(index:number, offset:number, alpha:number){
      const img=images.get(Math.floor(index/9))!
      const delta=shifts[Math.floor(position)]
      // On portrait screens continue turning toward the water past the doorway.
      const pan=Math.min(1,Math.max(0,(position-148)/116))
      const focus=Math.max(0,1016-sw)*.39*pan*pan*(3-2*pan)
      const x=index%3*1152+(1152-sw)/2+focus-delta[0]*offset
      const y=Math.floor(index%9/3)*648+(648-sh)/2-delta[1]*offset
      ctx.globalAlpha=alpha
      ctx.drawImage(img,x,y,sw,sh,0,0,screen.width,screen.height)
    }

    function update(now:number){
      raf=0
      const rect=container.getBoundingClientRect()
      const progress=current()
      track.value=String(Math.round(progress*1000))
      track.style.setProperty('--at',progress*100+'%')
      track.setAttribute('aria-valuetext',Math.round(progress*100)+'%')
      back.current!.disabled=progress<=.01
      const label=progress>.99?'Compare villas':progress<.01?'Open gate':progress<.2?'Enter':'Forward'
      if(action.current!.textContent!==label)action.current!.textContent=label
      const time=progress*length
      const hi=stops.findIndex(p=>p>=time)
      const goal=hi<=0?0:hi-1+(time-stops[hi-1])/(stops[hi]-stops[hi-1])
      const dt=last?Math.min(35,now-last):16
      last=now
      const distance=goal-position
      const next=dragging || motion.matches || Math.abs(distance)<.03 || rect.bottom<=0 ? goal :
        position+distance*(1-Math.exp(-dt/88))
      const i=Math.floor(next),j=Math.ceil(next),id=Math.floor(i/9)
      const dir=distance>=0?1:-1
      for(const d of [0,1,-1,2*dir,3*dir,4*dir])request(id+d)
      for(const k of images.keys())if(Math.abs(k-id)>4){images.delete(k);ready.delete(k)}
      const full=ready.has(id)&&ready.has(Math.floor(j/9))
      if(!full&&!preview.naturalWidth)return
      if(full || preview.naturalWidth || motion.matches)preload.style.opacity='0'
      if(!full){
        const slot=Math.min(88,Math.round(next/3))
        ctx.globalAlpha=1
        ctx.drawImage(preview,slot%10*320+(320-sw/3.6)/2,Math.floor(slot/10)*180+(180-sh/3.6)/2,sw/3.6,sh/3.6,0,0,screen.width,screen.height)
        painted=-1
        position=next
        quick=true
      }else if(next!==painted || quick){
        quick=false
        position=next
        const fraction=next-i
        paint(i,fraction,1)
        if(j!==i)paint(j,fraction-1,fraction)
        ctx.globalAlpha=1
        painted=position
        screen.dataset.frame=position.toFixed(2)
      }
      const opacity=Math.max(0,1-progress/.045)
      intro.current!.style.opacity=String(opacity)
      intro.current!.style.transform='translateY('+(-20*(1-opacity))+'px)'
      intro.current!.inert=opacity<.1
      if(position!==goal)schedule()
    }
    function resize(){
      const dpr=Math.min(devicePixelRatio,1.25)
      screen.width=Math.round(screen.clientWidth*dpr)
      screen.height=Math.round(screen.clientHeight*dpr)
      // Leave enough overscan to compensate for the camera pan between frames.
      const scale=Math.max(screen.width/1016,screen.height/624)
      sw=screen.width/scale
      sh=screen.height/scale
      ctx.imageSmoothingQuality='medium'
      painted=-1
      schedule()
    }
    if(location.hash==='#compare')preload.style.opacity='0'
    const timeout=setTimeout(()=>{preload.style.opacity='0'},5000)
    resize()
    let cursor=5
    async function warm(){
      while(!disposed && !motion.matches && cursor<SHEETS){
        const n=cursor++
        try{
          const response=await fetch(path(n),{signal:abort.signal,cache:'force-cache'})
          await response.blob()
        }catch{return}
      }
    }
    const start=setTimeout(()=>{void warm();void warm()},1200)
    window.addEventListener('scroll',schedule,{passive:true})
    window.addEventListener('resize',resize)
    motion.addEventListener('change',resize)
    return ()=>{
      disposed=true
      stage.removeEventListener('pointerdown',down)
      stage.removeEventListener('pointermove',move)
      stage.removeEventListener('pointerup',up)
      stage.removeEventListener('pointercancel',up)
      track.removeEventListener('input',input)
      window.removeEventListener('keydown',key)
      abort.abort()
      clearTimeout(start)
      clearTimeout(timeout)
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll',schedule)
      window.removeEventListener('resize',resize)
      motion.removeEventListener('change',resize)
    }
  },[])

  return <div id="villa" ref={section} className="tour">
    <section className="tour-stage">
      <canvas ref={canvas} className="scrub" aria-label="Walk from the entrance to the villa pool"/>
      <div className="shade"/>
      <div className="preload" ref={loader}><span>K Club Cemagi</span><div/><output>0%</output></div>
      <div className="tour-intro" ref={intro}>
        <span className="place">Bali, Indonesia</span>
        <h1>K Club<br/>Cemagi</h1>
        <p>Private pool villas from $399,000</p>
      </div>
      <div className="walk-controls">
        <button className="glass" ref={back} aria-label="Previous view" onClick={()=>step.current(-1)}>←</button>
        <input ref={slider} aria-label="Villa walkthrough" type="range" min="0" max="1000" defaultValue="0"/>
        <button className="glass advance" onClick={()=>step.current(1)}><span ref={action}>Open gate</span> →</button>
      </div>
    </section>
  </div>
}
