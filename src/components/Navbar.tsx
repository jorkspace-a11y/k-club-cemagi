const navLinks = [2, 3, 5, 7].map(id => ({
  label: 'Villa ' + id, href: './assets/' + id + '.pdf'
}))

function Mark() {
  return <img src="./assets/logo.png" alt="" width="20" height="20" style={{width:20,height:20,objectFit:'cover',objectPosition:'50% 25%',filter:'brightness(0) invert(1)'}} />
}

export default function Navbar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div className="absolute inset-0 h-24 bg-gradient-to-b from-black/40 to-transparent pointer-events-none" />
      <nav
        className="animate-fade-down relative flex items-center justify-between px-4 md:px-10 py-6"
        style={{ animationDelay: '0.15s' }}
      >
        <a href="#villa" className="flex items-center gap-2.5 shrink-0">
          <Mark />
          <span
            className="text-white text-[16.5px] tracking-[-0.01em]"
            style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}
          >
            K Club Cemagi
          </span>
        </a>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href} target="_blank" rel="noopener"
              className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-white/70 hover:text-white transition-colors duration-200 whitespace-nowrap"
            >
              {link.label}
            </a>
          ))}
        </div>

        <a
          href="./villas.html"
          className="inline-flex items-center px-4 md:px-5 py-2.5 rounded-full text-[13px] font-medium text-[#0a0a08] transition-all duration-200 hover:brightness-105"
          style={{ background: '#e7d9b8' }}
        >
          Compare Villas
        </a>
      </nav>
    </header>
  )
}
