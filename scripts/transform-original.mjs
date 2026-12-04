// Convierte el HTML original de pagesbyme.es (docs/research/pagesbyme/original) en contenido para Next.
// Genera src/content/paginas.generated.ts: por ruta, el cuerpo HTML, la clase del <body>, el <head> y los scripts.
// Enlaces y recursos internos llevan el marcador {{B}}, que la página sustituye por la ruta base.
// Uso: node scripts/transform-original.mjs
import fs from "node:fs";
import path from "node:path";

const ORIG = "docs/research/pagesbyme/original";
const ORIGEN = "https://pagesbyme.es";

// ruta pública → fichero original
const PAGINAS = {
  "/": "index.html",
  "/diagnostico": "diagnostico.html",
  "/carta-qr": "carta-qr.html",
  "/recursos": "recursos.html",
  "/webs-para-bares": "webs-para-bares.html",
  "/webs-para-restaurantes": "webs-para-restaurantes.html",
  "/webs-para-peluquerias": "webs-para-peluquerias.html",
  "/webs-para-centros-de-unas": "webs-para-centros-de-unas.html",
  "/webs-para-fisioterapeutas": "webs-para-fisioterapeutas.html",
  "/legal/aviso-legal": "legal_aviso-legal.html",
  "/legal/privacidad": "legal_privacidad.html",
  "/legal/cookies": "legal_cookies.html",
  "/legal/condiciones-carta-qr": "legal_condiciones-carta-qr.html",
};
const RUTAS = new Set(Object.keys(PAGINAS));

// Correcciones de la web original (se anotan en PAGE_BRIEF.md · Hallazgos)
const TEXT_FIXES = [];

// ---------- Novedades (fase 3) ----------
const WHATSAPP = "34922971723";
const TELEFONO_VISIBLE = "922 97 17 23";
const wa = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
const escAttr = (u) => u.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

function novedades(ruta, body, title) {
  // 1. Formulario de propuesta → WhatsApp con el mensaje redactado, y alternativa por email
  body = body.replace(
    /<button type="submit" class="boton boton-lima boton-grande boton-ancho" id="form-enviar"><span>Enviar y recibir mi propuesta<\/span><i class="ph ph-paper-plane-tilt"><\/i><\/button>/,
    `<button type="submit" class="boton boton-lima boton-grande boton-ancho" id="form-enviar"><i class="ph ph-whatsapp-logo"></i><span>Enviar por WhatsApp</span></button>` +
      `<button type="button" class="boton boton-fantasma boton-ancho" id="form-email"><i class="ph ph-envelope-simple"></i><span>Prefiero enviarlo por email</span></button>`,
  );
  body = body.replace(
    /(<ul class="contacto-directo mono">)/,
    `$1<li><i class="ph ph-whatsapp-logo"></i><a href="${escAttr(wa("Hola PagesByMe, me gustaría pedir una propuesta para mi negocio."))}" target="_blank" rel="noopener">WhatsApp · ${TELEFONO_VISIBLE}</a></li>`,
  );
  body = body.replace(
    "<p>Gracias. Revisamos tu negocio y te contactamos con tu propuesta.</p>",
    `<p id="enviado-texto">Gracias. Revisamos tu negocio y te contactamos con tu propuesta.</p><a class="boton boton-negro" id="enviado-reabrir" href="https://wa.me/${WHATSAPP}" target="_blank" rel="noopener" hidden><i class="ph ph-whatsapp-logo"></i> Abrir WhatsApp otra vez</a>`,
  );

  // 2. WhatsApp siempre a mano: en la barra móvil de la portada y botón flotante en el resto
  body = body.replace(
    /(<div class="barra-movil" id="barra-movil"[^>]*>)/,
    `$1<a href="${escAttr(wa("Hola PagesByMe, vengo de vuestra web y me gustaría una propuesta para mi negocio."))}" class="boton boton-fantasma boton-wa" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp"><i class="ph ph-whatsapp-logo"></i></a>`,
  );
  const sector = (body.match(/data-s="mensaje" data-mensaje="([^"]+)"/) || [])[1];
  const msgFlotante =
    ruta === "/" ? "Hola PagesByMe, vengo de vuestra web y me gustaría una propuesta para mi negocio." :
    sector ? `Hola PagesByMe. ${decode(sector)}` :
    ruta === "/diagnostico" ? "Hola PagesByMe, estoy haciendo el diagnóstico de mi negocio y tengo una pregunta." :
    ruta === "/carta-qr" ? "Hola PagesByMe, me interesa la Carta QR gratis para mi negocio." :
    `Hola PagesByMe, vengo de la página «${title.split(" · ")[0]}» y tengo una pregunta.`;
  body += `\n<aside aria-label="Contacto por WhatsApp"><a class="wa-flotante" href="${escAttr(wa(msgFlotante))}" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp"><i class="ph ph-whatsapp-logo" aria-hidden="true"></i><span>WhatsApp</span></a></aside>`;

  // 3. Diagnóstico → resultado directo por WhatsApp
  body = body.replace(
    /(<a href="\/#propuesta" class="boton boton-lima" id="diag-cta">[\s\S]*?<\/a>)/,
    `$1<a href="${escAttr(wa("Hola PagesByMe, he hecho el diagnóstico de mi negocio."))}" class="boton boton-fantasma" id="diag-wa" data-wa="${WHATSAPP}" target="_blank" rel="noopener"><i class="ph ph-whatsapp-logo"></i> Enviar resultado por WhatsApp</a>`,
  );
  return body;
}

