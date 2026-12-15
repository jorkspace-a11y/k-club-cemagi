import {useState} from 'react'
import Navbar from './components/Navbar'
import Scrollymation from './components/Scrollymation'
import Closing from './components/Closing'

export const villas = [
  {id:2, beds:2, baths:2.5, building:152, land:147, price:'$399,000', order:[3,1,0,2]},
  {id:3, beds:3, baths:3.5, building:191, land:168, price:'$449,000', order:[0,1,2,3]},
  {id:5, beds:3, baths:3.5, building:191, land:188, price:'$449,000', order:[3,0,1,2]},
  {id:7, beds:3, baths:3.5, building:196, land:186, price:'$449,000', order:[0,1,2,3]}
]
export type Villa = typeof villas[number]
export type Controls = {villa:Villa, choose:(villa:Villa)=>void}
export function photo(v:Villa,i:number){return 'assets/unit'+v.id+'-'+v.order[i]+'.jpg'}
export function Pdf({villa}:{villa:Villa}){
  const local = location.protocol==='file:'
  return <a className="pdf" aria-label={'Villa '+villa.id+' brochure PDF'} href={'assets/'+villa.id+'.pdf'} target={local?'_blank':undefined} download={local?undefined:'K-Club-Cemagi-'+villa.id+'.pdf'}>Brochure <span aria-hidden>{local?'↗':'↓'}</span></a>
}
export default function App(){
  const [villa,setVilla]=useState(villas[3])
  function choose(next:Villa){
    setVilla(next)
    window.scrollTo(0,0)
  }
  return <main>
    <div id="tour">
      <div className="stage">
        <Navbar villa={villa} choose={choose}/>
        <Scrollymation key={villa.id} villa={villa}/>
      </div>
    </div>
    <Closing villa={villa} choose={choose}/>
  </main>
}
