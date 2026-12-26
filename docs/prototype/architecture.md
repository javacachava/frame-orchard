# Arquitectura

Astro prerenderiza rutas ES/EN y valida doce documentos Markdown con Content Collections. Cada idioma debe contener los mismos seis slugs y un orden único. Las composiciones y tokens provienen de la revisión local de Frame Orchard. No hay CMS, API, datos reales de clientes ni servicios externos.

```mermaid
flowchart LR
  MD[Markdown ES/EN] --> SC[Esquema y validación]
  SC --> Astro[Astro: páginas estáticas]
  Astro --> UI[HTML y CSS]
  Astro --> Gallery[React: galería y composición]
  Astro --> Scene[React: escena opcional]
  Scene -->|solo al activar| Three[Three.js local]
  Gallery -->|al ampliar, si hay movimiento| GSAP[GSAP local]
  UI --> Form[Formulario simulado, sin red]
```

React se hidrata al acercarse a las zonas interactivas; el HTML incluye las composiciones desde el servidor. La escena 3D carga el motor únicamente al activarla, limita la resolución, escucha la preferencia de movimiento y libera recursos al cerrar, perder contexto o abandonar la página. Si no hay WebGL queda el póster CSS. La galería tiene un diálogo nativo con cierre por teclado; sin JS permanecen las composiciones estáticas. El menú móvil funciona con `details` sin JS. El formulario mantiene su botón deshabilitado si el script no está disponible.

La integración oficial de sitemap solo se activa con un origen explícito. El sitio sigue en `noindex` en cualquier caso. No se ha configurado URL pública, hosting, analítica ni formulario real.

Referencias: [Content Collections de Astro](https://docs.astro.build/en/guides/content-collections/), [integración React de Astro](https://docs.astro.build/en/guides/integrations-guide/react/) y [licencia estándar de GSAP](https://gsap.com/standard-license/).