const attr = (html, re) => (html.match(re) || [])[1] || "";
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

function enlace(url) {
  // Las demos y la app de reservas viven en pagesbyme.es: enlace absoluto al original.
  if (url.startsWith("/demos/") || url.startsWith("/propuestas/")) return ORIGEN + url;
  if (!url.startsWith("/") || url.startsWith("//")) return url;
  const [ruta, hash = ""] = url.split("#");
  const sinQuery = ruta.split("?")[0];
  if (RUTAS.has(sinQuery) && sinQuery !== "/") return `{{B}}${sinQuery}/${hash ? "#" + hash : ""}`;
  if (sinQuery === "/") return `{{B}}/${hash ? "#" + hash : ""}`;
  return `{{B}}${url}`;
}

// Capturas en AVIF/WebP a varios anchos (scripts/optimize-images.mjs). Se ven a 175–300 px CSS.
const VARIANTES = fs.readdirSync("public/img/opt");
function picture(imgTag) {
  const src = (imgTag.match(/src="\{\{B\}\}\/img\/(?:casos\/)?([a-z0-9-]+)\.jpg"/) || [])[1];
  if (!src) return imgTag;
  const anchos = VARIANTES.filter((f) => f.startsWith(src + "-") && f.endsWith(".webp"))
    .map((f) => Number(f.slice(src.length + 1, -5))).filter(Boolean).sort((a, b) => a - b);
  if (!anchos.length) return imgTag;
  const set = (ext) => anchos.map((w) => `{{B}}/img/opt/${src}-${w}.${ext} ${w}w`).join(", ");
  const sizes = src === "placa-nfc" ? "(max-width: 720px) 72vw, 330px" : "(max-width: 900px) 220px, 300px";
  const fallback = anchos.includes(640) ? 640 : anchos[anchos.length - 1];
  const img = imgTag
    .replace(/src="[^"]*"/, `src="{{B}}/img/opt/${src}-${fallback}.webp"`)
    .replace(/<img/, `<img decoding="async"`);
  return `<picture><source type="image/avif" srcset="${set("avif")}" sizes="${sizes}"><source type="image/webp" srcset="${set("webp")}" sizes="${sizes}">${img}</picture>`;
}

const salida = {};
for (const [ruta, fichero] of Object.entries(PAGINAS)) {
  const html = fs.readFileSync(path.join(ORIG, fichero), "utf8");
  const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
  const bodyTag = html.match(/<body([^>]*)>/)[1];
  let body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/)[1];

  const scripts = [...body.matchAll(/<script[^>]*src="([^"]+)"[^>]*><\/script>/g)]
    .map((m) => m[1])
    .filter((s) => s.startsWith("/"))
    .map((s) => s.split("?")[0].replace(/^\/([a-z]+)\.js$/, "/js/$1.min.js"));
  body = body.replace(/<script[\s\S]*?<\/script>/g, "");
  // Turnstile (antispam de Cloudflare ligado al dominio original): fuera en el clon estático
  body = body.replace(/<div class="cf-turnstile"[^>]*><\/div>/g, "");
  body = novedades(ruta, body, decode(attr(head, /<title>([^<]*)<\/title>/)));
  body = body.replace(/\s(href|src|action)="([^"]*)"/g, (_, a, u) => ` ${a}="${enlace(u)}"`);
  for (const [de, a] of TEXT_FIXES) body = body.split(de).join(a);
  body = body.replace(/<img [^>]*>/g, picture);

  salida[ruta] = {
    bodyClass: attr(bodyTag, /class="([^"]*)"/),
    title: decode(attr(head, /<title>([^<]*)<\/title>/)),
    description: decode(attr(head, /<meta name="description" content="([^"]*)"/)),
    ogTitle: decode(attr(head, /<meta property="og:title" content="([^"]*)"/)),
    ogDescription: decode(attr(head, /<meta property="og:description" content="([^"]*)"/)),
    ogImage: attr(head, /<meta property="og:image" content="([^"]*)"/),
    robots: attr(head, /<meta name="robots" content="([^"]*)"/),
    scripts,
    h1: decode(attr(body, /<h1[^>]*>([\s\S]*?)<\/h1>/).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()),
    faq: [...body.matchAll(/<details class="pregunta"><summary>([\s\S]*?)<i[^>]*><\/i><\/summary>([\s\S]*?)<\/details>/g)].map((m) => ({
      q: decode(m[1].replace(/<[^>]+>/g, "").trim()),
      a: decode(m[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()),
    })),
    html: body.trim(),
  };
}

fs.mkdirSync("src/content", { recursive: true });
fs.writeFileSync(
  "src/content/paginas.generated.ts",
  `// Generado por scripts/transform-original.mjs a partir de la web original. No editar a mano.\n` +
    `import type { Pagina } from "./tipos";\n\n` +
    `export const PAGINAS: Record<string, Pagina> = ${JSON.stringify(salida, null, 2)};\n`,
);
console.log("Páginas:", Object.keys(salida).length);
