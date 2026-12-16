import {useEffect, useRef} from 'react'
import {villas, villaPage} from '../units'

type Unit=typeof villas[number]
const ease=(x:number,a=0,b=1)=>{
  const t=Math.min(1,Math.max(0,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const views:Record<number,string[]>={
  2:['Living room and staircase','Courtyard seen from the pool','Bedroom facing the balcony'],
  3:['Pool terrace and dining room windows','Dining table beside the pool','Bedroom with arched doorways'],
  5:['Staircase, lounge and dining area','Courtyard pool','Bedroom under the curved timber ceiling'],
  7:['Looking along the pool to the sliding doors','Living room looking onto the pool']
}

// Position a real photograph by a landmark in its original 16:9 frame.
// The excess width on a portrait screen becomes room for a horizontal pan.
function compose(el:HTMLElement,id:number,p:number,w:number,h:number){
  const pictures=el.querySelectorAll<HTMLImageElement>('.print img')
  const mobile=w/h<1
  const pose=(i:number,x:number,y:number,zoom=1)=>{
    const width=Math.max(w,h*16/9)*zoom
    const height=width*9/16
    const left=(w-width)*x,top=(h-height)*y
    const style=pictures[i].style
    style.width=width+'px'
    style.height=height+'px'
    style.transform='translate3d('+left+'px,'+top+'px,0)'
    return {left,top,width,height}
  }
  const sheet=(i:number)=>pictures[i].parentElement!.style
  const rect=(l:number,t:number,r:number,b:number)=>'inset('+t+'px '+(w-r)+'px '+(h-b)+'px '+l+'px)'
  if(id===2){
    // The pillar is at x=322 in the 460px reference. Track its edge
    // while moving from the stairs past the right edge of the room.
    const pan=ease(p,0,.49)
    const upstairs=ease(p,.56,.95)
    const a=pose(0,mix(mobile ? .38 : .16,1,pan),.52,1.03+.24*pan)
    const post=a.left+.705*a.width
    const edge=mix(Math.min(w,post),0,ease(p,.22,.49))
    pose(1,mix(.24,.72,ease(p,.12,.62)),.47,1.09-.09*pan)
    sheet(1).clipPath=rect(edge,0,w,h)
    sheet(1).opacity=String(ease(p,.12,.21))
    pose(2,mix(.37,.59,upstairs),.48,1.04)
    // Bring in the upstairs bedroom above the courtyard.
    sheet(2).transform='translateY('+((upstairs-1)*101)+'%)'
    sheet(1).transform='translateY('+(upstairs*26)+'%)'

  }else if(id===3){
    // Open the actual four-sided bank of windows on the pool terrace.
    const enter=ease(p,.16,.60)
    const rest=ease(p,.64,.98)
    const a=pose(0,mix(.42,.76,ease(p,0,.55)),.54,1+.26*enter)
    pose(1,mix(.35,.56,enter),.48,1.15-.15*enter)
    const corners=[[.432,.445,0,0],[.984,.046,1,0],[.984,.854,1,1],[.432,.535,0,1]]
    sheet(1).clipPath='polygon('+corners.map(([x,y,u,v])=>
      mix(a.left+x*a.width,w*u,enter)+'px '+mix(a.top+y*a.height,h*v,enter)+'px'
    ).join(',')+')'
    sheet(1).opacity=String(ease(p,.12,.26))
    const border=mobile?h*.49:w*.46
    sheet(1).transform=mobile?'translateY('+(-border*rest*.48)+'px)':'translateX('+(-border*rest*.47)+'px)'
    pose(2,.48,.55)
    sheet(2).transform=mobile?'translateY('+(h-border*rest)+'px)':'translateX('+(w-border*rest)+'px)'
    sheet(2).borderInlineStart=mobile?'none':'8px solid white'
    sheet(2).borderTop=mobile?'8px solid white':'none'
    sheet(2).transformOrigin='0 0'
    pictures[2].style.translate=mobile?'0 -25%':'-27% 0'

  }else if(id===5){
    // Read the long living room from the window seat to the kitchen.
    const pan=ease(p,0,.56),fold=ease(p,.51,.95)
    pose(0,mix(.07,.89,pan),.46,mobile?1.02:1.30)
    const end=mobile?h*.53:w*.44
    const gap=mobile?8:12
    const size=fold*end
    const split=mobile?h-size:w-size
    sheet(0).clipPath=mobile?rect(0,0,w,split):rect(0,0,split,h)
    // Two separate prints on white, with no repeated bedroom in Villa 7.
    for(const i of [1,2]){
      const l=mobile?(i-1)*(w+gap)/2:split+gap
      const t=mobile?split+gap:(i-1)*(h+gap)/2
      const r=mobile?l+(w-gap)/2:w
      const b=mobile?h:t+(h-gap)/2
      sheet(i).clipPath=rect(l,t,r,b)
      const width=Math.max(r-l,(b-t)*16/9,1)
      const img=pictures[i]
      img.style.width=width+'px'
      img.style.height=width*9/16+'px'
      img.style.transform='translate3d('+(l+(r-l-width)*.5)+'px,'+(t+(b-t-width*9/16)*.5)+'px,0)'
    }
  }else{
    // Follow the pool from the breakfast tray to the terrace. Pull back
    // to the interior through the actual sliding-door side of the room.
    const move=ease(p,0,.69),inside=ease(p,.52,.91)
    pose(0,mix(.25,.88,move),mix(1,.44,move),1.04+.35*move)
    const a=pose(1,mix(.91,.43,ease(p,.54,1)),.53,1.28-.28*inside)
    const line=mix(w,Math.min(w,a.left+a.width*.81),inside)
    sheet(1).clipPath=rect(0,0,mix(0,line,inside)+w*ease(p,.80,.98),h)
  }
}

function Villa({unit}:{unit:Unit}){
  const root=useRef<HTMLElement>(null)
  const {id,price,build,land,beds,baths,photos}=unit
  useEffect(()=>{
    const article=root.current!
    const stage=article.querySelector<HTMLElement>('.spread')!
    const windowBox=article.querySelector<HTMLElement>('.photographs')!
    const reduced=matchMedia('(prefers-reduced-motion: reduce), (max-height: 535px)')
    let raf=0,last=-1
    function paint(){
      raf=0
      if(reduced.matches){
        stage.querySelectorAll('[style]').forEach(el=>el.removeAttribute('style'))
        stage.removeAttribute('style')
        last=-1
        return
      }
      const bounds=article.getBoundingClientRect()
      const range=bounds.height-stage.offsetHeight
      const p=Math.min(1,Math.max(0,(parseFloat(getComputedStyle(stage).top)-bounds.top)/range))
      if(p===last || !Number.isFinite(p))return
      last=p
      compose(stage,id,p,windowBox.clientWidth,windowBox.clientHeight)
    }
    const schedule=()=>{if(!raf)raf=requestAnimationFrame(paint)}
    const resize=()=>{last=-1;schedule()}
    const observer=new ResizeObserver(resize)
    observer.observe(windowBox)
    reduced.addEventListener('change',resize)
    window.addEventListener('scroll',schedule,{passive:true})
    paint()
    return ()=>{
      observer.disconnect()
      reduced.removeEventListener('change',resize)
      window.removeEventListener('scroll',schedule)
      cancelAnimationFrame(raf)
    }
  },[id])
  return <article id={'villa-'+id} ref={root} tabIndex={-1} aria-labelledby={'name-'+id}>
    <div className="spread">
      <div className="identity">
        <h2 id={'name-'+id}>Villa {id}</h2>
        <p><span className="sr-only">Asking price </span>{price} <span>Freehold · Hak Milik</span></p>
      </div>
      <div className="photographs">
        {views[id].map((room,i)=><figure className="print" key={room}>
          <img loading="lazy" src={'./cemagi/unit'+id+'-'+photos[i]+'.webp'} alt={id>=5 && i ? room : room+' in Villa '+id} decoding="async"/>
        </figure>)}
        <a tabIndex={-1} className="photo-link" href={villaPage(id)} aria-label={'View Villa '+id+' details'}/>
      </div>
      <div className="description">
        <a className="details-link" href={villaPage(id)}>View Villa {id}</a>
        <p>{beds} bedrooms, {baths} bathrooms</p>
        <p>Building {build} m², land {land} m²</p>
      </div>
    </div>
  </article>
}

export default function Showcase(){
  return <div id="villas" tabIndex={-1}>{villas.map(v=><Villa key={v.id} unit={v}/>)}</div>
}
