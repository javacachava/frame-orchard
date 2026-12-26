import { useEffect, useRef, useState } from 'react';

interface Props { order: number; captions: [string, string]; locale: 'es' | 'en' }
export default function Gallery({ order, captions, locale }: Props) {
  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const en = locale === 'en';
  useEffect(() => { setReady(true); }, []);
  useEffect(() => {
    if (selected === null || !dialog.current) return;
    const element = dialog.current;
    if (!element.open) element.showModal();
    let disposed = false;
    let stop: (() => void) | undefined;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      void import('gsap').then(({gsap}) => {
        if (disposed) return;
        const art = element.querySelector('.art');
        if (art) {
          const tween = gsap.fromTo(art, {y: 14}, {y: 0, duration: .55, ease: 'power2.out', clearProps: 'transform'});
          stop = () => tween.kill();
        }
      }).catch(() => {});
    }
    return () => { disposed = true; stop?.(); };
  }, [selected]);
  return <>
    <div className="case-grid">{captions.map((caption, index) => <figure key={caption}>
      <div className={`art art-${order} case-art case-art-${index === 0 ? 'a' : 'b'}`} aria-hidden="true"><span></span><i></i><b></b></div>
      <figcaption><span>{caption}</span><span>{en ? 'VISUAL STUDY' : 'ESTUDIO VISUAL'}</span></figcaption>
      {ready && <button className="gallery-open" type="button" onClick={() => setSelected(index)}>{en ? `Enlarge ${caption}` : `Ampliar ${caption}`}</button>}
    </figure>)}</div>
    {selected !== null && <dialog ref={dialog} className="gallery-dialog" aria-labelledby="gallery-dialog-title" onClose={() => setSelected(null)}>
      <div className="gallery-dialog-head"><h3 id="gallery-dialog-title">{captions[selected]}</h3><button type="button" onClick={() => dialog.current?.close()}>{en ? 'Close' : 'Cerrar'}</button></div>
      <div className={`art art-${order} case-art case-art-${selected === 0 ? 'a' : 'b'}`} aria-hidden="true"><span></span><i></i><b></b></div>
    </dialog>}
  </>;
}
