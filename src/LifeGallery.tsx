import { useEffect, useRef, type CSSProperties } from 'react'
import type { CollectionEntry, CollectionPhoto } from './content/collection'

type Props = {
  entries: CollectionEntry[]
  onPhotoOpen: (photo: CollectionPhoto) => void
}

const formatDate = (date: string) => date.replace(/-/g, '.')

export default function LifeGallery({ entries, onPhotoOpen }: Props) {
  const galleryRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const gallery = galleryRef.current
    if (!gallery) return

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const photos = Array.from(gallery.querySelectorAll<HTMLElement>('.life-photo'))
    let frame = 0
    let pointerX = 0
    let pointerY = 0

    const reset = () => {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      for (const photo of photos) {
        photo.style.removeProperty('--float-x')
        photo.style.removeProperty('--float-y')
        photo.style.removeProperty('--tilt-x')
        photo.style.removeProperty('--tilt-y')
      }
    }

    const update = () => {
      frame = 0
      for (const photo of photos) {
        const rect = photo.getBoundingClientRect()
        if (rect.bottom < 0 || rect.top > window.innerHeight) continue

        const dx = pointerX - (rect.left + rect.width / 2)
        const dy = pointerY - (rect.top + rect.height / 2)
        const reach = Math.max(rect.width, rect.height) * 1.15 + 120
        const strength = Math.max(0, 1 - Math.hypot(dx, dy) / reach)
        const x = Math.max(-1, Math.min(1, dx / (rect.width / 2))) * strength
        const y = Math.max(-1, Math.min(1, dy / (rect.height / 2))) * strength
        const distance = photo.classList.contains('life-photo-lead') ? 12 : 7

        photo.style.setProperty('--float-x', `${(x * distance).toFixed(2)}px`)
        photo.style.setProperty('--float-y', `${(y * distance * .75).toFixed(2)}px`)
        photo.style.setProperty('--tilt-x', `${(-y * 2.4).toFixed(2)}deg`)
        photo.style.setProperty('--tilt-y', `${(x * 2.4).toFixed(2)}deg`)
      }
    }

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !finePointer.matches || reducedMotion.matches) return
      pointerX = event.clientX
      pointerY = event.clientY
      if (!frame) frame = requestAnimationFrame(update)
    }

    gallery.addEventListener('pointermove', move, { passive: true })
    gallery.addEventListener('pointerleave', reset)
    reducedMotion.addEventListener('change', reset)
    return () => {
      gallery.removeEventListener('pointermove', move)
      gallery.removeEventListener('pointerleave', reset)
      reducedMotion.removeEventListener('change', reset)
      reset()
    }
  }, [entries])

  return <div className="life-gallery" ref={galleryRef}>
    <div className="life-intro">
      <span>THE PRIVATE COLLECTION</span>
      <p>一些路过的风景，和想留在纸上的片刻。</p>
    </div>
    {entries.length === 0 ? <p className="life-empty">藏品还在整理中。</p> : <div className="life-timeline">
      {entries.map((entry, index) => {
        const [lead, ...companions] = entry.photos
        return <article className={`life-entry ${index % 2 ? 'life-entry-right' : 'life-entry-left'}`} key={entry.id}>
          <div className="life-entry-story">
            <span className="life-entry-number">NO. {String(index + 1).padStart(2, '0')}</span>
            <time dateTime={entry.date}>{formatDate(entry.date)}</time>
            {entry.location && <h2>{entry.location}</h2>}
            <p>{entry.text || lead?.caption}</p>
            <span className="life-entry-flourish" aria-hidden="true">✦</span>
          </div>
          {lead && <div className="life-entry-media">
            <button className={`life-photo life-photo-lead is-${lead.kind}`} type="button" onClick={() => onPhotoOpen(lead)} aria-label={`放大：${lead.caption}`}>
              <span className="life-photo-corners" aria-hidden="true" />
              <img src={lead.src} srcSet={lead.srcSet} sizes="(max-width: 700px) 88vw, 420px" width={lead.width} height={lead.height} loading={index < 2 ? 'eager' : 'lazy'} decoding="async" alt={lead.alt} />
              <span className="life-photo-label">{lead.kind === 'drawing' ? 'A DRAWING' : 'A PHOTOGRAPH'} <b>↗</b></span>
            </button>
            {companions.length > 0 && <div className="life-companions" aria-label="同日的其他照片">{companions.map((photo, photoIndex) => <button className={`life-photo life-photo-companion is-${photo.kind}`} type="button" key={photo.key} onClick={() => onPhotoOpen(photo)} aria-label={`放大：${photo.caption}`} style={{ '--photo-tilt': `${photoIndex % 2 ? 2 : -2}deg` } as CSSProperties}>
              <img src={photo.src} srcSet={photo.srcSet} sizes="(max-width: 700px) 28vw, 126px" width={photo.width} height={photo.height} loading="lazy" decoding="async" alt={photo.alt} />
            </button>)}</div>}
          </div>}
        </article>
      })}
    </div>}
    <div className="life-endmark" aria-hidden="true">✦ &nbsp; W &nbsp; ✦</div>
  </div>
}
