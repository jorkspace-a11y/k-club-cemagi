import { useEffect, useRef } from 'react'

export default function Scrollymation() {
  const section = useRef<HTMLDivElement>(null)
  const reel = useRef<HTMLVideoElement>(null)
  const intro = useRef<HTMLDivElement>(null)
  const viewer = useRef<HTMLDialogElement>(null)
  const film = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = reel.current!
    const container = section.current!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let target = 0

    function seek() {
      if (video.readyState < 1 || video.seeking || !Number.isFinite(video.duration)) return
      const time = target * Math.max(0, video.duration - 1 / 30)
      if (Math.abs(time - video.currentTime) > 0.016) video.currentTime = time
    }

    function update() {
      frame = 0
      const distance = container.offsetHeight - video.clientHeight
      target = motion.matches ? 0 : Math.max(0, Math.min(1, -container.getBoundingClientRect().top / Math.max(1, distance)))
      const opacity = Math.max(0, 1 - target / .055)
      intro.current!.style.opacity = String(opacity)
      intro.current!.inert = opacity < .1
      seek()
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    video.addEventListener('loadedmetadata', schedule)
    video.addEventListener('seeked', seek)
    window.addEventListener('scroll', schedule, {passive:true})
    window.addEventListener('resize', schedule)
    motion.addEventListener('change', schedule)
    update()
    return () => {
      cancelAnimationFrame(frame)
      video.removeEventListener('loadedmetadata', schedule)
      video.removeEventListener('seeked', seek)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      motion.removeEventListener('change', schedule)
    }
  }, [])

  function watch() {
    viewer.current!.showModal()
    film.current!.play().catch(() => { /* Native controls remain available. */ })
  }

  return (
    <div id="villa" ref={section} className="tour">
      <section className="tour-stage">
        <video ref={reel} src="./assets/scroll.mp4" poster="./assets/poster.jpg" muted playsInline preload="auto" aria-label="Cemagi villa and coastline"/>
        <div className="tour-intro" ref={intro}>
          <h1>K Club Cemagi</h1>
          <p>Private pool villas in Bali from $399,000</p>
          <button className="glass film-play" onClick={watch}>
            <svg aria-hidden="true" width="13" height="14" viewBox="0 0 13 14"><path fill="currentColor" d="M2 1v12l10-6z"/></svg>
            Watch film
          </button>
          <span className="cue">Scroll to explore ↓</span>
        </div>
      </section>
      <dialog ref={viewer} aria-label="Cemagi film" className="full-film"
        onClose={()=>film.current!.pause()}>
        <video ref={film} controls playsInline preload="none" src="./assets/cemagi.mp4"/>
        <button className="glass close-gallery" aria-label="Close film" onClick={()=>viewer.current!.close()}>×</button>
      </dialog>
    </div>
  )
}

