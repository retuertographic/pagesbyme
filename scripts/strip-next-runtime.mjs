// Quita el runtime de React/Next del HTML exportado (out/).
// Las páginas de esta web son HTML estático con scripts propios (public/*.js): no hay componentes de
// cliente, así que el runtime solo añade peso. Se dejan los scripts propios y el JSON-LD.
// Solo actúa con STATIC_EXPORT=1 (lo llama `npm run build`).
import fs from "node:fs";
import path from "node:path";

if (process.env.STATIC_EXPORT !== "1" || !fs.existsSync("out")) process.exit(0);

const html = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".html")) html.push(p);
    else if (e.name.endsWith(".txt") && (e.name.startsWith("__next") || e.name === "index.txt")) fs.rmSync(p);
  }
})("out");

const usados = new Set();
for (const f of html) {
  let h = fs.readFileSync(f, "utf8");
  h = h
    .replace(/<script[^>]*src="[^"]*\/_next\/[^"]*"[^>]*><\/script>/g, "")
    .replace(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>[\s\S]*?<\/script>/g, "")
    .replace(/<link rel="preload" as="script"[^>]*\/>/g, "")
    .replace(/<link rel="preload" href="[^"]*" as="style"\/>/g, "");
  // La primera precarga de fuente la duplica React: deja solo una por URL
  const vistos = new Set();
  h = h.replace(/<link rel="preload" href="([^"]*)" as="font"[^>]*\/>/g, (m, u) => (vistos.has(u) ? "" : (vistos.add(u), m)));
  for (const m of h.matchAll(/\/_next\/[^"')\s]+/g)) usados.add(m[0]);
  fs.writeFileSync(f, h);
}

// Página 404 propia (GitHub Pages sirve out/404.html)
if (fs.existsSync("out/no-encontrada/index.html")) {
  fs.copyFileSync("out/no-encontrada/index.html", "out/404.html");
  fs.rmSync("out/no-encontrada", { recursive: true });
  fs.rmSync("out/404", { recursive: true, force: true });
  fs.rmSync("out/_not-found", { recursive: true, force: true });
}

// Fuera del despliegue lo que ya no referencia ningún HTML (chunks de JS)
if (fs.existsSync("out/_next") && [...usados].length === 0) fs.rmSync("out/_next", { recursive: true });
console.log(`strip-next-runtime: ${html.length} páginas limpias${usados.size ? `, ${usados.size} recursos de _next en uso` : ""}`);
