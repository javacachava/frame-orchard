# Hoja de ruta hacia producción

La [especificación](SPEC.md) define el producto; esta hoja de ruta ordena el trabajo restante para llevar el prototipo a un sitio publicable. Cada fase termina con criterios de salida comprobables. No hay fechas: el orden y los criterios importan más que el calendario.

Frame Orchard sigue siendo un sitio estático. La única pieza con lógica de servidor es el formulario real, que se resuelve con una función en el borde y sin base de datos. El resto del trabajo cierra brechas de calidad: metadatos, imágenes, rendimiento medido, cabeceras y revisión humana.

## Situación actual

| Fase | Contenido | Estado |
|---|---|---|
| 0 | Prototipo con seis estudios por idioma, galería, escena 3D opcional, formulario simulado y pruebas | Hecha (v0.1.0) |
| 1 | Metadatos y enrutamiento de idiomas, con aviso de proyecto conceptual | Pendiente |
| 2 | Imágenes optimizadas y presupuesto de rendimiento en CI | Pendiente |
| 3 | Formulario real con Turnstile y envío por correo | Pendiente |
| 4 | Cabeceras de seguridad y caché del alojamiento | Pendiente |
| 5 | Edición de contenido por parte de personas ajenas al código (opcional) | Pendiente |
| 6 | Revisión humana: lector de pantalla, táctil, GPU física y redacción en inglés | Pendiente |

## Fase 1: metadatos, idiomas y aviso conceptual

- Sustituir la barra «Revisión local» del layout, que hoy se muestra en todas las compilaciones, por un aviso de proyecto conceptual que no mencione una revisión interna.
- Migrar las rutas de `/en` escritas a mano al enrutamiento de internacionalización de Astro y generar el sitemap con las relaciones hreflang, según el [ADR 0004](adr/0004-internacionalizacion-seo-e-indexacion.md).
- Añadir a cada página su canonical, las alternativas hreflang, los metadatos de Open Graph y una imagen de vista previa.
- Añadir una prueba que verifique que la carpeta de cada documento coincide con su campo `locale` y que cada campo obligatorio falla la compilación si falta.
- Mantener `noindex,nofollow` hasta que la persona responsable apruebe la redacción y decida publicar. Retirarlo es una decisión editorial, no técnica.
- **Salida:** una prueba lee los metadatos de todas las páginas en ambos idiomas y comprueba canonical, hreflang recíproco, Open Graph y `robots`; el sitemap lista cada página con sus alternativas; la compilación falla si un documento está en la carpeta equivocada.

## Fase 2: imágenes y presupuesto de rendimiento

- Ampliar el esquema del contenido con imágenes que declaren ancho, alto, texto alternativo y punto focal, según el [ADR 0003](adr/0003-imagenes-movimiento-y-presupuesto-de-rendimiento.md).
- Servir las imágenes con el componente `<Picture>` de Astro (AVIF y WebP, con `widths` y `sizes`), de modo que ninguna imagen pese más de lo que su caja necesita.
- Evaluar sustituir GSAP por CSS o Web Animations API: hoy mueve una sola animación de 0,55 s.
- Medir Core Web Vitals sobre la compilación servida y fijar el presupuesto: LCP de 2,5 s o menos, INP de 200 ms o menos y CLS de 0,1 o menos en el percentil 75, además de un tamaño máximo para cada paquete de JavaScript.
- **Salida:** CI falla si un paquete supera su presupuesto o si una métrica de laboratorio lo incumple en las páginas de referencia; no hay imágenes sin dimensiones ni texto alternativo; la decisión sobre GSAP queda registrada.

## Fase 3: formulario real

