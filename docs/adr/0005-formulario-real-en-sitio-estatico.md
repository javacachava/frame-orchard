# ADR 0005: Formulario real en un sitio estático

- **Estado:** diseñada, sin implementar. Hoy el formulario es una simulación sin red. La implementación es la fase 3 de la [hoja de ruta](../ROADMAP.md), y la política de cabeceras que la acompaña, la fase 4.
- **Fecha:** 2026-12-26

## Contexto

La [especificación](../SPEC.md) excluye los formularios reales del prototipo y exige una confirmación etiquetada como demostración. Un sitio de estudio creativo, sin embargo, existe para recibir encargos, de modo que la versión de producción necesita un formulario que entregue el mensaje. El sitio es estático: no tiene servidor propio, base de datos ni sesiones, y se quiere conservar así.

Hoy el formulario tiene tres campos (`name`, de hasta 100 caracteres; `email`, de tipo correo y hasta 150; `idea`, hasta 2.000), con validación nativa. Su botón nace desactivado y un script lo activa. Al enviar, comprueba la validez y escribe una confirmación de demostración. No hay petición de red, almacenamiento ni cookies, y el código fuente no contiene ninguna llamada de red.

Un formulario público que envía correo atrae abuso: bots que lo llenan de basura, intentos de usarlo para enviar correo a terceros, y datos personales que circulan por servicios que la persona visitante no eligió. El diseño tiene que resolver la entrega y limitar ese abuso sin añadir una base de datos.

## Opciones consideradas

| Opción | A favor | En contra |
|---|---|---|
| Enlace `mailto:` | Sin infraestructura ni tratamiento de datos en el sitio | Depende del programa de correo de quien visita; no valida nada; publica la dirección para quien la rastree; mala experiencia en móviles sin cliente configurado |
| Servicio de formularios de terceros | Rápido de poner en marcha | Un tercero trata los datos personales y sus condiciones mandan; suele exigir su propio script y una política de contenido más laxa; coste y dependencia |
| **Función en el borde del alojamiento, verificación con Cloudflare Turnstile y envío por la API HTTP de un proveedor de correo transaccional** (elegida) | Sin base de datos ni servidor propio; los secretos viven cifrados en el proyecto; el código está en el repositorio y se prueba; el formulario sigue siendo una petición `POST` normal | Atada al proveedor de alojamiento (el contrato permite portarla); exige una cuenta con un proveedor de correo, que puede pedir verificar el dominio emisor; la cuota diaria de la función es limitada |
| Servicio propio (por ejemplo, un servidor Node con cola y base de datos) | Control total, reintentos y archivo de mensajes | Es una aplicación que mantener, parchear y vigilar; desproporcionado para un formulario de contacto |
| Función equivalente en otro proveedor serverless | Mismo patrón | Cambia de plataforma sin necesidad si el alojamiento ya es Cloudflare Pages |

## Decisión

