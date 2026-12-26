# Especificación del producto: Frame Orchard — Creative website

> Extracto del plan maestro. Describe la versión de producción objetivo. El prototipo implementa solo una parte; consulte la sección *Estado* del README.

**Slug:** `frame-orchard`. **MVP:** sitio de estudio creativo ficticio; proyecto conceptual explícito, sin clientes inventados.

- Inicio editorial, seis trabajos conceptuales con detalle, servicios, estudio, contacto de demostración, navegación/transiciones, una escena 3D interactiva y galerías responsive. Contenido en Markdown/MDX, no CMS remoto en MVP.
- Arquitectura: Astro estático, Content Collections con esquema, React islands solo para galería y Three.js, GSAP con licencia revisada; CSS personalizado, assets WebP/AVIF y poster estático. Formulario simulado con validación y confirmación etiquetada; no envía correos reales. Rutas `/`, `/work`, `/work/[slug]`, `/studio`, `/contact`.
- Identidad: `#352452`, `#C2ACE9`, `#EAE7F3`, `#E7A571`, `#F8F6FC`; Space Grotesk + Geist. Marca de marco geométrico abierto; asimetría editorial, formas abstractas originales, textura limitada y movimiento intencional.
- Aceptación: seis páginas únicas de trabajo accesibles directamente; menú móvil y teclado; sin scroll hijack; escena 3D fallback; ningún recurso 3D requerido para navegar; metadata por página y sitemap.
- Excluye: tienda, CMS multiusuario, formularios reales, plantillas genéricas clonadas.



