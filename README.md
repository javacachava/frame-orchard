# Frame Orchard

**Sitio web conceptual de un estudio creativo ficticio, construido como sitio estático: seis trabajos de ejemplo con página de detalle y galería, una escena 3D opcional y contenido en Markdown validado por esquema, en español e inglés.**
El repositorio contiene el prototipo funcional, que se genera por completo en tiempo de compilación y no necesita servidor, y el diseño de su versión de producción: imágenes optimizadas, indexación multilingüe, cabeceras de seguridad y un formulario real con verificación anti-abuso sobre una función en el borde.

*English: a conceptual website for a fictional creative studio, built as a static site: six example studies with detail pages and galleries, an optional 3D scene and schema-validated Markdown content, in Spanish and English. The repository also documents the production design: optimized images, multilingual search indexing, security headers and a real contact form with abuse protection on an edge function.*

[![CI](https://github.com/javacachava/frame-orchard/actions/workflows/ci.yml/badge.svg)](https://github.com/javacachava/frame-orchard/actions/workflows/ci.yml)

[Demo en vivo](https://oliverascencio.com/demos/frame-orchard/) · [Arquitectura](docs/ARCHITECTURE.md) · [Hoja de ruta](docs/ROADMAP.md) · [Decisiones (ADR)](docs/adr) · [Índice de documentación](docs/README.md)

![Inicio de Frame Orchard con el titular editorial y la escena conceptual](docs/evidence/home-1440.png)

## Estado

> **Prototipo conceptual, versión 0.1.0.** Frame Orchard no es un estudio real: los seis trabajos son ejercicios de composición, no representan clientes ni encargos y no incluyen testimonios, cifras ni precios. El formulario de contacto es una demostración que no envía ni guarda nada. Las pruebas automatizadas no sustituyen la revisión con lector de pantalla, con pantalla táctil y con una GPU física, que no se ha hecho, y los textos en inglés son un borrador editorial.

| Área | Estado | Detalle |
|---|---|---|
| Seis estudios conceptuales por idioma | Implementado | Doce documentos Markdown validados con un esquema Zod. La compilación falla si un idioma no tiene seis estudios distintos y ordenados, o si las rutas difieren entre idiomas ([ADR 0002](docs/adr/0002-contenido-en-markdown-con-esquema-y-edicion-por-git.md)). |
| Inicio, trabajos, estudio y contacto en español e inglés | Implementado | Rutas equivalentes bajo `/` y `/en/`, y una página directa para cada estudio. |
| Revisión editorial del inglés | Parcial | Los textos ingleses son un borrador sin revisión de una persona nativa. |
| Galería ampliable | Implementado | Diálogo nativo `<dialog>` con cierre por Escape. Las composiciones se ven sin JavaScript. |
| Escena 3D opcional | Implementado | Three.js se descarga solo al pulsar «Explorar 3D», limita la resolución, respeta el movimiento reducido, se pausa fuera de pantalla y libera sus recursos. Si falla, queda el póster CSS. |
| Menú móvil y navegación por teclado | Implementado | El menú usa `<details>` y funciona sin JavaScript. |
| Formulario de contacto | Simulado | Valida en el navegador y muestra una confirmación etiquetada como demostración. No envía ni guarda nada. |
| Sitemap | Parcial | Solo se genera si se define `FRAME_ORCHARD_SITE`. Está probado con un dominio sintético; no hay dominio real. |
| Indexación (canonical, hreflang y Open Graph) | Diseñado | Hoy todas las páginas son `noindex,nofollow` y no llevan canonical, hreflang ni Open Graph ([ADR 0004](docs/adr/0004-internacionalizacion-seo-e-indexacion.md)). |
| Imágenes optimizadas (AVIF y WebP con tamaños adaptativos) | Diseñado | Hoy el arte son composiciones CSS sin imágenes rasterizadas. El flujo para imágenes reales está en el [ADR 0003](docs/adr/0003-imagenes-movimiento-y-presupuesto-de-rendimiento.md). |
| Presupuesto de rendimiento en integración continua | Diseñado | Umbrales de Core Web Vitals y tamaño de los paquetes ([ADR 0003](docs/adr/0003-imagenes-movimiento-y-presupuesto-de-rendimiento.md)). |
| Formulario real con verificación anti-abuso | Diseñado | Función en el borde, Cloudflare Turnstile y un proveedor de correo transaccional, sin base de datos ([ADR 0005](docs/adr/0005-formulario-real-en-sitio-estatico.md)). |
| Cabeceras de seguridad y caché del alojamiento | Diseñado | Descritas en la [arquitectura](docs/ARCHITECTURE.md) (apartado 7) y en el ADR 0005. |
| Edición de contenido sin tocar el código | Concepto | Hoy se edita Markdown en Git con revisión. Un editor basado en Git se evaluaría solo si lo necesita quien edita ([ADR 0002](docs/adr/0002-contenido-en-markdown-con-esquema-y-edicion-por-git.md)). |
| Accesibilidad con lector de pantalla, pantalla táctil y GPU física | Parcial | Verificada con axe y pruebas automatizadas; falta la revisión humana en dispositivos. |
| Tienda, CMS multiusuario, cuentas, analítica y comentarios | Fuera de alcance | Excluidos desde la [especificación](docs/SPEC.md). |

## Qué incluye

- **Contenido como código:** doce documentos Markdown con un esquema Zod. Un campo inválido o una ruta que no existe en los dos idiomas rompe la compilación en lugar de llegar a producción.
- **Seis estudios conceptuales:** Soft geometry, Chroma field, Everyday form, After hours, Common space y Still / moving. Cada uno tiene página propia, galería de dos estados y su contraparte en inglés.
- **Islas mínimas de React:** solo la galería, la escena 3D y el visual del sexto estudio se hidratan, y solo al acercarse a la zona visible (`client:visible`). El resto es HTML y CSS.
- **Escena 3D bajo demanda:** el motor de Three.js pesa unos 533 kB y no se pide hasta que la persona lo activa.
- **Calidad de interfaz:** movimiento reducido, foco visible, galería con diálogo nativo, menú sin JavaScript, siete anchos de pantalla de 320 a 1920 px y comprobación con axe.
- **Identidad propia:** paleta `#352452`, `#C2ACE9`, `#EAE7F3`, `#E7A571` y `#F8F6FC`, con Space Grotesk y Geist alojadas en el mismo origen. No hay analítica ni servicios externos.

## Stack

| Capa | Prototipo (hoy) | Producción (objetivo) |
|---|---|---|
| Generación | Astro 7.4, salida estática | Igual |
| Contenido | Content Collections con cargador `glob`, Markdown y Zod | Igual; un editor basado en Git solo si hace falta ([ADR 0002](docs/adr/0002-contenido-en-markdown-con-esquema-y-edicion-por-git.md)) |
| Interactividad | React 19 en tres islas con `client:visible` | Igual |
| Escena 3D | Three.js 0.187, importado al activarla | Igual, con presupuesto de tamaño en CI |
| Movimiento | GSAP 3.15 solo en la galería: una animación de 0,55 s | CSS o Web Animations API, a evaluar ([ADR 0003](docs/adr/0003-imagenes-movimiento-y-presupuesto-de-rendimiento.md)) |
| Estilos | CSS propio con tokens | Igual |
| Imágenes | Composiciones CSS, sin imágenes rasterizadas | `<Picture>` de Astro con AVIF y WebP, `widths` y `sizes` |
| Idiomas y SEO | Directorios `/en` escritos a mano y `noindex` | Enrutamiento i18n de Astro, hreflang en el sitemap, canonical y Open Graph ([ADR 0004](docs/adr/0004-internacionalizacion-seo-e-indexacion.md)) |
| Formulario | Simulado, sin red | Función de Cloudflare Pages, Turnstile y API de correo; sin almacenamiento ([ADR 0005](docs/adr/0005-formulario-real-en-sitio-estatico.md)) |
| Alojamiento | Vista previa local con `astro preview` | Alojamiento estático con CDN, HTTPS y `_headers` |
| Pruebas | ESLint, `astro check` y Playwright con axe en Chromium, Firefox y WebKit | Además, medición con presupuesto en CI y revisión con lector de pantalla |

## Empezar

Requisitos: Node 24 (`nvm use`) y npm. Las pruebas de interfaz necesitan Google Chrome (en `/usr/bin/google-chrome` o en la ruta de `CHROMIUM_PATH`) y los navegadores de Playwright.

```sh
npm ci
npm run dev        # http://127.0.0.1:4322/
```

Verificación completa, igual que en CI. Dos de las pruebas compilan copias temporales del sitio (validación de la colección y sitemap), de modo que tardan más que el resto:

```sh
npm run lint && npm run check && npm run build
npx playwright install --with-deps chromium firefox webkit
npm run preview &  # sirve dist/ en http://127.0.0.1:4323/
FRAME_ORCHARD_URL=http://127.0.0.1:4323 npm test
```

Variables de entorno:

| Variable | Uso |
|---|---|
| `FRAME_ORCHARD_SITE` | Origen público (`https://ejemplo.com`, sin ruta ni credenciales). Si se define, se genera el sitemap; si no, no se genera. |
| `DEMO_BASE` | Ruta base cuando el sitio se sirve en un subdirectorio, por ejemplo `/demos/frame-orchard/`. |
| `FRAME_ORCHARD_URL` | Origen contra el que corren las pruebas de interfaz (por defecto `http://127.0.0.1:4322`). |
| `CHROMIUM_PATH` | Ruta del ejecutable de Chrome para las pruebas. |

## Estructura

```text
src/
  content/studies/{es,en}/   Seis estudios por idioma en Markdown con frontmatter validado
  content.config.ts          Esquema Zod y cargador de la colección
  lib/studies.ts             Carga, ordena y valida los invariantes entre idiomas
  layouts/Base.astro         Cabecera, menú móvil, metadatos y pie
  components/                Home, Work, WorkGrid, Study, Studio y Contact (Astro);
                             Gallery, Scene y StudyVisual (React); scene-engine.ts (Three.js)
  pages/                     Rutas en español y su espejo bajo en/
  styles/visual-system.css   Identidad visual y tokens
public/assets/               Tipografías Geist y Space Grotesk en WOFF2, con sus licencias OFL
tests/                       collection-validation, sitemap, site (interfaz, tres navegadores, axe)
                             y lifecycle (ciclo de la escena 3D)
docs/                        Arquitectura, hoja de ruta, ADR, especificación, QA, diseño y evidencias
```

## Documentación

| Documento | Contenido |
|---|---|
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Contexto, bloques, flujos, estados, modelo de datos, amenazas y calidad, con diagramas |
| [ROADMAP.md](docs/ROADMAP.md) | Fases hacia producción, criterios de aceptación y preguntas abiertas |
| [adr/](docs/adr) | Decisiones de arquitectura con alternativas y consecuencias |
| [SPEC.md](docs/SPEC.md) | Especificación del producto |
| [QA.md](docs/QA.md) | Registro histórico de verificaciones del prototipo |
| [design/](docs/design) | Identidad de marca y sistema visual |
| [prototype/](docs/prototype) | Documentos originales del prototipo: arquitectura, aceptación y operación |
| [licenses.md](docs/licenses.md) | Licencias y procedencia de tipografías, formas y dependencias |

## Calidad y seguridad

- TypeScript estricto, ESLint, `astro check`, compilación y pruebas en cada cambio (GitHub Actions con permisos de solo lectura y acciones fijadas por *commit*).
- `npm audit` y Dependabot semanal. Política de reporte en [SECURITY.md](SECURITY.md). Tres dependencias transitivas de `svgo` (que usa Astro) tienen avisos de denegación de servicio sin corrección en su versión actual; `package.json` las sustituye mediante `overrides` por las versiones corregidas y el detalle está en la [arquitectura](docs/ARCHITECTURE.md) (apartado 11).
- El sitio no usa cookies, analítica ni almacenamiento en el dispositivo, y no hace peticiones a otros orígenes. El formulario no transmite nada.
- Este repositorio no contiene credenciales ni datos personales. Cuando exista el formulario real, la clave del proveedor de correo y el secreto de Turnstile vivirán como secretos cifrados del alojamiento, nunca en el repositorio ni en el código del navegador.

## Licencia y créditos

El código y los textos propios se publican bajo licencia MIT (véase [LICENSE](LICENSE)). Space Grotesk y Geist se distribuyen con licencia SIL OFL (los textos están en `public/assets/`); Astro, React y Three.js, bajo MIT. GSAP 3.15.1 usa la licencia estándar sin cargo, cuyas condiciones se consultaron en gsap.com el 26 de diciembre de 2026 y deben revisarse antes de cualquier distribución. Las formas, la marca y el contenido son originales y no proceden de sitios de referencia. Los detalles están en [docs/licenses.md](docs/licenses.md).

Autoría: Oliver Ascencio · [oliverascencio.com](https://oliverascencio.com)
