import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

interface Props {
  urls: string[];
  from: string;
}

/** The sender's photos as polaroids for the recipient. Tap one to see it big. */
export function PhotoGallery({ urls, from }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  if (!urls.length) return null;

  return (
    <section className="gallery pop-in" aria-label={`Photos from ${from}`}>
      <h2>📸 Photos from {from}</h2>
      <div className={`gallery-row count-${Math.min(urls.length, 4)}`}>
        {urls.map((url, i) => (
          <button
            key={url}
            className="polaroid"
            style={{ ["--tilt" as string]: `${[-4, 3, -2, 4][i % 4]}deg`, animationDelay: `${0.2 + i * 0.15}s` }}
            onClick={() => setOpen(i)}
            aria-label={`Open photo ${i + 1}`}
          >
            <img src={url} alt={`Photo ${i + 1} from ${from}`} loading="lazy" />
          </button>
        ))}
      </div>
      {open !== null && <Lightbox urls={urls} from={from} index={open} onChange={setOpen} />}
    </section>
  );
}

interface LightboxProps {
  urls: string[];
  from: string;
  index: number;
  onChange: (i: number | null) => void;
}

/** Full-screen photo viewer. Rendered on <body> so animated (transformed) parents can't trap it. */
function Lightbox({ urls, from, index, onChange }: LightboxProps) {
  const n = urls.length;
  const go = (step: number) => onChange((index + step + n) % n);
  const close = () => onChange(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft" && n > 1) go(-1);
      else if (e.key === "ArrowRight" && n > 1) go(1);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  });

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={`Photo ${index + 1} of ${n}`} onClick={close}>
      <button className="lightbox-close" onClick={close} aria-label="Close">×</button>
      <div className="lightbox-stage">
        <img key={urls[index]} src={urls[index]} alt={`Photo ${index + 1} from ${from}`} onClick={(e) => e.stopPropagation()} />
      </div>
      {n > 1 && (
        <div className="lightbox-nav" onClick={(e) => e.stopPropagation()}>
          <button onClick={() => go(-1)} aria-label="Previous photo">‹</button>
          <span>{index + 1} / {n}</span>
          <button onClick={() => go(1)} aria-label="Next photo">›</button>
        </div>
      )}
    </div>,
    document.body,
  );
}
