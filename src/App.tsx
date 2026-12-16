import {useEffect, useRef, useState} from 'react'
import Scrollymation from './components/Scrollymation'
import {villas, villaPage} from './units'
import './index.css'

import VirtualTour from './components/VirtualTour'
import VillaDetail from './components/VillaDetail'
import Showcase from './components/Showcase'

const detail=villas.find(v=>location.pathname.endsWith('/villa-'+v.id+'.html'))
const home=detail?'./':''
const email=import.meta.env.VITE_CEMAGI_SALES_EMAIL as string | undefined
function VillaLinks({active}:{active?:string}){
  return <div className="directory">
    <h3>Villas</h3>
    {villas.map(({id})=><a key={id} href={villaPage(id)}
      aria-current={active==='villa-'+id?'location':undefined}>Villa {id}</a>)}
  </div>
}

function Header(){
  const dialog=useRef<HTMLDialogElement>(null)
  const [active,setActive]=useState('villa')
  useEffect(()=>{
    const all=Array.from(document.querySelectorAll<HTMLElement>('main [id][tabindex]'))
    const update=()=>{
      const atEnd=!!email && scrollY+innerHeight>=document.documentElement.scrollHeight-2
      const here=all.filter(el=>el.getBoundingClientRect().top<=82).at(-1)
      setActive(atEnd?'viewing':here?.id??'villa')
    }
    function follow(){
      const id=location.hash.slice(1)
      const target=document.getElementById(id==='compare'?'villas':id)
      target?.scrollIntoView()
      target?.focus({preventScroll:true})
      update()
    }
    // Keep native history restoration when returning from a different site.
    const navigation=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if(navigation?.type==='back_forward' && history.state?.cemagiFooter){
      requestAnimationFrame(()=>document.getElementById('viewing')?.scrollIntoView({block:'end'}))
      history.replaceState({...history.state,cemagiFooter:false},'')
    }else if(navigation?.type==='back_forward')update()
    else follow()
    window.addEventListener('scroll',update,{passive:true})
    window.addEventListener('hashchange',follow)
    return ()=>{
      window.removeEventListener('scroll',update)
      window.removeEventListener('hashchange',follow)
    }
  },[])
  const touring=!detail && active==='villa'
  const unit=villas.find(v=>'villa-'+v.id===active)
  return <header className={touring?'tour':''}>
    <a href={home+'#villa'} aria-label="K Club Cemagi home"><img src="./media/mark.png" alt="" width="27"/></a>
    {detail?<nav aria-label="Property">
      <a href={'./#villa-'+detail.id}>Showcase</a><a href="#360-tour">360° tour</a><a href="#enquiry">Enquire</a>
    </nav>:<nav aria-label="Sections">
      <a href="#villas" aria-label="Villas" aria-current={unit?'location':undefined}>Villas</a>
      <VirtualTour/>
      <a href={home+'#location'} aria-current={active==='location'?'location':undefined}>Location</a>
      {email?<a href={'mailto:'+email+'?subject='+encodeURIComponent('K Club Cemagi'+(unit?' · Villa '+unit.id:''))}>Viewing</a>:<a href={home+'#ownership'} aria-current={active==='ownership'?'location':undefined}>Ownership</a>}
    </nav>}
    <button aria-label="Open menu" aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}><svg width="26" height="14" aria-hidden="true"><path d="M0 2H26M0 11H26" stroke="currentColor" strokeWidth="1.6"/></svg></button>
    <dialog ref={dialog} aria-label="Menu" onClick={e=>{
      if(e.target===dialog.current || (e.target as Element).closest('a'))dialog.current?.close()
    }}>
      <div className="menu-body">
        <div className="menu-cover">
          <img loading="lazy" src="./cemagi/unit2-3.webp" alt=""/>
          <img className="menu-mark" width="36" src="./media/mark.png" alt="K Club Cemagi"/>
          <button aria-label="Close menu" onClick={()=>dialog.current?.close()}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M3 3l18 18M21 3 3 21"/>
            </svg>
          </button>
        </div>
        <div className="menu-index">
          <div className="directory">
            <h3>Cemagi</h3>
            <a href={home+'#villa'}>Walkthrough</a>
            <a href={home+'#location'}>Location</a>
            <a href={home+'#ownership'}>Ownership</a>
            {email && <a href="#viewing">Viewing</a>}
          </div>
          <VillaLinks active={detail?'villa-'+detail.id:active}/>
        </div>
      </div>
    </dialog>
  </header>
}

export default function App(){
  return <>
    <Header/>
    {detail?<VillaDetail villa={detail} email={email}/>:<main>
      <Scrollymation/>
      <Showcase/>
      <section id="location" tabIndex={-1}>
        <img src="./media/coast.webp" alt="Cemagi villas between the fields and the beach" loading="lazy"/>
        <div><h2>Cemagi, Bali</h2>
          <p>Jalan Pantai Mengening, near Cemagi Beach, Pererenan and Canggu.</p>
          <a href="https://www.google.com/maps/search/?api=1&query=Cemagi+Beach+Bali">Cemagi Beach on Google Maps</a>
        </div>
      </section>
      <section id="ownership" tabIndex={-1}>
        <img width="815" height="550" src="./cemagi/kitchen.webp" alt="The dining room at K Club Kitchen" loading="lazy"/>
        <div>
          <h2>K Club Kitchen</h2><p>The restaurant is a short walk from the villas.</p>
          <h2>Ownership</h2><p>The villas are part of an operating resort. K Club Group offers property management and ongoing support after purchase.</p>
        </div>
      </section>
    </main>}
    <footer id="viewing" tabIndex={-1}>
      <div className="footer-main">
        <div className="signature">
          <img width="48" height="68" src="./media/mark.png" alt="K Club Cemagi"/>
          <address>Jalan Pantai Mengening<br/>Cemagi, Bali</address>
        </div>
        <VillaLinks/>
        <div className="directory">
          <h3>Cemagi</h3>
          <a href={home+'#location'}>Location</a>
          <a href={home+'#ownership'}>Ownership</a>
          {email && <a href={'mailto:'+email+'?subject=K%20Club%20Cemagi'}>Arrange a viewing</a>}
        </div>
        <div className="directory partners" onClick={event=>{
          if((event.target as Element).closest('a')){
            history.replaceState({...history.state,cemagiFooter:true},'')
          }
        }}>
          <h3>Real estate</h3>
          <a href="https://www.kclubgroup.com/kibarer">Kibarer Property</a>
          <a href="https://www.villabalisale.com/">Villa Bali Sale</a>
          <a href="https://www.instagram.com/kibarerpropertybali/" aria-label="Kibarer Property on Instagram">Instagram</a>
        </div>
      </div>
      <small>© {new Date().getFullYear()} K Club Group. All rights reserved.</small>
    </footer>
  </>
}
