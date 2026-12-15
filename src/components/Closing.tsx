import { useEffect, useRef, useState } from 'react'

const villas = [
  { id: 2, price: '$399,000', beds: 2, baths: 2.5, build: 152, land: 147, photos: [1,3,0,2] },
  { id: 3, price: '$449,000', beds: 3, baths: 3.5, build: 191, land: 168, photos: [0,1,2,3] },
  { id: 5, price: '$449,000', beds: 3, baths: 3.5, build: 191, land: 188, photos: [0,3,1,2] },
  { id: 7, price: '$449,000', beds: 3, baths: 3.5, build: 196, land: 186, photos: [0,1,2,3] },
]

type Villa = typeof villas[number]
const photo = (v:Villa, i:number) => './assets/unit'+v.id+'-'+v.photos[i]+'.jpg'

export default function Closing(){
  const dialog = useRef<HTMLDialogElement>(null)
  const [selected,setSelected] = useState(villas[0])
  const [index,setIndex] = useState(0)
  const move = (step:number) => setIndex(i=>(i+step+4)%4)
  const start = useRef(0)
  useEffect(()=>{
    if(location.hash==='#compare') document.getElementById('compare')?.scrollIntoView()
  },[])
  function open(v:Villa){
    setSelected(v)
    setIndex(0)
    dialog.current?.showModal()
  }
  return <section id="compare" aria-labelledby="compare-title">
    <div className="inventory">
      <div className="inventory-title"><h2 id="compare-title">Compare villas</h2><span>Freehold · Hak Milik</span></div>
      <div className="properties">
        {villas.map(v=><article key={v.id}>
          <button className="cover-photo" aria-label={'View Villa '+v.id+' photos'} onClick={()=>open(v)}>
            <img src={photo(v,0)} alt="" loading="lazy"/>
            <span className="glass" aria-hidden="true">
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 20 20"><path d="M3 8V3h5m4 0h5v5M3 12v5h5m4 0h5v-5"/></svg>
            </span>
          </button>
          <div className="property-title"><h3>Villa {v.id}</h3><span>{v.price}</span></div>
          <dl>
            <div><dt>Bedrooms</dt><dd>{v.beds}</dd></div>
            <div><dt>Bathrooms</dt><dd>{v.baths}</dd></div>
            <div><dt>Building</dt><dd>{v.build} m²</dd></div>
            <div><dt>Land</dt><dd>{v.land} m²</dd></div>
          </dl>
          <a className="file" href={'./assets/'+v.id+'.pdf'} download={'K-Club-Cemagi-'+v.id+'.pdf'} aria-label={'Download Villa '+v.id+' brochure'}>Brochure <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M8 1v10m-4-4 4 4 4-4M2 12v2h12v-2"/></svg></a>
        </article>)}
      </div>
      <footer><a href="https://www.google.com/maps/search/?api=1&query=Cemagi+Beach+Bali" target="_blank" rel="noopener">Cemagi Beach · 5 min walk ↗</a><a href="#villa">Back to top ↑</a></footer>
    </div>
    <dialog ref={dialog} aria-label={'Villa '+selected.id+' photos'} onKeyDown={e=>{
      if(e.key==='ArrowLeft')move(-1)
      if(e.key==='ArrowRight')move(1)
    }} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <img src={photo(selected,index)} alt={'Villa '+selected.id+' photo '+(index+1)} onTouchStart={e=>{start.current=e.touches[0].clientX}} onTouchEnd={e=>{
        const dx=e.changedTouches[0].clientX-start.current
        if(Math.abs(dx)>45)move(dx<0?1:-1)
      }}/>
      <button aria-label="Close gallery" className="glass close-gallery" onClick={()=>dialog.current?.close()}>×</button>
      <div className="photo-nav"><button aria-label="Previous photo" className="glass" onClick={()=>move(-1)}>←</button><span aria-live="polite">Villa {selected.id}　{index+1} / 4</span><button aria-label="Next photo" className="glass" onClick={()=>move(1)}>→</button></div>
    </dialog>
  </section>
}
