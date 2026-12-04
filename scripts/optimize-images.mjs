// Variantes AVIF y WebP de las capturas (public/img → public/img/opt) a los anchos que pide la web.
// Las capturas se ven como máximo a 300 px CSS (600–900 px en pantallas 2x/3x).
// Uso: node scripts/optimize-images.mjs
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

export const ANCHOS = [320, 480, 640, 780];
const FUENTES = [...fs.readdirSync("public/img/casos").map((f) => `casos/${f}`), "placa-nfc.jpg"].filter((f) => f.endsWith(".jpg"));

fs.mkdirSync("public/img/opt", { recursive: true });
for (const f of FUENTES) {
  const src = path.join("public/img", f);
  const base = path.basename(f, ".jpg");
  const { width } = await sharp(src).metadata();
  for (const w of ANCHOS.filter((a) => a <= width).concat(width > 780 ? [] : [])) {
    for (const [ext, opts] of [["avif", { quality: 55, effort: 6 }], ["webp", { quality: 78, effort: 6 }]]) {
      const out = `public/img/opt/${base}-${w}.${ext}`;
      if (!fs.existsSync(out)) await sharp(src).resize({ width: w }).toFormat(ext, opts).toFile(out);
    }
  }
  if (width < 780 && !ANCHOS.includes(width)) {
    for (const [ext, opts] of [["avif", { quality: 55, effort: 6 }], ["webp", { quality: 78, effort: 6 }]]) {
      const out = `public/img/opt/${base}-${width}.${ext}`;
      if (!fs.existsSync(out)) await sharp(src).toFormat(ext, opts).toFile(out);
    }
  }
}
console.log(fs.readdirSync("public/img/opt").length, "variantes");