1. **Una función `POST /api/contact`.** En Cloudflare Pages se define como un archivo bajo `functions/` que exporta `onRequestPost(context)`; las variables y los secretos llegan por `context.env`. El cliente envía los campos del formulario (`name`, `email`, `idea`) más `cf-turnstile-response`, el campo que añade el widget, mediante `fetch`, y recibe un JSON con un resultado y, si falla, un código de error (`validacion`, `verificacion` o `entrega`). Sin JavaScript no hay widget y el botón sigue desactivado, igual que hoy.
2. **Validación con un esquema compartido.** Un único módulo con el esquema Zod (los mismos límites del formulario actual) lo usan el cliente y la función. El servidor no confía en el navegador: valida de nuevo y rechaza cuerpos de más de unos pocos kilobytes antes de procesarlos.
3. **Verificación del token en el servidor.** El widget por sí solo no protege nada. La función hace una petición `POST` a `https://challenges.cloudflare.com/turnstile/v0/siteverify` con `secret` y `response` y rechaza el envío si el resultado no es satisfactorio. El token es de un solo uso: un token repetido o caducado falla con el código `timeout-or-duplicate`, de modo que tras cada error el cliente reinicia el widget y obtiene uno nuevo.
4. **Entrega por una API de correo transaccional con cabeceras fijas.** El remitente es una dirección verificada del sitio y el destinatario sale de una variable de entorno, nunca del cuerpo de la petición. El asunto es fijo por idioma. El correo del visitante solo se usa como `Reply-To`, y solo después de validarse con el esquema, que no admite saltos de línea; ningún otro campo del visitante entra en una cabecera. El cuerpo es texto plano. El proveedor se encapsula en una función `sendMail`, de modo que cambiarlo no toca el resto.
5. **Sin almacenamiento.** La función no escribe el mensaje en ninguna base de datos ni almacén, y su registro no incluye el nombre, el correo ni el texto, solo un código de resultado. Si la entrega falla, la persona ve un error y puede reintentar; no hay cola. Si algún día se necesita conservar mensajes, será una decisión nueva con su propio ADR.
6. **Secretos fuera del repositorio.** La clave del proveedor de correo y el secreto de Turnstile se guardan como secretos cifrados del proyecto (en el panel: Settings, Variables and Secrets, con la opción *Encrypt*). La clave pública del widget no es secreta. En desarrollo se usan archivos locales ignorados por Git.
7. **Política de contenido para el formulario.** Turnstile exige permitir `https://challenges.cloudflare.com` en `script-src` y en `frame-src`; Cloudflare recomienda el enfoque con *nonce* y, como alternativa, añadir esas dos fuentes. Se aplica solo a la página de contacto. La página de inicio compilada contiene dos scripts en línea (la hidratación de las islas de Astro), por lo que una política estricta sin `'unsafe-inline'` necesita *hashes* o *nonces*; cómo generarlos con Astro no se ha verificado y se resuelve en la fase 4. `frame-ancestors` no funciona en una etiqueta `<meta>`: se envía como cabecera HTTP desde `_headers`. Se prueba primero en modo de solo informe.
8. **Abuso y cuota.** Las capas son Turnstile, la validación del esquema, un límite de tamaño del cuerpo y, en el borde, limitación de tasa. Las peticiones a la función cuentan para el límite diario del plan gratuito de Workers (100.000 peticiones); un ataque dirigido a esa ruta podría agotarlo. No se verificó qué reglas de limitación ofrece cada plan: se confirma al implementarlo.
9. **Privacidad.** Antes de activarlo, el sitio necesita una declaración breve de lo que se envía (nombre, correo y mensaje), a quién (el proveedor de correo como encargado del envío y el buzón destinatario) y durante cuánto tiempo (el sitio no lo conserva; el proveedor y el buzón sí). No es una política legal formal y debe revisarse.

## Consecuencias

- **El sitio deja de ser puramente estático** en una ruta: `/api/contact`. El resto sigue sirviéndose como archivos. Si el alojamiento cambia, el contrato de la petición (campos, respuesta y códigos) no cambia y solo se reescribe la función.
- **Aparecen secretos y una cuenta con un proveedor.** Hay que decidir el proveedor, el buzón que recibe los mensajes y quién rota las claves.
- **Un mensaje puede perderse si la entrega falla.** Es un compromiso aceptado a cambio de no guardar datos personales; el mensaje de error invita a reintentar.
- **La política de contenido se complica** en la página de contacto, y hay que mantener la lista de fuentes de Turnstile al día.
- **La prueba end-to-end con el servicio real no es determinista.** Para eso existen las claves de prueba de Turnstile y un doble del proveedor de correo.

## Verificación

- Hecha: el formulario simulado está cubierto por la prueba de interfaz (`tests/site.mjs`), que comprueba el contacto de demostración.
- Prevista (fase 3), con las claves de prueba de Turnstile: la clave pública `1x00000000000000000000AA` con el secreto `1x0000000000000000000000000000000AA` siempre pasa; las claves que empiezan por `2x` siempre fallan; y el secreto `3x0000000000000000000000000000000AA` devuelve `timeout-or-duplicate`. Con un doble de `fetch` para `siteverify` y para el proveedor de correo se cubren el camino feliz, el token inválido, el token repetido, los campos inválidos, el cuerpo demasiado grande y el fallo del proveedor. Una última prueba comprueba que ningún secreto aparece en el repositorio ni en el paquete del navegador.

## Referencias

- [Formularios con Cloudflare Pages Functions](https://developers.cloudflare.com/pages/tutorials/forms/)
- [Variables de entorno y secretos de Pages Functions](https://developers.cloudflare.com/pages/functions/bindings/)
- [Validación de Turnstile en el servidor](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
- [Claves de prueba de Turnstile](https://developers.cloudflare.com/turnstile/troubleshooting/testing/)
- [Política de contenido para Turnstile](https://developers.cloudflare.com/turnstile/reference/content-security-policy/)
- [Precios y límites de Pages Functions](https://developers.cloudflare.com/pages/functions/pricing/)
- [Archivo `_headers` de Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/headers/)
- [`frame-ancestors` (MDN)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors): no se admite en una etiqueta `<meta>`
