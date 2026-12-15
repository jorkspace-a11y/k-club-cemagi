import {type Controls,villas} from '../App'
export default function Navbar({villa,choose}:Controls){
  return <nav>
    <a className="brand" href="#tour"><img src="assets/logo.png" alt=""/><h1>K Club Cemagi</h1></a>
    <label><select aria-label="Select villa" value={villa.id} onChange={e=>choose(villas.find(v=>v.id===Number(e.target.value))!)}>
      {villas.map(v=><option key={v.id} value={v.id}>Villa {v.id}</option>)}
    </select></label>
    <a href="#compare">Compare<span className="desktop"> villas</span> ↓</a>
  </nav>
}
