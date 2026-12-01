# Demos conceptuales

Tres propuestas de una sola página para negocios locales. No son sitios oficiales. Lo marcado como «por confirmar» no está validado por el negocio: no hay precios, teléfonos, testimonios ni fotos del lugar.

GitHub Pages, rama `main`, carpeta raíz:

- https://cccorona.github.io/demos/
- https://cccorona.github.io/demos/salon-brindis/
- https://cccorona.github.io/demos/hacienda-la-purisima/
- https://cccorona.github.io/demos/la-loma/

El índice y las tres demos llevan `noindex, nofollow`. El archivo `.nojekyll` hace que Pages sirva los archivos tal cual.

## WhatsApp de cotización

Cada demo tiene un solo objeto al inicio de `js/main.js`:

```js
const CONFIG = {
  whatsappNumber: "",
  businessName: "…",
  demo: true,
};
```

- Déjalo en `""` para la propuesta. El botón arma el mensaje y muestra una vista previa con «Copiar mensaje». No abre un chat y no genera un enlace `wa.me` ni `m.me`.
- Cuando el negocio confirme el WhatsApp que atiende, escribe el número en formato `52XXXXXXXXXX`: `52` y los 10 dígitos nacionales, 12 dígitos en total. Sin `+`. Se ignoran espacios o guiones si el resultado cumple ese formato.
- Con un número válido, el botón abre `https://wa.me/<número>?text=<mensaje>`.
- Mientras `demo` sea `true`, el mensaje lleva al inicio el prefijo `[Demo de CC Studio] `.
- No uses un teléfono de Maps, de Facebook o de un directorio si no está confirmado como el WhatsApp de cotización. La demo no muestra teléfonos.

Ejemplo de formato, no es un número real: `525512345678`.

Archivos:

- `salon-brindis/js/main.js`
- `hacienda-la-purisima/js/main.js`
- `la-loma/js/main.js`

## Fuentes

Bodoni Moda, DM Sans, Alegreya, Mulish, Bricolage Grotesque y Work Sans. SIL Open Font License 1.1, de Google Fonts, subconjunto latino autoalojado. La licencia de cada familia está en `assets/fonts/` de su demo y el navegador no la descarga con la página.
