# María Deluxe

Frontend de demostración para la tienda María Deluxe, construido con React, TypeScript, Vite, Tailwind CSS y Three.js.

## Desarrollo

```bash
npm install
npm run dev
```

## Compilación

```bash
npm run build
npm run preview
```

## Datos y limitaciones

- El catálogo inicial vive en `src/data/seed.ts`.
- Los productos, precios, existencias, reseñas e ingredientes son datos de demostración y deben verificarse antes de publicar una tienda real.
- Las fotos de `public/images/products/`, salvo `nail-polish-bottle.jpg`, son imágenes de stock ilustrativas bajo la licencia de Unsplash; no representan necesariamente el envase de la marca mostrada. La licencia permite uso comercial: https://unsplash.com/license.
- `nail-polish-bottle.jpg` se atribuye a Köttbulleledaren, “Crème nail polish in pink”, bajo CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:Creme_nail_polish_in_pink.jpg.
- Carrito, favoritos, cuentas de demostración, pedidos y cambios del panel se guardan en `localStorage` del navegador.
- No hay servidor, base de datos ni autenticación segura. La pasarela de pago (tarjeta, PSE y Nequi) es una simulación local del frontend: valida los formularios, genera transacciones y guarda los pedidos en `localStorage`. La cuenta y el panel administrativo son solo demostraciones locales; no deben usarse para información sensible ni producción.
- Los datos locales no se comparten entre dispositivos y se borran al limpiar el almacenamiento del navegador.
