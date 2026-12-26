# QA — Frame Orchard / revisión local

> Registro histórico de la revisión del prototipo. Menciona maquetas estáticas, capturas y pruebas de revisión que pertenecen al repositorio de portafolio y no se incluyen aquí; las pruebas de este repositorio están en `tests/` y se describen en el README.

30 noviembre 2026. Chromium automatizado en 360/390/430/768/1440/1920: seis fichas presentes, seis enlaces HTTP 200, apertura de primer detalle y regreso, formulario válido muestra confirmación de simulación, sin desbordamiento horizontal ni excepciones JS. Con JavaScript desactivado se oculta el envío simulado. Capturas de inicio reales en `captures/`.

Chromium con WebGL por software: activación y cierre 3D con canvas eliminado. Con WebGL desactivado, la vista estática permaneció visible con mensaje de error. Firefox 390 px abrió el primer detalle sin desbordamiento. Axe-core en Chromium 390 en inicio y contacto no detectó incidencias en reglas WCAG 2/2.1/2.2 A/AA; no equivale a certificación. Pendientes: pruebas de todos los detalles con lector de pantalla, GPU/táctil físicos, WebKit por biblioteca ausente (`libmanette-0.2-0`) y medición de rendimiento en hardware real.

## Nueva revisión visual · 1 diciembre 2026

`CHROMIUM_PATH=/usr/bin/google-chrome node tests/ui.mjs`: seis anchuras, seis enlaces directos, formulario simulado, escena 3D activada y desmontada y fallback sin JS. Las pruebas automáticas no sustituyen revisión física, lector de pantalla, WebKit ni pruebas reales de GPU.

Se diferenciaron las seis narrativas y se añadieron variaciones gráficas etiquetadas como exploraciones. `tests/cases.mjs` visitó cada ficha directamente en Chromium a 390 y 1440 px, comprobó el enlace siguiente con teclado, ausencia de desbordamiento y axe sin infracciones detectadas; Firefox abrió las seis fichas a 390 px. Se inspeccionaron las seis fichas en capturas móviles y de escritorio; se corrigieron dos textos que podían sugerir una interacción no implementada. Faltan pruebas físicas, WebKit y lector de pantalla.

Still / moving incluye un control opcional para alternar dos composiciones. `tests/gesture.mjs` comprobó cambios visibles, teclado, estado accesible, axe y movimiento reducido, además de la imagen estática sin JavaScript. `tests/cases.mjs` volvió a pasar las seis rutas en Chromium y Firefox; se inspeccionó la composición activa renderizada en escritorio.

## WebKit automatizado · 1 diciembre 2026

`tests/webkit-front.mjs` comprobó apertura de una ficha y navegación por teclado a la siguiente en 390 y 1440 px, ausencia de desbordamiento y errores de página, y axe en 390 sin infracciones automáticas. `tests/webkit-depth.mjs` comprobó una alternativa visible sin JavaScript en 390. El navegador WebKit de Playwright se ejecutó con bibliotecas aisladas en `/tmp`; ver `09-qa/validacion-webkit.md`. Son pruebas puntuales en WebKit automatizado, no una prueba de Safari en dispositivo físico ni una certificación.

## Idiomas y escena · 1 diciembre 2026

Se añadieron diez páginas inglesas equivalentes, incluidos los seis estudios y sus estados conceptuales. `tests/frame-language.mjs` comprobó las páginas, enlaces por idioma, selector, adaptación a 360/390/1440, dos vistas a 320/1920 y axe en una selección móvil; probó el formulario y la composición simulados, la alternativa sin JS, los enlaces desde las fichas del portafolio y un recorrido en Firefox y WebKit automatizados. `tests/test_frame_translation.py` verificó regeneración idéntica y rechazo de una frase sin traducir. Se inspeccionaron capturas inglesas móviles y de escritorio en `captures/english-390.webp` y `captures/english-1440.webp`. La traducción requiere revisión editorial.

`tests/frame-motion.mjs` comprobó en Chromium con WebGL por software los cambios de preferencia de movimiento, la limpieza al regresar, la cancelación de una carga demorada y el póster cuando falla WebGL. Se repitieron `tests/ui.mjs`, `tests/cases.mjs` y `tests/gesture.mjs` sobre la versión española. Los ensayos automáticos no sustituyen lector de pantalla, GPU ni tacto en dispositivos físicos.

## Implementación Astro independiente · 1 diciembre 2026

`site/` genera 21 páginas, con seis estudios en cada idioma desde Markdown y esquema. `npm run lint`, `npm run check` y `npm run build` pasaron; la compilación advierte que el módulo de escena supera 500 kB sin comprimir (aprox. 130 kB gzip medidos localmente), y se descarga solo al activar 3D. `npm audit --audit-level=high` no reportó vulnerabilidades en la ejecución local. El workflow de CI está escrito pero no se ha ejecutado en un servicio remoto.

`site/tests/site.mjs` pasó en Chromium a 320/360/390/430/768/1440/1920 px: navegación, seis fichas, formulario simulado, enlaces bilingües, desbordamiento, galería y estado sin JS; axe no encontró infracciones automáticas en la galería y contacto a 390/1440. Comprobó carga opcional, destrucción y fallback WebGL en Chromium con render por software. Firefox y WebKit automatizados recorrieron menú móvil, galería, composición y cambio de idioma. `site/tests/lifecycle.mjs` verificó pérdida de contexto y cancelación de importación demorada con reintento. Ambas pruebas pasaron en desarrollo y sobre el preview compilado. `site/tests/collection-validation.mjs` rechazó en copias temporales un esquema inválido y rutas divergentes; `site/tests/sitemap.mjs` verificó el mapa con un dominio sintético. La versión sin dominio no produce sitemap. `tests/frame-language.mjs` confirmó también el enlace inglés desde la ficha Astro principal y mantuvo la revisión anterior.

Se inspeccionaron capturas locales en `site/evidence/`, incluida la escena renderizada. Las pruebas son automatizadas o por software; quedan lector de pantalla, GPU/tacto físicos y revisión editorial inglesa. No se publicó el sitio ni se conectó correo.
