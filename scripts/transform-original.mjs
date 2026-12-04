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

const salida = {};
for (const [ruta, fichero] of Object.entries(PAGINAS)) {
  const html = fs.readFileSync(path.join(ORIG, fichero), "utf8");
  const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
  const bodyTag = html.match(/<body([^>]*)>/)[1];
  let body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/)[1];

  const scripts = [...body.matchAll(/<script[^>]*src="([^"]+)"[^>]*><\/script>/g)]
    .map((m) => m[1])
    .filter((s) => s.startsWith("/"))
    .map((s) => s.split("?")[0]);
  body = body.replace(/<script[\s\S]*?<\/script>/g, "");
  // Turnstile (antispam de Cloudflare ligado al dominio original): fuera en el clon estático
  body = body.replace(/<div class="cf-turnstile"[^>]*><\/div>/g, "");
  body = body.replace(/\s(href|src|action)="([^"]*)"/g, (_, a, u) => ` ${a}="${enlace(u)}"`);
  for (const [de, a] of TEXT_FIXES) body = body.split(de).join(a);

  salida[ruta] = {
    bodyClass: attr(bodyTag, /class="([^"]*)"/),
    title: decode(attr(head, /<title>([^<]*)<\/title>/)),
    description: decode(attr(head, /<meta name="description" content="([^"]*)"/)),
    ogTitle: decode(attr(head, /<meta property="og:title" content="([^"]*)"/)),
    ogDescription: decode(attr(head, /<meta property="og:description" content="([^"]*)"/)),
    ogImage: attr(head, /<meta property="og:image" content="([^"]*)"/),
    robots: attr(head, /<meta name="robots" content="([^"]*)"/),
    scripts,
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
