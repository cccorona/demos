# Demos conceptuales

Cinco páginas de una sola vista para negocios locales. No son sitios oficiales. GitHub Pages, rama `main`, carpeta raíz:

- https://cccorona.github.io/demos/
- https://cccorona.github.io/demos/salon-brindis/
- https://cccorona.github.io/demos/hacienda-la-purisima/
- https://cccorona.github.io/demos/la-loma/
- https://cccorona.github.io/demos/angel-fit/
- https://cccorona.github.io/demos/avilas-studio/

El índice y las demos llevan `noindex, nofollow`. `.nojekyll` hace que Pages sirva los archivos tal cual.

Cada página tiene su propio HTML, CSS y JavaScript. No comparten plantilla. Salón Brindis, Hacienda La Purísima y La Loma comparten la regla de cotización por WhatsApp. Angel Fit y Avilas Studio traen sus enlaces de WhatsApp ya escritos en el HTML.

## WhatsApp de cotización

En Salón Brindis, Hacienda La Purísima y La Loma, al inicio de `js/main.js`:

```js
const CONFIG = {
  whatsappNumber: "",
  demo: true,
};
```

- Déjalo en `""` para la propuesta. El botón arma el mensaje y abre la hoja «Tu mensaje está listo», con «Copiar mensaje» y el teléfono de Google Maps como enlace `tel:`. No abre un chat y no genera un enlace `wa.me`.
- Cuando el negocio confirme el WhatsApp que atiende, escribe el número en formato `52XXXXXXXXXX` (12 dígitos, sin `+`) y pasa `demo` a `false`.
- Con un número válido y `demo: false`, el botón abre `https://wa.me/<número>?text=<mensaje>`.
- El mensaje no lleva prefijo. Si `whatsappNumber` está vacío o `demo` es `true`, no se construye ninguna URL.
- El teléfono de la hoja es el de Maps, solo para llamar. No es el WhatsApp de cotización.

Ejemplo de formato, no es un número real: `525512345678`.

## Fotos

En Salón Brindis, Hacienda La Purísima y La Loma, WebP en `img/`, con una variante de 800 px para `srcset`. Son fotos públicas que el propio negocio subió a directorios. El pie dice «Fotos: publicadas por el negocio».

Angel Fit usa JPG en `angel-fit/assets/`: fotos del estudio, íconos y `og-image.jpg`.

Avilas Studio usa WebP en `avilas-studio/assets/img/`, más íconos, `favicon.svg` y `og-image.jpg` en la raíz de la carpeta.

## Fuentes

Google Fonts: Anton y Manrope (Brindis), DM Serif Display y Libre Franklin (La Purísima), Cormorant Garamond y Figtree (La Loma), Barlow Condensed y Plus Jakarta Sans (Angel Fit). Avilas Studio sirve Cormorant Garamond, Plus Jakarta Sans y Parisienne desde `avilas-studio/fonts/` (woff2).