- Implementar la función de envío (`POST /api/contact`) que valida el cuerpo con el mismo esquema que el cliente, verifica el token de Turnstile en el servidor y envía el mensaje por la API de correo elegida, según el [ADR 0005](adr/0005-formulario-real-en-sitio-estatico.md).
- Elegir el proveedor de correo y decidir quién recibe los mensajes.
- Añadir al cliente los estados de envío, éxito y error recuperable (apartado 6.6 de la [arquitectura](ARCHITECTURE.md)), con mensajes accesibles y el foco en el primer campo con error.
- Probar con las claves de prueba de Turnstile (siempre pasa, siempre falla y token duplicado) y con un proveedor de correo simulado en las pruebas automáticas.
- Añadir una declaración de privacidad breve, que hoy no existe: qué datos se envían (nombre, correo y mensaje), a quién y durante cuánto tiempo. No es una política legal formal y debe revisarse antes de publicar.
- **Salida:** las pruebas cubren el camino feliz, el token inválido, el token repetido, los campos inválidos y el fallo del proveedor; ningún secreto aparece en el repositorio ni en el paquete del navegador; el mensaje no se registra en ningún almacenamiento.

## Fase 4: cabeceras de seguridad y caché

- Añadir un archivo `_headers` con caché larga e inmutable para `/_astro/*`, revalidación para las páginas HTML y las cabeceras de seguridad del apartado 7 de la arquitectura.
- Aplicar una política de contenido en modo de solo informe, validarla y pasarla a modo de aplicación. Permitir Turnstile únicamente en la página de contacto.
- **Salida:** un script comprueba contra el despliegue de pruebas que las cabeceras esperadas están presentes y que ninguna ruta rompe por la política.

## Fase 5: edición de contenido (opcional)

Solo si alguien que no trabaja con Git debe editar los estudios. Hasta entonces, Markdown con *pull request* y revisión es suficiente.

- Evaluar un editor basado en Git frente a mantener el flujo actual, con los criterios del [ADR 0002](adr/0002-contenido-en-markdown-con-esquema-y-edicion-por-git.md): que el esquema siga siendo la fuente única, que la salida siga siendo estática y que cada edición pase por revisión.
- Comprobar la compatibilidad de su modo de producción con la salida estática antes de adoptarlo.
- **Salida:** una persona sin Git edita un estudio, abre una propuesta de cambio y CI valida el contenido.

## Fase 6: revisión humana

- Revisión con lector de pantalla (al menos uno de escritorio y uno móvil), con teclado y con pantalla táctil real.
- Prueba de la escena 3D en una GPU física de gama baja y en una de gama alta, con el resultado anotado en [QA.md](QA.md).
- Revisión de la redacción en inglés por una persona nativa, que unifique la variante (hoy hay formas británicas como «colour» y «recognisable»).
- **Salida:** los hallazgos están corregidos o registrados como deuda con responsable; el inglés tiene una revisión firmada en QA.

## Preguntas abiertas

| Pregunta | Quién decide | Cuándo |
|---|---|---|
| Si el sitio se publica como proyecto conceptual indexable o permanece en `noindex` | Autoría | Fase 1 |
| Dominio y alojamiento definitivos | Autoría | Fase 1 |
| Proveedor de correo y buzón que recibe los mensajes | Autoría | Fase 3 |
| Si se mantiene GSAP o se sustituye por CSS | Medición y licencia | Fase 2 |
| Variante del inglés (americana o británica) | Autoría | Antes de retirar `noindex` |
| Si hace falta que alguien edite sin Git | Autoría | Fase 5 |
| Licencia de reutilización del código | Autoría | Resuelto el 27 de diciembre de 2026: licencia MIT (archivo `LICENSE`) |

## Definición de terminado (todas las fases)

- Lint, comprobación de tipos de Astro, compilación y pruebas pasan en CI; sin vulnerabilidades altas en `npm audit`.
- Documentación y ADR al día; registro de cambios actualizado.
- Sin credenciales, datos personales ni clientes inventados en el repositorio.
- Los `overrides` de `package.json` se revisan en cada actualización de Astro y se retiran cuando `svgo` ya dependa de versiones corregidas.
