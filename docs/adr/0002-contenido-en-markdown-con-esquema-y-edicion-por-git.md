# ADR 0002: Contenido en Markdown con esquema validado y edición por Git

- **Estado:** aceptada e implementada en el prototipo. La edición por personas que no usan Git queda como concepto y se decide en la fase 5 de la [hoja de ruta](../ROADMAP.md).
- **Fecha:** 2026-12-26 (formaliza decisiones aplicadas en el código desde el 1 de diciembre de 2026)

## Contexto

El [ADR 0001](0001-independent-static-site.md) fijó un sitio estático e independiente. La [especificación](../SPEC.md) pide seis trabajos conceptuales en dos idiomas, contenido en Markdown y ningún CMS remoto en el prototipo. El riesgo principal de un sitio bilingüe con pocas páginas es que una de ellas salga incompleta: un campo vacío, un trabajo que existe en un idioma y no en el otro o un orden repetido. En un sitio estático esos errores no fallan en el servidor sino en el navegador de quien visita, así que deben fallar antes, en la compilación.

Este ADR deja por escrito cómo se modela el contenido, qué alternativas se descartaron y qué reglas gobiernan la edición.

## Opciones consideradas

| Opción | A favor | En contra |
|---|---|---|
| **Markdown en el repositorio con Content Collections de Astro y esquema Zod** (elegida) | El contenido se versiona y se revisa como el código; el esquema rompe la compilación ante un campo inválido; no hay servicio externo ni cuenta que mantener | Editar exige Git y un editor de texto; quien escribe no ve el resultado sin ejecutar el sitio |
| Markdown más un editor basado en Git (Keystatic o Decap CMS) | La persona editora usa un formulario y no Git; el contenido sigue en el repositorio | Añade una dependencia, una interfaz de edición y autenticación. No se verificó aquí si el modo de producción de Keystatic es compatible con la salida estática; se comprobaría al evaluarlo |
| CMS *headless* remoto (SaaS) | Roles, vista previa y flujos editoriales ya resueltos | El contenido sale del repositorio; la compilación depende de la red y de un token; coste y disponibilidad ajenos; contradice la [especificación](../SPEC.md) del prototipo |
| MDX | Permite componentes dentro del texto | El contenido es prosa editorial sin componentes; MDX introduciría ejecución dentro del contenido sin necesidad |
| Archivos JSON o YAML | Estructura estricta y fácil de validar | Pobres para texto largo; el cuerpo de cada estudio es prosa y se edita mejor en Markdown |

## Decisión

1. **Una colección `studies`** con el cargador `glob` sobre `./src/content/studies` (`**/*.md`). Cada documento declara en su frontmatter: `locale` (`es` o `en`), `projectSlug` (minúsculas separadas por guiones), `order` (entero de 1 a 6), `title`, `category`, `summary`, `focus`, `heading`, `galleryDescription` y `captions` (exactamente dos textos). Todos los textos son obligatorios y no pueden estar vacíos.
2. **Un documento por estudio e idioma**: doce en total. El `projectSlug` enlaza las dos versiones y es la ruta pública de ambos idiomas.
3. **Invariantes en la compilación.** `lib/studies.ts` lanza un error si un idioma no tiene exactamente seis estudios distintos con órdenes consecutivos del 1 al 6, o si los slugs no coinciden entre idiomas. Un contenido que no cumple no genera `dist/`.
4. **Los cambios llegan por *pull request*.** La revisión humana cubre lo que el esquema no puede: tono, veracidad y coherencia entre idiomas. Un archivo `CODEOWNERS` asigna la revisión.
5. **El contenido no inventa clientes.** Los trabajos se declaran ejercicios conceptuales en el propio cuerpo de cada documento y en el sitio; añadir un cliente real, un testimonio o una cifra exige una decisión explícita de la autoría y su respaldo documental.
6. **Criterios para introducir un editor basado en Git** (fase 5): que el esquema siga siendo la única fuente de verdad, que la salida siga siendo estática y que cada edición pase por revisión antes de llegar a la rama principal. Si alguna condición no se cumple, no se adopta.

## Consecuencias

- **Los errores de contenido se detectan antes de publicar.** Dos casos tienen prueba automática: un orden fuera de rango y rutas distintas entre idiomas.
- **Hay huecos conocidos.** Hoy no se comprueba que la carpeta de un documento (`es/` o `en/`) coincida con su campo `locale`: `lib/studies.ts` clasifica por el campo, no por la ruta, de modo que un archivo en la carpeta equivocada pasaría. Tampoco hay una prueba por cada campo obligatorio. Ambas pruebas están en la fase 1 de la hoja de ruta.
- **Editar exige Git.** Es un coste aceptado mientras el equipo que escribe sea quien mantiene el sitio. Si cambia, se aplican los criterios del punto 6.
- **El esquema es el contrato de las páginas.** Ampliar un estudio (por ejemplo, con imágenes, como propone el [ADR 0003](0003-imagenes-movimiento-y-presupuesto-de-rendimiento.md)) empieza por modificar el esquema y sus pruebas.
- **El HTML dentro del Markdown no se ha auditado.** Mientras todo el contenido pase por revisión en el repositorio el riesgo es bajo; si la edición se abriera a personas ajenas, habría que revisar antes cómo se trata el HTML en los documentos.

## Verificación

- Hecha: `tests/collection-validation.mjs` compila una copia temporal del sitio con un orden fuera de rango y con un slug distinto entre idiomas, y comprueba que ambas compilaciones fallan con el mensaje esperado.
- Prevista (fase 1): carpeta frente a `locale` y campos obligatorios ausentes.

## Referencias

- [Content Collections de Astro](https://docs.astro.build/en/guides/content-collections/)
- [Guías de CMS de Astro](https://docs.astro.build/en/guides/cms/), que describen los editores basados en Git como Keystatic y Decap CMS
- [Zod](https://zod.dev/)
