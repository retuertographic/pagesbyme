# PagesByMe · pagesbyme.es

Estudio de diseño web en Madrid (webs para bares, restaurantes, peluquerías, centros de uñas y fisios).
Web original: HTML a mano + `estilos.css` + JS vanilla (`comun.js`, `app.js`, `diagnostico.js`), servida tras Cloudflare.
Sin tienda online: los planes se piden con el formulario de propuesta.

Medición de la web original: 2026-12-04 (`metricas/original.json`, `axe-original.json`, `movil-original.json`).

## Inventario de páginas

| Ruta original | Ruta en el clon | Plantilla |
|---|---|---|
| `/` | `/` | inicio |
| `/diagnostico` | `/diagnostico/` | pagina-sola (`[slug]`) |
| `/webs-para-bares` | `/webs-para-bares/` | pagina-sola |
| `/webs-para-restaurantes` | `/webs-para-restaurantes/` | pagina-sola |
| `/webs-para-peluquerias` | `/webs-para-peluquerias/` | pagina-sola |
| `/webs-para-centros-de-unas` | `/webs-para-centros-de-unas/` | pagina-sola |
| `/webs-para-fisioterapeutas` | `/webs-para-fisioterapeutas/` | pagina-sola |
| `/carta-qr` | `/carta-qr/` | pagina-legal |
| `/recursos` | `/recursos/` | pagina-legal |
| `/legal/aviso-legal` | `/legal/aviso-legal/` | pagina-legal (`legal/[doc]`) |
| `/legal/privacidad` | `/legal/privacidad/` | pagina-legal |
| `/legal/cookies` | `/legal/cookies/` | pagina-legal |
| `/legal/condiciones-carta-qr` | `/legal/condiciones-carta-qr/` | pagina-legal (no está en el sitemap original) |

Fuera del clon (siguen en pagesbyme.es, enlazadas en absoluto): las demos `/demos/*` (bloqueadas en robots.txt)
y la app de reservas `reservas.pagesbyme.es` (iframe de la demo en vivo).

## Cómo está hecho el clon

- `scripts/transform-original.mjs` lee el HTML original (`original/`) y genera `src/content/paginas.generated.ts`
  (cuerpo, clase del body, head y scripts por ruta). Enlaces internos con marcador de ruta base.
- Tres grupos de rutas con su propio `<html>`/`<body class>`: `(inicio)`, `(sola)`, `(legal)`.
- `scripts/strip-next-runtime.mjs` (tras `next build` en la exportación) quita el runtime de React/Next del HTML:
  la web no tiene componentes de cliente y así no se añaden ~600 KB de chunks que la original no tiene.
- Verificación 1:1 (1440 y 390, captura completa): 0,00 % de diferencia en 12 de 13 páginas. En la home solo cambia
  el pie del formulario (16 px del widget antispam de Cloudflare Turnstile, ligado al dominio original).

## Hallazgos (web original)

**SEO**
- `sitemap.xml` sin `/legal/condiciones-carta-qr` y sin fechas (`lastmod`).
- Sin datos estructurados (JSON-LD) en ninguna página.
- `og:image` con ruta relativa (`/img/og.jpg`): las redes sociales necesitan URL absoluta.
- Sin descripción ni Open Graph en las 4 páginas legales; `/carta-qr` y `/recursos` sin imagen para compartir.
- Sin `llms.txt` (404).

**Accesibilidad / móvil**
- Inicio: 6 textos con contraste insuficiente (fuente de las estadísticas, pie del widget de horario).
- Inicio: 5 textos de menos de 12 px en móvil (fuente de datos, etiqueta «Recomendado», textos legales del formulario).
- Casilla de consentimiento de 20×20 px y enlaces del pie de 32×21 px (objetivo mínimo 44 px).

**Peso**
- Fuente de iconos completa (Phosphor: 147 KB + 78 KB de CSS) para ~30 iconos.
- Capturas de trabajos en JPG 780×1688 (140–260 KB cada una); en la home suman ~0,7 MB en escritorio.
- Fuente principal variable de 131 KB.

**Contacto**
- No hay teléfono ni WhatsApp en toda la web: solo formulario y correo.

## Correcciones aplicadas en el clon
(se completa en las fases 2 y 3)
