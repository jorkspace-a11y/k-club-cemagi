import './index.css'
import Navbar from './components/Navbar'
import Scrollymation from './components/Scrollymation'
import Closing from './components/Closing'

function App() {
  return (
    <main className="relative bg-[#0a0a08]">
      <Navbar />
      <Scrollymation />
      <Closing />
    </main>
  )
}

export default App
