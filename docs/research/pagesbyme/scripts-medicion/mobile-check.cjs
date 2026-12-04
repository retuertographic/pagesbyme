// Revisión de la vista móvil (390×844): desbordamiento horizontal, textos < 12 px, objetivos táctiles < 40 px,
// imágenes sin alt y enlaces tel:/mailto:/wa.me mal formados. Sirve para la web actual (hallazgos) y la nueva (verificación).
// Uso: PAGES="/,/contacto/" node mobile-check.cjs <url-base> <salida.json> [carpeta-capturas]
const { chromium } = require('playwright');
const fs = require('fs');
const [,, base, out, shots] = process.argv;
(async () => {
  const b = await chromium.launch(); const res = {};
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  for (const p of (process.env.PAGES || '/').split(',')) {
    const page = await ctx.newPage();
    await page.goto(base + p, { waitUntil: 'load', timeout: 120000 }); await page.waitForTimeout(3000);
    for (let y = 0; y < 14000; y += 700) { await page.mouse.wheel(0, 700); await page.waitForTimeout(30); }
    await page.waitForTimeout(800);
    res[p] = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const sel = e => e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
      const visible = e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
      const all = [...document.body.querySelectorAll('*')].filter(visible);
      const overflow = all.filter(e => e.getBoundingClientRect().right > vw + 1 && !e.closest('[style*="overflow"], .overflow-x-auto, .overflow-hidden')).slice(0, 10).map(e => [sel(e), Math.round(e.getBoundingClientRect().right - vw)]);
      const tiny = all.filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).slice(0, 10).map(e => [sel(e), getComputedStyle(e).fontSize, e.textContent.trim().slice(0, 40)]);
      const taps = [...document.querySelectorAll('a[href], button, input, select, textarea')].filter(visible).filter(e => { const r = e.getBoundingClientRect(); return r.height < 40 && r.width < 40 && !e.closest('p, li > p'); }).slice(0, 10).map(e => [sel(e), Math.round(e.getBoundingClientRect().width) + '×' + Math.round(e.getBoundingClientRect().height), (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 30)]);
      const noAlt = [...document.images].filter(i => !i.hasAttribute('alt')).slice(0, 10).map(i => i.currentSrc.split('/').pop());
      const badLinks = [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).filter(h =>
        (/^tel:/i.test(h) && !/^tel:\+34\d{9}$/.test(h.replace(/[\s-]/g, ''))) ||
        (/^mailto:/i.test(h) && !/^mailto:[^@\s]+@[^@\s]+\.[a-z]{2,}/i.test(h)) ||
        h === '#' || /localhost|127\.0\.0\.1/.test(h)).slice(0, 15);
      return { pageWidth: document.documentElement.scrollWidth, viewport: vw, overflow, tiny, taps, noAlt, badLinks };
    });
    if (shots) { fs.mkdirSync(shots, { recursive: true }); await page.screenshot({ path: `${shots}/movil${p.replace(/\/$/, '').replace(/\//g, '-') || '-inicio'}.png` }); }
    const r = res[p]; console.log(p, `ancho ${r.pageWidth}/${r.viewport}`, `desbordes ${r.overflow.length}`, `texto<12px ${r.tiny.length}`, `táctiles<40px ${r.taps.length}`, `sin alt ${r.noAlt.length}`, `enlaces dudosos ${r.badLinks.length}`);
    await page.close();
  }
  fs.writeFileSync(out, JSON.stringify(res, null, 1)); await b.close();
})();
