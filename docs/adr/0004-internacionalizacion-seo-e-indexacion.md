# ADR 0004: Internacionalización, SEO e indexación

- **Estado:** parcialmente implementada. Existen las rutas en dos idiomas, `<html lang>` y el sitemap condicional; el enrutamiento de idiomas de Astro, los metadatos por página (canonical, hreflang y Open Graph) y la política de indexación son diseño y se ejecutan en la fase 1 de la [hoja de ruta](../ROADMAP.md).
- **Fecha:** 2026-12-26

## Contexto

El sitio publica los mismos seis estudios y las mismas cuatro páginas generales en español, sin prefijo, y en inglés bajo `/en/`: veinte páginas en total. Hoy:

- Las rutas de `/en` son directorios escritos a mano en `src/pages/en/`. Una página nueva puede olvidar su espejo.
- Cada página tiene `<html lang>` correcto y un título con la forma «título — Frame Orchard», pero **no** lleva canonical, alternativas de idioma ni metadatos de Open Graph.
- Todas las páginas llevan `<meta name="robots" content="noindex,nofollow">`: es un proyecto conceptual y no se debe indexar sin una decisión explícita.
- La integración de sitemap solo se activa si se define `FRAME_ORCHARD_SITE`; una prueba la verifica con un dominio sintético y comprueba que salen veinte direcciones y ninguna 404.

Los textos en inglés son un borrador editorial y hoy mezclan formas británicas («colour», «recognisable») sin una variante decidida.

## Opciones consideradas

| Opción | A favor | En contra |
|---|---|---|
| Mantener los directorios `/en` manuales y escribir a mano las etiquetas en el layout | Sin cambios de estructura | Las alternativas de idioma se mantienen a mano y se desincronizan; cada página nueva repite el riesgo |
| **Enrutamiento de internacionalización de Astro, con las alternativas generadas por la integración de sitemap** (elegida) | La configuración declara los idiomas una vez; los ayudantes construyen los enlaces entre versiones; el sitemap emite las relaciones hreflang | Una configuración más que mantener; hay que validarla contra la versión instalada de Astro |
| Un dominio o subdominio por idioma | Separación total | Más alojamiento, certificados y configuración para un sitio de veinte páginas |
| Redirección automática según el idioma del navegador | Cómoda para quien llega | Oculta una de las versiones a quien comparte el enlace y exige una lógica que el sitio no necesita: ya hay un selector de idioma explícito |

## Decisión

1. **Mantener las URL actuales.** Español sin prefijo y `/en/` para inglés, de modo que ninguna dirección cambia. Según la guía de Astro, la estructura de carpetas actual (idioma por defecto en la raíz y el otro bajo `en/`) es la que espera el enrutamiento de internacionalización, por lo que la migración añade configuración y ayudantes en lugar de mover páginas. La forma propuesta de la configuración es la siguiente y se valida contra la versión instalada al implementarla:

   ```js
   i18n: {
     defaultLocale: 'es',
     locales: ['es', 'en'],
     routing: { prefixDefaultLocale: false },
   },
   ```

2. **Enlaces entre idiomas con el ayudante de Astro** (`getRelativeLocaleUrl()`), y el selector de idioma apunta siempre a la página equivalente del mismo estudio.
3. **Metadatos por página, solo con un origen conocido.** Si `FRAME_ORCHARD_SITE` está definido, cada página emite una canonical que apunta a sí misma, las alternativas `es`, `en` y `x-default` (que apunta al español), y los metadatos de Open Graph (`og:title`, `og:description`, `og:type`, `og:url`, `og:locale` y `og:image`) con la tarjeta de Twitter correspondiente. Sin origen no se emite ninguna de ellas, para no publicar direcciones absolutas falsas. Todas las URL de alternativas son absolutas, incluido el protocolo.
4. **Títulos y descripciones propios en cada página e idioma**, sin repetir entre páginas. Como pauta editorial, un nombre descriptivo corto en el título (el layout añade el nombre del estudio) y una descripción de unos 155 caracteres o menos que afirme solo lo que dice la página.
5. **Sitemap con alternativas de idioma.** `@astrojs/sitemap` con su opción `i18n` (`defaultLocale` y un mapa de idiomas), de modo que cada dirección lleve sus alternativas. Los códigos de idioma son `es` y `en` sin región, porque el contenido no se dirige a un país.
6. **Política de indexación.** Todas las páginas conservan `noindex,nofollow` mientras no exista una decisión editorial. Los metadatos se implementan y se prueban con `noindex` activo; retirarlo es una decisión separada que requiere la aprobación de la autoría y la revisión del inglés. Si se añade un `robots.txt`, no puede bloquear las páginas que llevan `noindex`: para que la regla se aplique, el rastreador debe poder leer la página.
7. **Variante del inglés.** La autoría decide si el inglés usa la ortografía americana o la británica, y se unifica en todos los documentos antes de retirar `noindex`.

## Consecuencias

- **Las alternativas de idioma deben ser recíprocas.** Cada versión tiene que listarse a sí misma y a todas las demás. La invariante del [ADR 0002](0002-contenido-en-markdown-con-esquema-y-edicion-por-git.md) (mismos slugs en los dos idiomas) la hace posible, y una prueba la comprobará.
- **El marcado no corrige el idioma real.** Google no usa hreflang ni el atributo `lang` para detectar el idioma de una página, sino sus propios algoritmos: declarar `en` sobre un texto en español no sirve. Por eso la revisión editorial del inglés forma parte de la decisión.
- **La imagen de vista previa es un activo más.** Para `og:image` hace falta una imagen original (la proporción habitual es de 1200 por 630 píxeles). Entra en el presupuesto del [ADR 0003](0003-imagenes-movimiento-y-presupuesto-de-rendimiento.md) y no puede proceder de un sitio de referencia.
- **La compilación sin origen produce un sitio sin canonical ni sitemap.** Es deliberado y la prueba lo cubre en los dos sentidos.
- **Mientras haya `noindex`, el sitemap es solo una comodidad de prueba.** Publicarlo con las páginas en `noindex` no sirve para posicionarlas.

## Verificación

- Hecha: `tests/sitemap.mjs` compila una copia con un dominio sintético y comprueba que el índice y el sitemap existen, que incluyen páginas de ambos idiomas y los estudios, que son veinte direcciones y que no aparece la página 404.
- Prevista (fase 1): una prueba que lea los metadatos de las veinte páginas y compruebe canonical propia, hreflang recíproco con `x-default`, Open Graph completo, `robots` y la ausencia de metadatos cuando no hay origen.

## Referencias

- [Internacionalización en Astro](https://docs.astro.build/en/guides/internationalization/)
- [Integración de sitemap de Astro](https://docs.astro.build/en/guides/integrations-guide/sitemap/): opción `i18n`
- [Versiones localizadas de una página (Google Search Central)](https://developers.google.com/search/docs/specialty/international/localized-versions): cada versión se lista a sí misma y a las demás, URL absolutas y `x-default`
- [Bloquear la indexación con `noindex` (Google Search Central)](https://developers.google.com/search/docs/crawling-indexing/block-indexing): la regla solo funciona si el rastreador puede leer la página
- [Protocolo Open Graph](https://ogp.me/)
