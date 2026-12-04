// Auditoría de accesibilidad con axe-core (WCAG 2.1 A/AA + buenas prácticas) en escritorio 1440×900.
// Uso: PAGES="/,/contacto/" node axe-audit.cjs <url-base> <salida.json>
// axe-core: se busca en node_modules del proyecto; si no está:  npm i --no-save axe-core
// Salida: { "<ruta>": [ { id, impact, n (nodos), help, ex } ] }  — lista vacía = 0 incidencias.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const [,, base, out] = process.argv;
let axePath;
try { axePath = require.resolve('axe-core/axe.min.js', { paths: [process.cwd(), __dirname] }); }
catch { console.error('Falta axe-core: ejecuta «npm i --no-save axe-core» en el proyecto.'); process.exit(1); }
const axe = fs.readFileSync(axePath, 'utf8');
(async () => {
  const b = await chromium.launch(); const res = {};
  for (const p of (process.env.PAGES || '/').split(',')) {
    const page = await b.newPage({ viewport: { width: 1440, height: 900 }, bypassCSP: true });
    await page.goto(base + p, { waitUntil: 'load', timeout: 120000 }); await page.waitForTimeout(3000);
    // Desplazar para que se monten las secciones perezosas y animaciones de entrada.
    for (let y = 0; y < 16000; y += 800) { await page.mouse.wheel(0, 800); await page.waitForTimeout(40); }
    await page.waitForTimeout(1200);
    await page.addScriptTag({ content: axe });
    const r = await page.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] }))
      .violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, help: v.help, ex: v.nodes.slice(0, 2).map(n => n.target.join(' ')) })));
    res[p] = r; console.log(p, r.map(v => `${v.id}(${v.impact},${v.n})`).join(' ') || 'OK');
    await page.close();
  }
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(res, null, 1)); await b.close();
})();
