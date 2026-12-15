import {useEffect,useRef,useState} from 'react'
import {type Villa,photo} from '../App'

function ramp(x:number,a:number,b:number){
 const t=Math.min(1,Math.max(0,(x-a)/(b-a)))
 return t*t*(3-2*t)
}
function travel(){
 return document.getElementById('tour')!.offsetHeight-document.querySelector('.stage')!.clientHeight
}
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function jump(i:number){
 window.scrollTo({top:travel()*i/3,behavior:reduced()?'instant':'smooth'})
}
export default function Scrollymation({villa}:{villa:Villa}){
 const canvasRef=useRef<HTMLCanvasElement>(null)
 const [index,setIndex]=useState(0)
 useEffect(()=>{
  const canvas=canvasRef.current!
  const ctx=canvas.getContext('2d')!
  let frame=0
  const images=villa.order.map((_,i)=>{
   const img=new Image()
   img.onload=update
   img.src=photo(villa,i)
   return img
  })
  function render(){
   frame=0
   const w=canvas.clientWidth,h=canvas.clientHeight
   const t=Math.min(3,Math.max(0,scrollY/travel()*3))
   const current=Math.round(t)
   setIndex(current)
   const start=Math.min(2,Math.floor(t))
   const alpha=reduced()?Math.round(t-start):ramp(t-start,.33,.67)
   function draw(i:number,opacity:number){
    const img=images[i]
    if(!img.naturalWidth || !opacity)return
    const zoom=reduced()?1:1+.095*ramp(t-i,-.65,.7)
    const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)*zoom
    const dw=img.naturalWidth*scale,dh=img.naturalHeight*scale
    ctx.globalAlpha=opacity
    ctx.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh)
   }
   draw(start,1)
   draw(start+1,alpha)
  }
  function update(){if(!frame)frame=requestAnimationFrame(render)}
  function resize(){
   const dpr=Math.min(devicePixelRatio,2)
   canvas.width=Math.round(canvas.clientWidth*dpr)
   canvas.height=Math.round(canvas.clientHeight*dpr)
   ctx.setTransform(dpr,0,0,dpr,0,0)
   ctx.imageSmoothingQuality='high'
   update()
  }
  function keys(e:KeyboardEvent){
   if(e.target instanceof HTMLSelectElement || scrollY>travel()+2)return
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    const i=Math.round(scrollY/travel()*3)
    jump(Math.max(0,Math.min(3,i+(e.key==='ArrowRight'?1:-1))))
   }
  }
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  addEventListener('scroll',update,{passive:true})
  addEventListener('keydown',keys)
  resize()
  return ()=>{
   observer.disconnect()
   removeEventListener('scroll',update)
   removeEventListener('keydown',keys)
   images.forEach(img=>img.onload=null)
   cancelAnimationFrame(frame)
  }
 },[villa])
 return <>
  <canvas ref={canvasRef} role="img" aria-label={'Villa '+villa.id+', photo '+(index+1)} style={{backgroundImage:'url('+photo(villa,0)+')'}}/>
  <div className="film" aria-label="Villa photographs">
    {villa.order.map((_,i)=><button key={i} aria-label={'Photo '+(i+1)} aria-pressed={index===i} onClick={()=>jump(i)}><img src={photo(villa,i)} alt=""/></button>)}
   </div>
 </>
}
