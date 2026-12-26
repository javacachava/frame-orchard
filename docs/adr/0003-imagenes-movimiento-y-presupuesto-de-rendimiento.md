# ADR 0003: Imágenes, movimiento y presupuesto de rendimiento

- **Estado:** parcialmente implementada. La carga bajo demanda del motor 3D y de GSAP existe en el prototipo; el flujo de imágenes, la decisión sobre GSAP y el presupuesto en integración continua son diseño y se ejecutan en la fase 2 de la [hoja de ruta](../ROADMAP.md).
- **Fecha:** 2026-12-26

## Contexto

La [especificación](../SPEC.md) pide recursos en WebP o AVIF, un póster estático para la escena 3D, GSAP con licencia revisada y ningún scroll secuestrado. El prototipo todavía **no tiene imágenes rasterizadas**: el arte de cada estudio son composiciones CSS. Eso lo hace muy ligero, pero también significa que el flujo que se necesitará en cuanto haya fotografía o ilustración no está probado.

Lo que sí pesa hoy, medido sobre la compilación del prototipo (bytes sin comprimir):

| Archivo | Tamaño | Cuándo se pide |
|---|---|---|
| `scene-engine` (Three.js) | 532.843 B | Solo al pulsar «Explorar 3D» |
| `client` (runtime de React) | 212.361 B | Al hidratar la primera isla visible |
| `gsap` | 69.993 B | Solo al ampliar una imagen de la galería con movimiento permitido |
| CSS | 14.774 B | En todas las páginas |
| Geist y Space Grotesk (WOFF2) | 29.400 B y 22.288 B | En todas las páginas |

El conjunto de `dist/` ocupa unos 1,2 MB en 37 archivos.

