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
  const [preview,setPreview]=useState(villas[0])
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
      <div className="profile">
        <h2 id="compare-title">The villas</h2>
        <button className="cover-photo" onClick={()=>open(preview)} aria-label={'View Villa '+preview.id+' photos'}>
          <img src={photo(preview,0)} alt={'Villa '+preview.id} loading="lazy"/>
          <span>Villa {preview.id} &nbsp; / &nbsp; View photos ↗</span>
        </button>
      </div>
      <div className="properties">
        <div className="tenure">Freehold · Hak Milik</div>
        {villas.map(v=><article key={v.id} onMouseEnter={()=>setPreview(v)} onFocus={()=>setPreview(v)}>
          <button onClick={()=>open(v)} aria-label={'Open Villa '+v.id+' gallery'}>
            <span>Villa {v.id} <i aria-hidden="true">↗</i></span>
            <span>{v.price}</span>
          </button>
          <div className="facts"><span>{v.beds} bedrooms &nbsp;·&nbsp; {v.baths} bathrooms</span>
          <span>{v.build} m² building &nbsp;·&nbsp; {v.land} m² land</span>
          <a href={'./assets/'+v.id+'.pdf'} download={'Cemagi-'+v.id+'.pdf'} aria-label={'Download Villa '+v.id+' brochure'}>Brochure ↓</a></div>
        </article>)}
      </div>
    </div>
    <footer>
      <div><span>K Club Cemagi</span><a href="#villa">Back to top ↑</a></div>
      <div><a href="https://www.google.com/maps/search/?api=1&query=Cemagi+Beach+Bali" target="_blank" rel="noopener">Cemagi Beach, Bali ↗</a>
      <div className="downloads">{villas.map(v=><a key={v.id} href={'./assets/'+v.id+'.pdf'}>Villa {v.id}</a>)}</div></div>
    </footer>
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

