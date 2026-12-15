import {type Controls,villas,photo,Pdf} from '../App'
export default function Closing({villa,choose}:Controls){
 return <section id="compare">
  <header><h2>Compare villas</h2><span>Freehold · Hak Milik</span></header>
  <div className="row headings"><span>Villa</span><span>Bedrooms</span><span>Bathrooms</span><span>Building</span><span>Land</span><span>Asking price</span><span>PDF</span></div>
  {villas.map(v=><div key={v.id} className="row" data-current={villa.id===v.id}>
   <button onClick={()=>choose(v)}><img src={photo(v,0)} alt=""/>Villa {v.id} ↗</button>
   <span>{v.beds}<small> beds</small></span><span>{v.baths}<small> baths</small></span>
   <span>{v.building} m²<small> building</small></span><span>{v.land} m²<small> land</small></span>
   <strong>{v.price}</strong><Pdf villa={v}/>
  </div>)}
  <footer><a href="https://www.google.com/maps/search/?api=1&query=Cemagi+Beach+Bali" target="_blank" rel="noopener">Cemagi Beach · 5 min walk ↗</a><a href="#tour">Back to top ↑</a></footer>
 </section>
}
