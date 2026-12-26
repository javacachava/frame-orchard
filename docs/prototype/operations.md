# Operación y reversión

`npm ci`, `npm run lint`, `npm run check`, `npm run build` y `npm run preview` reproducen la revisión local. Para pruebas instala los navegadores Playwright y ejecuta el comando del README. El resultado estático queda en `dist/`; no necesita base de datos ni servidor de API.

Un hosting futuro debe servir `index.html` de directorios y `404.html`, siempre con HTTPS y cabeceras apropiadas. No hay proveedor ni dominio aprobado. Tras aprobación y revisión editorial, definir el origen confirmado, comprobar sitemap, enlaces y cabeceras, y decidir explícitamente si retirar `noindex`. El rollback consiste en restaurar el artefacto estático anterior verificado; no hay migraciones ni datos de servidor que revertir. No se ha desplegado nada.
