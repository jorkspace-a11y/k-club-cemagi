import { useEffect, useRef, useState } from 'react'
import { villas, villaImage, villaPage, type Villa } from '../units'
import './villa-detail.css'
import { InlineTour } from './VirtualTour'

const sections = ['About','360° tour','Facts','Features','Map','Other villas']
const slug = (title:string) => title.toLowerCase().replace('°','').replace(' ','-')
function Gallery({villa}:{villa:Villa}){
  const photos=villa.gallery
  const image=(i:number)=>villaImage(villa.id,photos[i][0])
  const [index,select]=useState(0)
  const viewer=useRef<HTMLDialogElement>(null)
  const start=useRef(0)
  function open(i:number){
    select(i)
    viewer.current?.showModal()
  }
  function step(by:number){
    select(i=>(i+by+photos.length)%photos.length)
  }
  return <>
    <div className="property-photos" aria-label={'Villa '+villa.id+' photographs'}>
      {photos.slice(0,3).map(([,room],i)=><button key={room} onClick={()=>open(i===2?0:i)} aria-label={i===2?'View all photos':'Enlarge '+room.toLowerCase()}>
        <img src={image(i)} alt={room}/>
        {i===2 && <span>All {photos.length} photos</span>}
      </button>)}
    </div>
    <dialog ref={viewer} className="lightbox" aria-label={'Villa '+villa.id+' photographs'}
      onKeyDown={e=>{if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)}}>
      <button className="exit" onClick={()=>viewer.current?.close()}>Close</button>
      <img src={image(index)} alt={photos[index][1]} onTouchStart={e=>{start.current=e.touches[0].clientX}}
        onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-start.current;if(Math.abs(dx)>45)step(dx<0?1:-1)}}/>
      <div>
        <button onClick={()=>step(-1)}>Previous</button>
        <span aria-live="polite">{photos[index][1]} · {index+1} of {photos.length}</span>
        <button onClick={()=>step(1)}>Next</button>
      </div>
    </dialog>
  </>
}

function Enquiry({email,id}:{email?:string,id:number}){
  const [preview,setPreview]=useState('')
  const output=useRef<HTMLOutputElement>(null)
  useEffect(()=>{
    if(preview)output.current?.scrollIntoView({block:'nearest'})
  },[preview])
  return <aside id="enquiry">
    <h2>Enquire about Villa {id}</h2>
    <form onChange={()=>setPreview('')} onSubmit={e=>{
      e.preventDefault()
      const data=new FormData(e.currentTarget)
      const body=[data.get('message'),data.get('name'),data.get('email'),data.get('phone')].filter(Boolean).join('\n')
      if(email)location.href='mailto:'+email+'?subject=K%20Club%20Cemagi%20%C2%B7%20Villa%20'+id+'&body='+encodeURIComponent(body)
      else setPreview(body)
    }}>
      <label>Name<input name="name" autoComplete="name" required maxLength={80}/></label>
      <label>Email<input name="email" autoComplete="email" type="email" required maxLength={150}/></label>
      <label>Phone (optional)<input name="phone" autoComplete="tel" type="tel" maxLength={30}/></label>
      <label>Message<textarea name="message" rows={3} required maxLength={700}/></label>
      <button>{email?'Open email draft':'Preview enquiry'}</button>
      {!email && <small>Preview only. Nothing will be sent.</small>}
      {preview && <output ref={output}><strong>K Club Cemagi · Villa {id}</strong>{'\n'+preview}</output>}
    </form>
  </aside>
}

export default function VillaDetail({villa,email}:{villa:Villa,email?:string}){
  const [current,activate]=useState('')
  const [copied,notify]=useState('')
  const [mapActive,setMapActive]=useState(false)
  useEffect(()=>{
    const update=()=>{
      const visible=sections.filter(s=>document.getElementById(slug(s))!.getBoundingClientRect().top<innerHeight*.4)
      activate(visible.at(-1)??'')
    }
    update()
    window.addEventListener('scroll',update,{passive:true})
    return ()=>window.removeEventListener('scroll',update)
  },[])
  async function share(){
    const url=location.href.split('#')[0]
    try{
      if(navigator.share)await navigator.share({title:document.title,url})
      else{await navigator.clipboard.writeText(url);notify('Link copied')}
    }catch(e){
      if(!(e instanceof Error && e.name==='AbortError'))notify(url)
    }
  }
  return <main className="property">
    <div className="trail">
      <a href={'./#villa-'+villa.id}>K Club Cemagi</a>
      <div><button onClick={share}>Share</button><button onClick={()=>window.print()}>Print</button></div>
      <output aria-live="polite">{copied}</output>
    </div>
    <div className="property-title">
      <div><h1>Villa {villa.id}</h1><p>Cemagi, Bali · Freehold</p></div>
      <p aria-label={'Asking price '+villa.price}>{villa.price}</p>
    </div>
    <Gallery villa={villa}/>
    <nav className="property-nav" aria-label={'Villa '+villa.id+' details'}>
      {sections.map(s=><a key={s} aria-current={s===current?'location':undefined} href={'#'+slug(s)}>{s}</a>)}
    </nav>
    <div className="property-layout">
      <div>
        <section id="about">
          <h2>About</h2>
          <p>{villa.about}</p>
          <details><summary><span>Read more</span><span>Read less</span></summary>
            <p>{villa.interior}</p>
            <p>K Club Kitchen is a short walk away. K Club Group offers property management and support after purchase.</p>
          </details>
        </section>
        <InlineTour/>
        <section id="facts">
          <h2>Facts</h2>
          <dl>{[['Tenure','Freehold · Hak Milik'],['Asking price',villa.price],['Bedrooms',villa.beds],['Bathrooms',villa.baths],['Building area',villa.build+' m²'],['Land area',villa.land+' m²'],['Area','Cemagi, Mengwi']].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>
        <section id="features">
          <h2>Features</h2>
          {villa.gallery.map(([file,room,title])=>
            <details key={file}><summary>{title}</summary><img loading="lazy" src={villaImage(villa.id,file)} alt={room}/></details>)}
        </section>
        <section id="map">
          <h2>Map</h2>
          <p>Jalan Pantai Mengening, Cemagi, Mengwi, Badung, Bali</p>
          <div className="map-frame" onMouseLeave={()=>setMapActive(false)}>
            {!mapActive && <button aria-label="Activate interactive map" onClick={()=>setMapActive(true)}/>}
            <iframe tabIndex={mapActive?0:-1} loading="lazy" title="K Club Cemagi resort location" src="https://maps.google.com/maps?q=-8.6409553,115.1066951&z=15&output=embed"/>
          </div>
          <a href="https://maps.app.goo.gl/w3nMx4WLNaETkz128" target="_blank" rel="noopener">Open K Club Cemagi in Google Maps</a>
        </section>
      </div>
      <Enquiry email={email} id={villa.id}/>
    </div>
    <section id="other-villas">
      <h2>Other villas at K Club Cemagi</h2>
      <div>{villas.filter(v=>v.id!==villa.id).map(v=><a key={v.id} href={villaPage(v.id)}>
        <img loading="lazy" src={villaImage(v.id,v.gallery[0][0])} alt=""/>
        <strong>Villa {v.id}</strong><span>{v.price}</span>
        <small>{v.beds} bedrooms · {v.land} m² land</small>
      </a>)}</div>
    </section>
  </main>
}
