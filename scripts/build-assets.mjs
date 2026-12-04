// Une y minifica el CSS y el JS de la web (assets-web/ → public/css, public/js).
// CSS: fuentes + iconos + estilos originales + mejoras, en un solo fichero. Uso: node scripts/build-assets.mjs
import fs from "node:fs";
import { transform } from "lightningcss";
import { transformSync } from "esbuild";

const leer = (f) => fs.readFileSync(`assets-web/${f}`, "utf8");
const css = [
  leer("fuentes.css").replace(/url\("([^"]+\.woff2)"\)/g, 'url("../fuentes/$1")'),
  leer("iconos.css").replace(/url\("\.\/([^"]+\.woff2)"\)/g, 'url("../iconos/regular/$1")'),
  leer("estilos.css"),
  leer("mejoras.css"),
].join("\n");
const { code } = transform({ filename: "web.css", code: Buffer.from(css), minify: true, targets: { chrome: 100 << 16, safari: 15 << 16, firefox: 100 << 16 } });
fs.mkdirSync("public/css", { recursive: true });
fs.writeFileSync("public/css/web.min.css", code);

fs.mkdirSync("public/js", { recursive: true });
for (const f of fs.readdirSync("assets-web").filter((x) => x.endsWith(".js"))) {
  const out = transformSync(leer(f), { minify: true, target: "es2020", legalComments: "none" }).code;
  fs.writeFileSync(`public/js/${f.replace(/\.js$/, ".min.js")}`, out);
}
console.log("css", code.length, "B ·", fs.readdirSync("public/js").map((f) => `${f} ${fs.statSync(`public/js/${f}`).size} B`).join(" · "));
