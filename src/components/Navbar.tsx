export default function Navbar() {
  return <header className="site-head">
    <nav>
      <a href="#villa" aria-label="K Club Cemagi"><img src="./media/mark.png" alt="K Club Cemagi"/></a>
      <div><a href="#villa">Tour</a><a href="#villas">The villas</a><a href="#location">Location</a></div>
      <a href="./villas.html" className="glass">Compare villas <span>↗</span></a>
    </nav>
  </header>
}
