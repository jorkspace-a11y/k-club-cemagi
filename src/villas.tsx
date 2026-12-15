import {createRoot} from 'react-dom/client'
import './index.css'
import './villas.css'
import Villas from './components/Villas'

createRoot(document.getElementById('root')!).render(<>
  <header data-comparing="true" className="fixed top-0 inset-x-0 z-50">
    <nav className="flex justify-between items-center px-6 md:px-10 py-6">
      <a href="./" className="font-display font-semibold">K Club Cemagi</a>
      <a href="./" className="glass">Villa tour ↑</a>
    </nav>
  </header>
  <Villas/>
</>)
