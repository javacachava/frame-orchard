import { useEffect, useRef, useState } from 'react';

type State = 'static' | 'loading' | 'ready' | 'failed';
export default function Scene({locale}: {locale: 'es' | 'en'}) {
  const en = locale === 'en';
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<State>('static');
  const container = useRef<HTMLDivElement>(null);
  const destroy = useRef<(() => void) | null>(null);
  const generation = useRef(0);
  useEffect(() => {
    setHydrated(true);
    const leave = () => { generation.current++; destroy.current?.(); destroy.current = null; setState('static'); };
    window.addEventListener('pagehide', leave);
    return () => { window.removeEventListener('pagehide', leave); generation.current++; destroy.current?.(); destroy.current = null; };
  }, []);
  async function toggle() {
    if (destroy.current) { generation.current++; destroy.current(); destroy.current = null; setState('static'); return; }
    const current = ++generation.current; setState('loading');
    try {
      const {createScene} = await import('./scene-engine');
      if (current !== generation.current || !container.current) return;
      destroy.current = createScene(container.current, () => { destroy.current?.(); destroy.current = null; generation.current++; setState('failed'); });
      setState('ready');
    } catch {
      destroy.current?.(); destroy.current = null;
      if (current === generation.current) setState('failed');
    }
  }
  const label = state === 'loading' ? (en ? 'Loading…' : 'Cargando…') : state === 'ready' ? (en ? 'Close 3D' : 'Cerrar 3D') : (en ? 'Explore 3D' : 'Explorar 3D');
  const status = state === 'ready' ? (en ? 'Concept scene active.' : 'Escena conceptual activa.') : state === 'failed' ? (en ? '3D could not be started. The static view remains available.' : 'No se pudo activar 3D. La vista estática sigue disponible.') : (en ? 'Static view. Activate 3D to explore.' : 'Vista estática. Activa 3D para explorar.');
  return <div className="hero-art"><div className={`scene${state === 'ready' ? ' ready' : ''}`} ref={container}><div className="scene-poster" aria-hidden="true"><span></span></div></div><div className="scene-meta"><span>{en ? 'OBJECT / 01' : 'OBJETO / 01'}</span><button type="button" disabled={!hydrated || state === 'loading'} aria-pressed={state === 'ready'} onClick={toggle}>{label}</button></div><p className="scene-status" role="status">{status}</p><noscript><p>{en ? 'The static view is available without JavaScript.' : 'La vista estática está disponible sin JavaScript.'}</p></noscript></div>;
}
