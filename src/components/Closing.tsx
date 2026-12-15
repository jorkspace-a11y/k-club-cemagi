import { useRef, useState } from 'react'
import { villas, photo } from '../units'

const pins = [[28,41],[28,69],[49,68],[69,67]]
const beach = 'https://www.google.com/maps/search/?api=1&query=Cemagi+Beach+Bali'

export default function Closing(){
  const [unit,select] = useState(0)
  const [index,show] = useState(0)
  const start = useRef(0)
  const v = villas[unit]
  const move = (step:number) => show(i=>(i+step+4)%4)
  return <>
    <section id="villas">
      <div className="heading">
        <h2>The villas</h2>
        <a href="./villas.html">Compare all four ↗</a>
      </div>
      <div className="showcase">
        <div className="plan">
          <img src="./media/plan.webp" loading="lazy" alt="Aerial plan of K Club Cemagi"/>
          {villas.map((item,i)=><button key={item.id}
            aria-label={'Villa '+item.id} aria-pressed={unit===i}
            style={{left:pins[i][0]+'%',top:pins[i][1]+'%'}}
            onClick={()=>{select(i);show(0)}}>{item.id}</button>)}
        </div>
        <div className="gallery" onKeyDown={e=>{
          if(e.key==='ArrowLeft')move(-1)
          if(e.key==='ArrowRight')move(1)
        }}>
          <img key={photo(v,index)} src={photo(v,index)} loading="lazy" alt={'Villa '+v.id+' photo '+(index+1)}
            onTouchStart={e=>{start.current=e.touches[0].clientX}}
            onTouchEnd={e=>{
              const distance=e.changedTouches[0].clientX-start.current
              if(Math.abs(distance)>45)move(distance<0?1:-1)
            }}/>
          <div>
            <button className="glass" aria-label="Previous photo" onClick={()=>move(-1)}>←</button>
            <span aria-live="polite">{index+1} / 4</span>
            <button className="glass" aria-label="Next photo" onClick={()=>move(1)}>→</button>
          </div>
        </div>
        <div className="details" aria-live="polite">
          <h3>Villa {v.id}</h3>
          <span>{v.price}</span>
          <p>{v.beds} bedrooms &nbsp; / &nbsp; {v.baths} bathrooms</p>
          <p>{v.build} m² building &nbsp; / &nbsp; {v.land} m² land</p>
          <a href={'./assets/'+v.id+'.pdf'} download={'Cemagi-'+v.id+'.pdf'}>Brochure ↓</a>
        </div>
      </div>
    </section>
    <section id="location">
      <img src="./media/coast.webp" loading="lazy" alt="K Club Cemagi and the coastline beyond the fields"/>
      <h2>Cemagi Beach</h2>
      <a className="glass" target="_blank" rel="noopener" href={beach}>Open in Maps ↗</a>
    </section>
    <footer>
      <div><span>K Club Cemagi</span><a href="#villa">Back to top ↑</a></div>
      <div><a href={beach}>Cemagi, Bali ↗</a><a href="./villas.html">Compare villas ↗</a></div>
    </footer>
  </>
}
