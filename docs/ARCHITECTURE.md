# Arquitectura de Frame Orchard

Este documento sigue la estructura de [arc42](https://arc42.org/overview) en versión reducida y los niveles de [C4](https://c4model.com/) para los diagramas. Distingue en todo momento entre lo que el prototipo **hace hoy** y lo que el diseño de producción **propone**. Las decisiones con alternativas están en los [ADR](adr/); el calendario, en la [hoja de ruta](ROADMAP.md).

> **Convención de estados.** *Implementado*: existe en el código y tiene prueba. *Simulado*: existe la interfaz, sin la función real. *Diseñado*: está decidido en un ADR, pero no está construido. *Concepto*: es una idea sin decisión tomada.

## 1. Objetivos y alcance

**Qué es.** Un sitio web conceptual para un estudio creativo ficticio. Sirve para demostrar cómo se construye un sitio editorial de alta calidad como sitio estático: contenido validado, interactividad solo donde aporta, dos idiomas y una escena 3D opcional que nunca bloquea la navegación.

**Objetivos del prototipo**

| Objetivo | Cómo se cumple hoy |
|---|---|
| Seis trabajos conceptuales accesibles directamente por URL | Una página por estudio e idioma, generada en la compilación |
| Contenido que no se pueda publicar roto | Esquema Zod e invariantes entre idiomas que rompen la compilación |
| Interactividad mínima | Tres islas de React, hidratadas al acercarse; el motor 3D solo al activarlo |
| Funciona sin JavaScript en lo esencial | Menú, navegación y composiciones son HTML y CSS |
| Dos idiomas equivalentes | Mismos seis slugs y orden en español e inglés |

**Fuera de alcance:** tienda, CMS multiusuario, cuentas, analítica, comentarios y plantillas genéricas clonadas. El formulario real queda para la fase de producción (ver [ADR 0005](adr/0005-formulario-real-en-sitio-estatico.md)).

**Declaración de honestidad.** Los trabajos son ejercicios de composición, no proyectos de clientes. El sitio no contiene testimonios, cifras ni precios, y debe seguir así mientras sea un proyecto conceptual.

## 2. Restricciones

| Restricción | Origen |
|---|---|
| Sitio estático sin servidor propio | Decisión de producto: [ADR 0001](adr/0001-independent-static-site.md) |
| Sin CMS remoto en el prototipo | [Especificación](SPEC.md) |
| Todas las páginas en `noindex,nofollow` mientras sea un concepto | Decisión de producto; ver [ADR 0004](adr/0004-internacionalizacion-seo-e-indexacion.md) |
| Tipografías, formas y marca originales, sin recursos de los sitios de referencia | [Licencias](licenses.md) |
| GSAP bajo la licencia estándar sin cargo | Se revisó el 26 de diciembre de 2026; ver [ADR 0003](adr/0003-imagenes-movimiento-y-presupuesto-de-rendimiento.md) |
| Node 24 y npm con `package-lock.json` | Reproducibilidad de la compilación y de CI |
| Ningún recurso 3D es necesario para navegar | Criterio de aceptación de la [especificación](SPEC.md) |

## 3. Contexto

```mermaid
flowchart LR
  visitor["Visitante<br/>navegador"]
  editor["Persona editora<br/>Markdown en Git"]
  subgraph system["Frame Orchard"]
    site["Sitio estático<br/>HTML, CSS y JavaScript por islas"]
  end
  repo[("Repositorio Git<br/>contenido y código")]
  ci["Integración continua<br/>lint, compilación y pruebas"]
  host["Alojamiento estático<br/>CDN con HTTPS"]
  search["Buscadores<br/>objetivo"]
  fn["Función de envío<br/>objetivo, no existe hoy"]
  turnstile["Cloudflare Turnstile<br/>objetivo"]
  mail["Proveedor de correo<br/>objetivo"]
  editor -->|"propone cambios"| repo
  repo --> ci
  ci -->|"genera dist"| host
  host --> site
  visitor -->|"HTTPS"| site
  search -.->|"rastrea, si se retira noindex"| site
  site -.->|"POST, objetivo"| fn
  fn -.->|"verifica el token"| turnstile
  fn -.->|"envía el mensaje"| mail
```

Las líneas continuas existen hoy, salvo la publicación, que es una decisión pendiente. Las discontinuas son el diseño de producción. El prototipo no se comunica con ningún servicio externo.

## 4. Estrategia de la solución

| Decisión | Resumen | Detalle |
|---|---|---|
| Sitio independiente y estático | Una aplicación Astro con sus propias dependencias; todo se genera en la compilación | [ADR 0001](adr/0001-independent-static-site.md) |
| El contenido es código validado | Markdown con frontmatter, esquema Zod e invariantes entre idiomas; un error rompe la compilación | [ADR 0002](adr/0002-contenido-en-markdown-con-esquema-y-edicion-por-git.md) |
| Rendimiento por presupuesto | Imágenes AVIF y WebP adaptativas, motor 3D y GSAP cargados bajo demanda, umbrales de Core Web Vitals | [ADR 0003](adr/0003-imagenes-movimiento-y-presupuesto-de-rendimiento.md) |
| Idiomas y búsqueda | Enrutamiento i18n de Astro, hreflang en el sitemap y metadatos por página, sin retirar `noindex` sin aprobación | [ADR 0004](adr/0004-internacionalizacion-seo-e-indexacion.md) |
| Formulario real sin base de datos | Función en el borde, verificación con Turnstile y envío por API de correo | [ADR 0005](adr/0005-formulario-real-en-sitio-estatico.md) |

## 5. Vista de bloques

### 5.1 Sitio (hoy)

```mermaid
flowchart LR
  subgraph build["Compilación"]
    md["12 documentos Markdown<br/>6 por idioma"] --> schema["Esquema Zod<br/>content.config.ts"]
    schema --> invariants["Invariantes entre idiomas<br/>lib/studies.ts"]
    invariants --> pages["Páginas Astro<br/>rutas es y en"]
    pages --> dist["dist: HTML, CSS y JavaScript"]
  end
  subgraph browser["Navegador"]
    html["HTML con composiciones CSS"]
    gallery["Isla React: galería<br/>client:visible"]
    scene["Isla React: escena<br/>client:visible"]
    three["Three.js<br/>solo al activar"]
    gsap["GSAP<br/>solo al ampliar con movimiento"]
    form["Formulario simulado<br/>sin red"]
  end
  dist --> html
  html --> gallery
  html --> scene
  scene -->|"clic en Explorar 3D"| three
  gallery -->|"al ampliar"| gsap
  html --> form
```

| Bloque | Responsabilidad | Archivo |
|---|---|---|
| Colección `studies` | Define los campos obligatorios de cada estudio y carga los Markdown | `src/content.config.ts` |
| Cargador de estudios | Ordena por idioma, exige seis estudios distintos y rutas iguales en los dos idiomas | `src/lib/studies.ts` |
| Layout base | Cabecera, menú móvil con `<details>`, metadatos, pie y aviso del prototipo | `src/layouts/Base.astro` |
| Páginas | Rutas en español y su espejo en `en/`: inicio, trabajos, estudio, contacto y 404 | `src/pages/` |
| Galería | Diálogo nativo, cierre con Escape y una animación de entrada de 0,55 s con GSAP si hay movimiento | `src/components/Gallery.tsx` |
| Escena | Controla el estado (póster, cargando, activa, fallida) y carga el motor al activarse | `src/components/Scene.tsx` |
| Motor 3D | Un solo renderizador, resolución limitada y liberación completa de recursos | `src/components/scene-engine.ts` |
| Visual del sexto estudio | Composición interactiva del estudio «Still / moving» | `src/components/StudyVisual.tsx` |
| Formulario | Validación nativa y confirmación etiquetada, sin red | `src/components/Contact.astro` |

### 5.2 Producción (objetivo)

```mermaid
flowchart LR
  subgraph pages["Cloudflare Pages"]
    static["Activos estáticos<br/>dist y archivo _headers"]
    fn["Función onRequestPost<br/>ruta /api/contact"]
  end
  browser["Navegador"] -->|"GET páginas y activos"| static
  browser -->|"POST del formulario"| fn
  fn -->|"siteverify"| ts["Cloudflare Turnstile"]
  fn -->|"HTTPS con clave secreta"| mail["API de correo transaccional"]
  secrets[("Secretos cifrados<br/>del proyecto")] -.-> fn
```

La función es opcional: solo existe cuando se activa el formulario real. Si el sitio se aloja en otro proveedor, la función se sustituye por el equivalente de ese proveedor y el contrato de la petición (ver el apartado 6.5) no cambia. Hoy el sitio publicado en el portafolio se sirve como archivos estáticos bajo `/demos/frame-orchard/`, sin función.

## 6. Vista de ejecución

### 6.1 Compilación y validación del contenido

```mermaid
flowchart TD
  start["npm run build"] --> load["Cargar los .md de src/content/studies"]
  load --> schema{"¿Cada frontmatter cumple el esquema?"}
  schema -->|"no"| fail1["Error de compilación: campo inválido"]
  schema -->|"sí"| count{"¿Seis estudios distintos y ordenados por idioma?"}
  count -->|"no"| fail2["Error: se requieren seis estudios ordenados"]
  count -->|"sí"| match{"¿Mismos slugs en español e inglés?"}
  match -->|"no"| fail3["Error: las rutas deben coincidir entre idiomas"]
  match -->|"sí"| render["Generar páginas es y en"]
  render --> sitemap{"¿Está definido FRAME_ORCHARD_SITE?"}
  sitemap -->|"sí"| sm["Generar sitemap-index y sitemap-0"]
  sitemap -->|"no"| skip["Sin sitemap"]
  sm --> done["dist listo"]
  skip --> done
```

Dos de estos fallos tienen prueba automática: un orden fuera de rango y rutas distintas entre idiomas (`tests/collection-validation.mjs`). Hoy **no** se comprueba que la carpeta de un documento (`es/` o `en/`) coincida con su campo `locale`: un archivo mal colocado pasaría la validación. Está anotado en la [hoja de ruta](ROADMAP.md).

### 6.2 Carga progresiva de JavaScript

```mermaid
sequenceDiagram
  actor V as Visitante
  participant B as Navegador
  participant H as Servidor estático
  V->>B: Abre la página de inicio
  B->>H: GET HTML, CSS y fuentes
  H-->>B: Página completa y legible sin JavaScript
  B->>B: Hidrata la isla de la escena cuando es visible
  V->>B: Pulsa Explorar 3D
  B->>H: GET del paquete scene-engine con Three.js
  H-->>B: Unos 533 kB
  B->>B: Crea el renderizador y muestra la escena
  V->>B: En un estudio, amplía una imagen de la galería
  B->>H: GET del paquete de GSAP si hay movimiento
  H-->>B: Unos 70 kB
```

Los tamaños son los de la compilación del prototipo en la fecha de redacción (`scene-engine` 532.843 B, `client` de React 212.361 B, `gsap` 69.993 B y CSS 14.774 B). El presupuesto que fija el [ADR 0003](adr/0003-imagenes-movimiento-y-presupuesto-de-rendimiento.md) parte de estas cifras.

### 6.3 Ciclo de vida de la escena 3D

```mermaid
stateDiagram-v2
  [*] --> Poster
  Poster --> Cargando: clic en Explorar 3D
  Cargando --> Activa: motor listo
  Cargando --> Fallida: error al importar o crear el renderizador
  Activa --> Poster: clic en Cerrar 3D o pagehide
  Activa --> Fallida: webglcontextlost
  Fallida --> Cargando: nuevo clic
  Fallida --> Poster: pagehide
```

El póster es una composición CSS y es el estado por defecto, también sin WebGL. Un contador de generaciones descarta cargas tardías: si la persona cierra o abandona la página mientras el motor se descarga, la carga ya no crea nada. En la escena activa, el motor se pausa cuando el contenedor sale de pantalla o la pestaña se oculta y, con movimiento reducido, dibuja un solo fotograma en lugar de animar.

### 6.4 Formulario de contacto (hoy: simulado)

El formulario tiene tres campos (`name`, hasta 100 caracteres; `email`, hasta 150, de tipo correo; `idea`, hasta 2.000), con validación nativa. El botón nace desactivado y un script lo activa, de modo que sin JavaScript no se puede pulsar y un aviso `<noscript>` lo explica. Al enviar, `reportValidity()` comprueba los campos y el script escribe «Demostración completada: no se ha enviado ni guardado ningún mensaje». No hay petición de red.

### 6.5 Envío del formulario real (objetivo)

```mermaid
sequenceDiagram
  actor V as Visitante
  participant B as Navegador
  participant F as Función en el borde
  participant T as Turnstile
  participant M as API de correo
  V->>B: Completa el formulario
  B->>T: Widget genera un token de verificación
  T-->>B: Token
  V->>B: Envía
  B->>F: POST con name, email, idea y el token
  F->>F: Valida longitudes y formato con el mismo esquema
  F->>T: siteverify con el secreto y el token
  alt Token inválido o repetido
    T-->>F: success false
    F-->>B: 400 con un código de error
    B-->>V: Aviso para reintentar
  else Token válido
    T-->>F: success true
    F->>M: Envía el mensaje por HTTPS
    M-->>F: 2xx
    F-->>B: 200
    B-->>V: Confirmación real
  end
```

El widget por sí solo no protege nada: la verificación del token en el servidor es lo que cuenta. Los detalles, las alternativas y los límites están en el [ADR 0005](adr/0005-formulario-real-en-sitio-estatico.md).

### 6.6 Estados del formulario real (objetivo)

```mermaid
stateDiagram-v2
  [*] --> Reposo
  Reposo --> ValidandoLocal: envío
  ValidandoLocal --> Reposo: campo inválido, se enfoca el primero
  ValidandoLocal --> Enviando: campos válidos
  Enviando --> Enviado: respuesta 200
  Enviando --> ErrorRecuperable: 400, red caída o 5xx
  ErrorRecuperable --> Enviando: reintento con un token nuevo
  Enviado --> [*]
```

## 7. Vista de despliegue

```mermaid
flowchart LR
  dev["Desarrollo local<br/>npm run dev, puerto 4322"] --> pr["Pull request"]
  pr --> ci["GitHub Actions<br/>lint, check, build y pruebas"]
  ci --> merge["Fusión en main"]
  merge --> build["npm run build<br/>con FRAME_ORCHARD_SITE"]
  build --> upload["Subida de dist"]
  upload --> cdn["CDN con HTTPS<br/>objetivo"]
```

**Hoy.** El prototipo se compila con `DEMO_BASE=/demos/frame-orchard/` y se sirve como archivos estáticos en el sitio del portafolio. No hay función ni `_headers` propios.

**Objetivo.** Un alojamiento estático con CDN que sirva `index.html` de cada directorio y `404.html`, siempre por HTTPS.

| Aspecto | Propuesta | Notas |
|---|---|---|
| Caché de `/_astro/*` | `Cache-Control: public, max-age=31536000, immutable` | Los archivos llevan huella en el nombre; en Pages se configura en un archivo `_headers` |
| Caché de las páginas HTML | Revalidación en cada visita | Así un cambio de contenido se ve sin esperar |
| `_headers` | Hasta 100 reglas y 2.000 caracteres por línea | Límites de Cloudflare Pages |
| Seguridad | `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` vacía para las funciones que no se usan | Ver el apartado 9 |
| CSP | Propuesta inicial en el [ADR 0005](adr/0005-formulario-real-en-sitio-estatico.md): hay que permitir Turnstile solo en la página de contacto | Probar primero en modo de solo informe |

## 8. Modelo de datos

### 8.1 Prototipo: contenido de los estudios

El sitio no tiene base de datos. Su único modelo es el esquema del frontmatter de cada documento Markdown, validado con Zod. Cada estudio existe dos veces, una por idioma, enlazadas por `projectSlug`.

```mermaid
erDiagram
  STUDY {
    string locale "es o en"
    string projectSlug "minúsculas separadas por guion"
    int order "1 a 6, único por idioma"
    string title
    string category
    string summary
    string focus
    string heading
    string galleryDescription
    string caption1 "primer pie de galería"
    string caption2 "segundo pie de galería"
    text body "cuerpo en Markdown"
  }
  STUDY_PAIR {
    string projectSlug "ruta compartida"
  }
  STUDY_PAIR ||--|| STUDY : "versión en español"
  STUDY_PAIR ||--|| STUDY : "versión en inglés"
```

| Invariante | Dónde se aplica | Con prueba |
|---|---|---|
| Cada campo del frontmatter existe y no está vacío | Esquema Zod | Parcial: se prueba el rango de `order`, no cada campo |
| `locale` es `es` o `en` | Esquema Zod | No directamente |
| `projectSlug` solo admite minúsculas separadas por guiones | Esquema Zod | No directamente |
| `order` es un entero de 1 a 6 | Esquema Zod | Sí |
| Seis estudios distintos y ordenados por idioma | `lib/studies.ts` | Parcial |
| Mismos slugs en los dos idiomas | `lib/studies.ts` | Sí |
| La carpeta coincide con `locale` | No existe | No |

`STUDY_PAIR` no es un archivo: es la relación implícita que establece `projectSlug`.

### 8.2 Producción: imágenes con texto alternativo bilingüe (diseño)

Cuando el sitio use imágenes reales, cada una necesita dimensiones conocidas (para reservar el espacio y evitar saltos de maquetación) y un texto alternativo en el idioma de su estudio. Como cada idioma tiene su propio documento, el texto alternativo se escribe una vez por documento. El [ADR 0003](adr/0003-imagenes-movimiento-y-presupuesto-de-rendimiento.md) propone ampliar el esquema.

```mermaid
erDiagram
  STUDY ||--o{ STUDY_IMAGE : "contiene"
  STUDY {
    string locale
    string projectSlug
    int order
  }
  STUDY_IMAGE {
    string file "ruta bajo src/assets"
    int width "derivado del archivo por Astro"
    int height "derivado del archivo por Astro"
    string alt "texto alternativo en el idioma del estudio"
    int position "orden dentro de la galería"
  }
```

Los archivos vivirían bajo `src/assets` (o junto a cada documento) para que Astro los procese; los que se dejan en `public/` se copian sin transformar.

## 9. Conceptos transversales

**Seguridad y privacidad.** El prototipo no usa cookies, almacenamiento en el dispositivo, analítica ni peticiones de red. Las tipografías se sirven del mismo origen. Cuando se añada el formulario real, el único dato personal que circula (nombre, correo y mensaje) se envía una vez y no se guarda en el sitio.

**Accesibilidad.** Salto al contenido, menú con `<details>`, galería con diálogo nativo, foco visible, `aria-hidden` en lo decorativo, movimiento reducido en la escena y comprobación con axe. La revisión con lector de pantalla y con pantalla táctil sigue pendiente.

**Idiomas.** Español por defecto y espejo inglés bajo `/en/`, con los mismos seis slugs. El selector de idioma lleva a la página equivalente.

### Amenazas y controles

| Amenaza | Hoy | Objetivo |
|---|---|---|
| Spam y bots en el formulario | No aplica: el formulario no envía | Turnstile con verificación en servidor, validación del esquema y límites de tasa |
| Inyección de cabeceras de correo | No aplica | La función construye el mensaje con cabeceras fijas; los campos del visitante solo van en el cuerpo |
| Filtración de secretos | No hay secretos | Secretos cifrados del proyecto; nunca en el repositorio ni en el navegador |
| Incrustación en un marco de otro sitio | Sin protección | `frame-ancestors` en una cabecera HTTP (no funciona en una etiqueta `<meta>`) |
| Script de terceros comprometido | No hay scripts de terceros | Solo Turnstile en la página de contacto, con CSP que lo permita únicamente allí |
| Compromiso de dependencias | Archivo de bloqueo, `npm audit` y Dependabot | Igual, con acciones de CI fijadas por *commit* |
| Cambio de contenido no revisado | Cambios por *pull request* | `CODEOWNERS` y revisión obligatoria |
| HTML inesperado dentro del Markdown | El contenido viene del repositorio y se revisa | Si la edición se abre a personas ajenas al repositorio, revisar antes cómo se trata el HTML en los documentos |
| Agotar la cuota de la función | No aplica | Revisar el límite de la cuenta (100.000 peticiones diarias en el plan gratuito de Workers) y limitar la tasa en el borde |

## 10. Calidad

| Atributo | Cómo se verifica hoy | Brecha |
|---|---|---|
| Corrección del contenido | Pruebas de colección: orden y rutas entre idiomas | Faltan pruebas de carpeta y `locale`, y de cada campo |
| Funcionalidad de la interfaz | Playwright en Chromium a siete anchos (320, 360, 390, 430, 768, 1440 y 1920 px); menú, galería e idioma también en Firefox y WebKit | WebKit solo corre en CI, no en la máquina de desarrollo |
| Accesibilidad | axe en las páginas principales | Sin lector de pantalla ni dispositivos táctiles |
| Ciclo de vida de la escena | `lifecycle.mjs`: activa, cierra, vuelve al póster y recupera tras un fallo de WebGL | Sin GPU física |
| Rendimiento | Tamaños de los paquetes anotados | Sin medición de Core Web Vitals ni presupuesto en CI |
| SEO | Sitemap condicional probado con un dominio sintético | Sin canonical, hreflang ni Open Graph; todo en `noindex` |
| Reproducibilidad | `npm ci`, Node 24 y versiones exactas | — |

## 11. Riesgos y deuda técnica

| Riesgo o deuda | Efecto | Mitigación |
|---|---|---|
| El aviso «Revisión local» del layout se muestra en todas las compilaciones | Un visitante vería un texto interno | Sustituirlo por un aviso de proyecto conceptual antes de cualquier publicación indexable (hoja de ruta, fase 1) |
| Los textos en inglés son un borrador editorial | Errores de redacción o de tono | Revisión por una persona nativa antes de retirar `noindex` |
| Las rutas de `/en` se escriben a mano | Una página nueva puede olvidar su espejo | Migrar al enrutamiento i18n de Astro ([ADR 0004](adr/0004-internacionalizacion-seo-e-indexacion.md)) y mantener la prueba de rutas |
| GSAP mueve una sola animación de 0,55 s | Un paquete de 70 kB y una licencia que revisar por una función que CSS cubre | Evaluar la sustitución por CSS o Web Animations API ([ADR 0003](adr/0003-imagenes-movimiento-y-presupuesto-de-rendimiento.md)) |
| Sin presupuesto de rendimiento automático | Una imagen o dependencia nueva puede degradar la carga sin que nadie lo vea | Presupuesto en CI (fase 2) |
| El motor 3D pesa unos 533 kB | Coste para quien lo activa en una red lenta | Se descarga solo bajo demanda; vigilar su tamaño al actualizar Three.js |
| Sin revisión en dispositivos reales | Fallos de táctil, de lector de pantalla o de GPU no detectados | Fase 6 |
| `svgo` (dependencia de Astro) fija versiones de `css-select`, `css-what` y `domutils` con avisos de denegación de servicio ante entradas anidadas | `npm audit` fallaría en CI aunque la herramienta solo procesa archivos propios | El repositorio las sustituye mediante `overrides` por las versiones corregidas (`css-select` 7, `css-what` 8.1 y `domutils` 4.1), con la compilación y los complementos de `svgo` que usan selectores probados con ellas. Retirar los `overrides` cuando `svgo` publique una versión que dependa de versiones corregidas y revisarlos en cada actualización de Astro |

## 12. Glosario

| Término | Significado |
|---|---|
| Isla | Componente interactivo que se hidrata en una página que, por lo demás, es HTML estático |
| Content Collections | Mecanismo de Astro para cargar contenido con un esquema validado |
| `client:visible` | Directiva de Astro que hidrata un componente cuando entra en pantalla |
| hreflang | Anotación que indica a los buscadores la versión de una página en otro idioma |
| Turnstile | Verificación anti-abuso de Cloudflare que genera un token que el servidor debe comprobar |
| Core Web Vitals | Métricas de experiencia de carga: LCP, INP y CLS |
| ADR | Registro de decisión de arquitectura |
