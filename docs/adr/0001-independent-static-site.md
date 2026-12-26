# ADR 0001 — Sitio independiente con contenido validado

**Estado:** aceptada para revisión local.

Frame Orchard es un producto conceptual distinto del portafolio Kinetic. Se mantiene como aplicación Astro separada, con sus propias dependencias y lockfile, para respetar el modelo de repositorios del plan maestro y evitar mezclar identidades o bases de datos. Las seis historias y sus traducciones viven en Markdown con esquema; páginas y enlaces se generan a partir de esos datos. React se reserva para la galería y la escena. La animación no condiciona la navegación y no se solicita Three.js antes de la acción del usuario.

El portafolio enlaza a la aplicación en localhost durante desarrollo. La publicación, un dominio real y la retirada de `noindex` requieren una fase posterior autorizada y revisión editorial.
