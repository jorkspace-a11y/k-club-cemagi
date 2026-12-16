import {useRef, useState} from 'react'

const collection = 'https://chris75.viewin360.co/share/collection/7JRxH?logo=-1&info=0&fs=1&vr=0&gyro=0&theme=000000ff&thumbs=1&inst=0&keys=1'

export function InlineTour(){
  return <section id="360-tour">
    <div>
      <h2>360° resort tour</h2>
      <a href={collection} target="_blank" rel="noopener noreferrer">Open in new tab</a>
    </div>
    <iframe loading="lazy" title="K Club Cemagi interactive 360° tour"
      src={collection} allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>
  </section>
}

export default function VirtualTour(){
  const viewer = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)

  return <>
    <button type="button" aria-haspopup="dialog" onClick={()=>{
      viewer.current?.showModal()
      setOpen(true)
    }}>360° tour</button>
    <dialog className="virtual-tour" ref={viewer} aria-label="K Club Cemagi 360° tour"
      onClose={()=>setOpen(false)}>
      <div>
        <span>Resort tour</span>
        <a href={collection} target="_blank" rel="noopener noreferrer">Open in new tab</a>
        <button onClick={()=>viewer.current?.close()} aria-label="Close 360° tour">Close</button>
      </div>
      {open && <iframe title="K Club Cemagi interactive 360° tour"
        src={collection} allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>}
    </dialog>
  </>
}
