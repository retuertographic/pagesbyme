// Compara original y clon: altura total de cada página y captura completa (1440 y 390).
// Uso: node compare.cjs <base-original> <base-clon> <carpeta> ruta1 ruta2 ...
const { chromium } = require('playwright');
const [,, A, B, out, ...rutas] = process.argv;
(async () => {
  const br = await chromium.launch();
  for (const vp of [{ width: 1440, height: 900, n: 'desk' }, { width: 390, height: 844, n: 'mob' }]) {
    for (const r of rutas) {
      const res = [];
      for (const [base, tag, suf] of [[A, 'orig', ''], [B, 'clon', r === '/' ? '' : '/']]) {
        const ctx = await br.newContext({ viewport: vp, reducedMotion: 'reduce' });
        const p = await ctx.newPage();
        const errs = [];
        p.on('pageerror', e => errs.push(e.message));
        p.on('response', x => { if (x.status() >= 400) errs.push(x.status() + ' ' + x.url()); });
        await p.goto(base + r + suf, { waitUntil: 'load' });
        await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(z => setTimeout(z, 60)); } scrollTo(0, 0); });
        await p.waitForTimeout(800);
        const h = await p.evaluate(() => document.documentElement.scrollHeight);
        const nm = (r === '/' ? 'inicio' : r.slice(1).replace(/\//g, '_'));
        await p.screenshot({ path: `${out}/${tag}-${nm}-${vp.n}.png`, fullPage: true });
        res.push(`${tag} h=${h}${errs.length ? ' ERR ' + errs.join(' | ').slice(0, 300) : ''}`);
        await ctx.close();
      }
      console.log(vp.n, r, res.join('  ·  '));
    }
  }
  await br.close();
})();
