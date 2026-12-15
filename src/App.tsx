import { useEffect, useRef, useState } from 'react'
import './index.css'
import Scrollymation from './components/Scrollymation'
import { villas } from './units'

function Arrow({down=false}:{down?:boolean}) {
  return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d={down?'M12 2v19m-8-8 8 8 8-8':'M3 12h18m-8-8 8 8-8 8'}/>
  </svg>
}

function Header(){
  const menu=useRef<HTMLDialogElement>(null)
  const [paper,setPaper]=useState(false)
  useEffect(()=>{
    const stage=document.getElementById('villa')!
    const update=()=>setPaper(stage.getBoundingClientRect().bottom<=78)
    update()
    window.addEventListener('scroll',update,{passive:true})
    window.addEventListener('resize',update)
    return ()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update)}
  },[])
  return <header className={paper?'paper':''}>
    <a href="#villa" aria-label="K Club Cemagi home"><img width="31" height="44" src="./media/mark.png" alt="K Club Cemagi"/></a>
    <nav>
      <a href="#location">Location</a><a href="#ownership">Ownership</a>
      <button onClick={()=>menu.current?.showModal()} aria-haspopup="dialog">Menu</button>
      <a className="action" href={paper?'#viewing':'#villas'}>{paper?'Enquire':'View villas'}<Arrow down/></a>
    </nav>
    <dialog aria-label="Site navigation" ref={menu} onClick={e=>{
      if(e.target===menu.current || (e.target as Element).closest('a'))menu.current?.close()
    }}>
      <div>
        <button onClick={()=>menu.current?.close()}>Close</button>
        <a href="#villa">Tour</a>
        {villas.map(v=><a href={'#villa-'+v.id} key={v.id}>Villa {v.id}</a>)}
        <a href="#location">Location</a><a href="#ownership">Ownership</a><a href="#viewing">Arrange a viewing</a>
      </div>
    </dialog>
  </header>
}

const scenes:Record<number,string[]>={
  2:['Living room and staircase','Pool courtyard','Bedroom with timber ceiling','Dining table'],
  3:['Pool terrace','Dining room','Bedroom','Living space'],
  5:['Living room','Pool','Bedroom','Staircase'],
  7:['Pool and villa exterior','Living room','Bedroom','Terrace']
}

function App(){
  const [unit,choose]=useState('Any villa')
  const [intent,change]=useState('Private viewing')
  const [feedback,report]=useState('')
  const subject=unit==='Any villa'?'the villas at K Club Cemagi':unit+' at K Club Cemagi'
  const message=intent==='Private viewing'
    ? 'Hello, I’d like to arrange a private viewing of '+subject+'. What times are available?'
    : 'Hello, could you send me the current asking price, availability and ownership details for '+subject+'?'
  useEffect(()=>{
    function follow(){
      const id=location.hash.slice(1)
      if(!id)return
      const target=document.getElementById(id==='compare'?'villas':id)
      target?.scrollIntoView()
      target?.focus({preventScroll:true})
    }
    follow()
    window.addEventListener('hashchange',follow)
    return ()=>window.removeEventListener('hashchange',follow)
  },[])
  return <>
    <Header/>
    <main>
      <Scrollymation/>
      <section id="villas" aria-label="Villas" tabIndex={-1}>
        {villas.map(v=>{
          const name='Villa '+v.id
          const picture=(n:number)=> <img loading="lazy" decoding="async" src={'./cemagi/unit'+v.id+'-'+v.photos[n]+'.webp'} alt={name+' — '+scenes[v.id][n]}/>
          return <article key={v.id} id={'villa-'+v.id} tabIndex={-1}>
            <div className="unit-title">
              <h2>{name}</h2>
              <p>Asking price {v.price}</p>
            </div>
            <figure>{picture(0)}</figure>
            <div className="facts">
              <p>Freehold · Hak Milik</p>
              <dl>
                <div><dt>Bedrooms</dt><dd>{v.beds}</dd></div>
                <div><dt>Bathrooms</dt><dd>{v.baths}</dd></div>
                <div><dt>Building</dt><dd>{v.build} m²</dd></div>
                <div><dt>Land</dt><dd>{v.land} m²</dd></div>
              </dl>
              <a className="line" href="#viewing" onClick={()=>{choose(name);report('')}}>Enquire about {name} <Arrow/></a>
            </div>
            <div className="pair">{picture(1)}{picture(2)}</div>
          </article>
        })}
      </section>
      <section id="location" tabIndex={-1}>
        <div className="place">
          <h2>Cemagi, Bali</h2>
          <p>The villas are on Jalan Pantai Mengening, near Cemagi Beach, Pererenan and Canggu.</p>
          <a className="line" href="https://www.google.com/maps/search/?api=1&query=Cemagi+Beach+Bali" target="_blank" rel="noopener">Cemagi Beach on Google Maps <Arrow/></a>
        </div>
        <img loading="lazy" src="./media/coast.webp" alt="The villas and fields along the Cemagi coastline"/>
      </section>
      <section id="ownership" tabIndex={-1}>
        <div>
          <img src="./cemagi/kitchen.webp" loading="lazy" alt="Dining room at K Club Kitchen"/>
          <h2>K Club Kitchen</h2>
          <p>The restaurant is a short walk from the villas and serves guests and owners.</p>
        </div>
        <div>
          <img src="./cemagi/unit2-0.webp" loading="lazy" alt="Dining area in Villa 2"/>
          <h2>Ownership</h2>
          <p>K Club Group develops and operates hospitality properties in Bali. Ask the sales team about rental management, fees and support after purchase.</p>
        </div>
      </section>
      <section id="viewing" tabIndex={-1}>
        <h2>{unit==='Any villa'?'Villa enquiries':'Enquire about '+unit}</h2>
        <div>
          <div className="choices">
            <label>Villa<select value={unit} onChange={e=>{choose(e.target.value);report('')}}>
              <option>Any villa</option>{villas.map(v=><option key={v.id}>{'Villa '+v.id}</option>)}
            </select></label>
            <label>Request<select value={intent} onChange={e=>{change(e.target.value);report('')}}>
              <option>Private viewing</option><option>Property details</option>
            </select></label>
          </div>
          <p className="draft">{message}</p>
          <p>Copy this message and paste it into K Club Group’s contact form.</p>
          <div className="handoff">
            <button className="line" onClick={async()=>{
              try{await navigator.clipboard.writeText(message);report('Copied')}
              catch{report('Select the text above to copy it.')}
            }}>Copy message</button>
            <a className="action" href="https://www.kclubgroup.com/contacts" target="_blank" rel="noopener">Open contact form <Arrow/></a>
          </div>
          <span role="status">{feedback}</span>
        </div>
      </section>
    </main>
    <footer><div><a href="#villa">K Club Cemagi</a><a href="#villa">Back to top</a></div>
      <div><span>Cemagi, Bali</span><a href="#viewing" onClick={()=>change('Private viewing')}>Arrange a viewing</a></div>
    </footer>
  </>
}
export default App
