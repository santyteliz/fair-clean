# FairClean, propuesta de rediseño (versión 3D)

HTML, CSS y JavaScript sin build. El 3D usa Three.js, incluido en `js/vendor/three.js` (solo las partes que se usan).

- Ver local: `python3 -m http.server 8000` y abrir http://localhost:8000 (no funciona con doble clic en el archivo).
- Vercel: importar el repo con Framework Preset "Other", sin comando de build.
- `vercel.json` y el meta robots evitan que Google indexe la demo. Sacarlos si se publica de verdad.

## Dónde se toca cada cosa

- `js/datos.js`: productos, precios, stock, combos y colores de cada escena.
- `js/intro.js`: animación de entrada con el logo.
- `js/envases.js`: modelos 3D y etiquetas. No hay archivos .glb, todo se genera por código.
- `js/escena.js`: movimiento del 3D según el scroll.
- `js/app.js`: textos animados, ficha, tienda y carrito.
- `css/estilos.css`: diseño.

## Qué es demo

El carrito funciona, pero no cobra. Precios y stock son una copia del 29/12/2026.

## Pasarlo a WooCommerce

La portada va como `front-page.php` del tema, con estos mismos JS y CSS. `PRODUCTOS` se completa desde la Store API (`/wp-json/wc/store/v1/products`) y los botones de agregar usan `/wp-json/wc/store/v1/cart/add-item`. El pago y el envío siguen en el checkout de WooCommerce con los plugins actuales. Probar primero en una copia de la tienda.
