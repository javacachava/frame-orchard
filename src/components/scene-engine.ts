import * as THREE from 'three';

/** Create a self-contained WebGL scene. It never owns navigation or scrolling. */
export function createScene(container: HTMLElement, onContextLost: () => void): () => void {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.z = 6;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x675887, 2.2));
  const light = new THREE.DirectionalLight(0xffffff, 2.5);
  light.position.set(2, 4, 5); scene.add(light);

  const segments = 220, across = 20, positions: number[] = [], indices: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments * Math.PI * 2;
    for (let j = 0; j <= across; j++) {
      const v = (j / across - .5) * .9, radius = 1.1 + v * Math.cos(t * 2);
      positions.push(radius * Math.cos(t), radius * Math.sin(t), v * Math.sin(t * 2));
      if (i < segments && j < across) {
        const n = i * (across + 1) + j;
        indices.push(n, n + 1, n + across + 1, n + 1, n + across + 2, n + across + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  // The duplicated ring vertices meet at the seam; average their normals for smooth light.
  const normal = geometry.getAttribute('normal');
  for (let j = 0; j <= across; j++) {
    const first = j, last = segments * (across + 1) + j;
    const averaged = new THREE.Vector3(normal.getX(first) + normal.getX(last), normal.getY(first) + normal.getY(last), normal.getZ(first) + normal.getZ(last)).normalize();
    normal.setXYZ(first, averaged.x, averaged.y, averaged.z);
    normal.setXYZ(last, averaged.x, averaged.y, averaged.z);
  }
  normal.needsUpdate = true;
  const material = new THREE.MeshStandardMaterial({ color: 0xbca7d9, roughness: .3, metalness: .5, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geometry, material); mesh.rotation.x = .65; scene.add(mesh);
  const orbitGeometry = new THREE.TorusGeometry(1.8, .008, 8, 160);
  const orbitMaterial = new THREE.MeshBasicMaterial({ color: 0xf8e9e8, transparent: true, opacity: .75 });
  const orbit = new THREE.Mesh(orbitGeometry, orbitMaterial); orbit.rotation.set(.8, .5, .2); scene.add(orbit);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.append(renderer.domElement);

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = true, frame = 0, running = true, tx = 0, ty = .65;
  const render = () => {
    if (!running || !visible || document.hidden) return;
    if (!motion.matches) { mesh.rotation.y += (tx - mesh.rotation.y) * .06 + .003; mesh.rotation.x += (ty - mesh.rotation.x) * .06; }
    renderer.render(scene, camera);
    if (!motion.matches) frame = requestAnimationFrame(render);
  };
  const restart = () => { cancelAnimationFrame(frame); if (visible && !document.hidden) render(); };
  const intersection = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => { visible = entries[0]?.isIntersecting ?? false; restart(); }) : null;
  intersection?.observe(container);
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    camera.aspect = width / height; camera.updateProjectionMatrix(); renderer.setSize(width, height);
    if (motion.matches && visible && !document.hidden) renderer.render(scene, camera);
  };
  const resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  resizeObserver?.observe(container);
  if (!resizeObserver) window.addEventListener('resize', resize);
  const move = (event: PointerEvent) => {
    if (motion.matches) return;
    const rect = container.getBoundingClientRect();
    tx = (event.clientX - rect.left) / rect.width - .5;
    ty = .65 + (event.clientY - rect.top) / rect.height - .5;
  };
  const contextLost = (event: Event) => { event.preventDefault(); onContextLost(); };
  container.addEventListener('pointermove', move);
  renderer.domElement.addEventListener('webglcontextlost', contextLost);
  document.addEventListener('visibilitychange', restart);
  motion.addEventListener('change', restart);
  const cleanup = () => {
    if (!running) return;
    running = false; cancelAnimationFrame(frame);
    intersection?.disconnect(); resizeObserver?.disconnect(); window.removeEventListener('resize', resize);
    container.removeEventListener('pointermove', move); renderer.domElement.removeEventListener('webglcontextlost', contextLost);
    document.removeEventListener('visibilitychange', restart); motion.removeEventListener('change', restart);
    geometry.dispose(); material.dispose(); orbitGeometry.dispose(); orbitMaterial.dispose(); renderer.dispose(); renderer.domElement.remove();
  };
  try { resize(); render(); }
  catch (error) { cleanup(); throw error; }
  return cleanup;
}