El criterio de aceptación de rendimiento debe expresarse con las métricas que usan los buscadores y los navegadores. Los umbrales «buenos» de [Core Web Vitals](https://web.dev/articles/vitals), evaluados en el percentil 75 de las visitas, son: LCP de 2,5 s o menos, INP de 200 ms o menos y CLS de 0,1 o menos.

## Opciones consideradas

**Imágenes**

| Opción | A favor | En contra |
|---|---|---|
| **Componente `<Picture>` de Astro con AVIF y WebP, `widths` y `sizes`, sobre imágenes en `src/assets`** (elegida) | La compilación genera los formatos y tamaños; el navegador elige el adecuado; las dimensiones salen del archivo y evitan saltos de maquetación | Aumenta el tiempo de compilación con muchas imágenes; exige que el original esté en el repositorio |
| Imágenes ya optimizadas colocadas a mano en `public/` | Sin paso de compilación | Los archivos de `public/` se copian tal cual, sin transformar ni renombrar con huella; la optimización depende de la disciplina de cada persona |
| Servicio de transformación de la CDN o de un tercero | No pesa en la compilación | Dependencia externa y, normalmente, coste; no es necesaria con pocas imágenes |
| Solo `<Image>` con un formato | Más simple | Pierde AVIF o WebP según el caso y no ofrece alternativas por formato |

**Movimiento**

| Opción | A favor | En contra |
|---|---|---|
| Mantener GSAP | Ya funciona; da control fino si el sitio crece en secuencias | 70 kB y una licencia que revisar por una sola animación de 0,55 s |
| **Sustituir por CSS o Web Animations API cuando siga habiendo una sola animación** (elegida como criterio) | Sin dependencia, sin paquete y sin revisión de licencia | Menos potencia si más adelante hace falta coordinar secuencias |

## Decisión

1. **Imágenes.** Las imágenes de los estudios viven en `src/assets` y se declaran en el frontmatter con el ayudante `image()` del esquema de la colección, que valida y procesa el archivo y entrega sus metadatos. Se muestran con `<Picture>` con `formats={['avif', 'webp']}`, `widths` y `sizes` según la caja que ocupan. El texto alternativo es obligatorio en el esquema, de modo que un estudio sin él no compila y el error señala el documento. La propuesta de esquema es:

   ```ts
   schema: ({ image }) => z.object({
     // ...campos actuales...
     images: z.array(z.object({
       file: image(),
       alt: z.string().min(1),
     })).length(2),
   }),
   ```

   La imagen principal de cada página (la candidata a LCP) no se carga en diferido y lleva dimensiones declaradas; las demás sí se difieren.
2. **Movimiento.** GSAP se conserva mientras no se evalúe. En la fase 2 se compara con una animación CSS o de la API Web Animations equivalente. Si sigue siendo la única animación, se sustituye y se elimina la dependencia junto con su revisión de licencia. Si el sitio gana secuencias o desplazamiento coordinado, se conserva y se justifica. Las condiciones de su licencia estándar sin cargo se consultaron el 26 de diciembre de 2026: es gratuita para uso comercial o no comercial siempre que no se cobre a las personas usuarias finales por usar el producto, y prohíbe usarla en herramientas que compitan con el constructor visual de animaciones de Webflow. Los términos se vuelven a revisar antes de publicar.
3. **Tipografías.** Las dos reglas `@font-face` no declaran `font-display` ni hay precarga, de modo que el navegador decide cómo mostrar el texto mientras la fuente carga. El titular de cada página usa Space Grotesk a tamaño grande y es un candidato probable a LCP. La propuesta es declarar `font-display: swap` o `optional` según una prueba de salto de maquetación, y precargar la fuente del titular con `<link rel="preload" as="font" type="font/woff2" crossorigin>`: el atributo `crossorigin` es obligatorio aunque el archivo sea del mismo origen.
4. **Escena 3D.** Se mantiene como está: un solo renderizador, resolución limitada a 1,5, `powerPreference: 'low-power'`, pausa fuera de pantalla y con la pestaña oculta, un único fotograma con movimiento reducido y liberación completa de recursos. Ninguna página la requiere para navegar.
5. **Presupuesto en CI (propuesta inicial, por calibrar).** Tras `npm run build`, un script mide cada archivo de `dist/_astro` y falla si supera su umbral. Los valores parten de la medición actual con un margen y se recalibran tras la primera medición con compresión:

   | Archivo | Umbral inicial (sin comprimir) |
   |---|---|
   | `scene-engine` | 560.000 B |
   | `client` (React) | 230.000 B |
   | `gsap` | 75.000 B, o ausente si se sustituye |
   | CSS total | 20.000 B |
   | Cada imagen servida | 200.000 B (AVIF o WebP) |

   Además se mide LCP, INP y CLS de laboratorio sobre la compilación servida en las páginas de referencia. Los umbrales de Core Web Vitals se definen sobre datos de campo en el percentil 75; en CI solo hay datos de laboratorio, que sirven para detectar regresiones y no para certificar el resultado. La medición de campo exigiría analítica, que está fuera de alcance.

## Consecuencias

- **La primera imagen real probará el flujo completo.** Hasta entonces el presupuesto de imágenes es hipotético.
- **Un cambio de esquema afecta a las doce páginas.** Añadir `images` obliga a actualizar los doce documentos y las pruebas de contenido ([ADR 0002](0002-contenido-en-markdown-con-esquema-y-edicion-por-git.md)).
- **El paquete 3D es el elemento más pesado y el más fácil de dejar crecer.** Al actualizar Three.js hay que volver a medirlo; un análisis del contenido del paquete con un visualizador puede revelar módulos evitables, y no se ha hecho.
- **Si se retira GSAP**, se cierra también el asunto de su licencia, pero se pierde la herramienta para secuencias complejas.
- **El presupuesto puede bloquear una mejora legítima.** Subir un umbral es una decisión explícita, con una línea en el registro de cambios.

## Verificación

- Hecha: las pruebas de ciclo de vida (`tests/lifecycle.mjs`) comprueban que la escena solo se carga al activarla, se libera al cerrar y vuelve al póster, y que un fallo de WebGL deja la vista estática.
- Prevista (fase 2): el script de presupuesto, la prueba de imágenes con dimensiones y texto alternativo, la medición de laboratorio y la decisión sobre GSAP.

## Referencias

- [Imágenes en Astro](https://docs.astro.build/en/guides/images/): el ayudante `image()` del esquema de colecciones
- [`<Picture />` en `astro:assets`](https://docs.astro.build/en/reference/modules/astro-assets/): propiedades `formats`, `widths` y `sizes`
- [Core Web Vitals](https://web.dev/articles/vitals)
- [`font-display`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@font-face/font-display) y [precarga de fuentes con `rel="preload"`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/preload)
- [Activos estáticos en Vite](https://vite.dev/guide/assets): los archivos de `public/` se copian sin transformar
- [Licencia estándar de GSAP](https://gsap.com/standard-license/)
