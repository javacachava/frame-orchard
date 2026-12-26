import { useEffect, useState } from 'react';

export default function StudyVisual({ order, locale }: { order: number; locale: 'es' | 'en' }) {
  const [ready, setReady] = useState(false);
  const [shifted, setShifted] = useState(false);
  const en = locale === 'en';
  useEffect(() => { setReady(true); }, []);
  return <section className="project-visual">
    <div className={`art art-${order}${shifted ? ' is-shifted' : ''}`} id={order === 6 ? 'gesture-art' : undefined} aria-hidden="true"><span></span><i></i><b></b></div>
    {order === 6 && ready && <div className="study-interaction"><div><span className="eyebrow">{en ? 'EXPERIMENT / VISUAL STATE' : 'EXPERIMENTO / ESTADO VISUAL'}</span><p role="status">{en ? `Composition ${shifted ? 2 : 1} of 2.` : `Composición ${shifted ? 2 : 1} de 2.`}</p></div><button type="button" aria-pressed={shifted} onClick={() => setShifted(!shifted)}>{en ? 'Change composition' : 'Cambiar composición'}</button></div>}
  </section>;
}
