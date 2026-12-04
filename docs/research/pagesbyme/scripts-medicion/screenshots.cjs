// Capturas para el informe: escritorio 1440×900 y móvil 390×844 (JPEG, calidad 82).
// Uso: node screenshots.cjs <url-base> <carpeta> <prefijo> "/" "/contacto/" ...
//   → <carpeta>/<prefijo>-<nombre>-desk.jpg y -mob.jpg (solo la primera pantalla; añade FULL=1 para página completa)
// Oculta el banner de cookies (KEEP_COOKIES=1 para dejarlo, p. ej. si el error es el propio banner).
// Para resaltar un error en la web actual: MARK="selector CSS|texto de la etiqueta" dibuja un recuadro rojo con etiqueta.
const { chromium } = require('playwright');
const fs = require('fs');
const [,, base, dir, prefix, ...paths] = process.argv;
const full = !!process.env.FULL;
(async () => {
  fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch();
  const profiles = { desk: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, mob: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
  for (const [tag, prof] of Object.entries(profiles)) {
    const ctx = await b.newContext(prof);
    for (const p of paths.length ? paths : ['/']) {
      const page = await ctx.newPage();
      await page.goto(base + p, { waitUntil: 'load', timeout: 120000 }); await page.waitForTimeout(3000);
      await page.waitForTimeout(1500);
      // Ocultar banners de cookies para que no tapen la captura.
      if (!process.env.KEEP_COOKIES) await page.evaluate(() => {
        const css = '[id*="cookie" i],[class*="cookie" i],[id*="consent" i],[class*="consent" i],[aria-label*="cookie" i],#CybotCookiebotDialog,.cmplz-cookiebanner{display:none!important}';
        const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
        // Banners sin nombre reconocible: elementos fijos abajo que hablan de cookies.
        for (const e of document.querySelectorAll('body *')) { const cs = getComputedStyle(e);
          if ((cs.position === 'fixed' || cs.position === 'sticky') && /cookie/i.test(e.textContent || '') && e.getBoundingClientRect().top > innerHeight / 2) e.style.setProperty('display', 'none', 'important'); }
      }).catch(() => {});
      if (process.env.MARK) {
        const [selector, label] = process.env.MARK.split('|');
        // Recorre la página para disparar animaciones de aparición y centra el elemento sin desplazamiento suave.
        for (let y = 0; y < 16000; y += 800) { await page.mouse.wheel(0, 800); await page.waitForTimeout(40); }
        await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
        const found = await page.evaluate(s => { const e = document.querySelector(s); if (!e) return false; e.scrollIntoView({ block: 'center', behavior: 'instant' }); return true; }, selector);
        if (!found) console.warn(`MARK: no se encontró «${selector}»`);
        await page.waitForTimeout(1200);
        await page.evaluate(([s, l]) => { const e = document.querySelector(s); if (!e) return;
          const r = e.getBoundingClientRect(); const box = document.createElement('div');
          Object.assign(box.style, { position: 'fixed', left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px', border: '3px solid #E11D2E', borderRadius: '6px', zIndex: 2147483647, pointerEvents: 'none' });
          const chip = document.createElement('div'); chip.textContent = l;
          Object.assign(chip.style, { position: 'absolute', left: '-3px', top: '-30px', background: '#E11D2E', color: '#fff', font: '600 13px system-ui', padding: '4px 8px', borderRadius: '4px', whiteSpace: 'nowrap' });
          box.appendChild(chip); document.body.appendChild(box); }, [selector, label || '']);
        await page.waitForTimeout(300);
      }
      const name = p.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'inicio';
      const file = `${dir}/${prefix}-${name}-${tag}.jpg`;
      await page.screenshot({ path: file, type: 'jpeg', quality: 82, fullPage: full });
      console.log(file); await page.close();
    }
    await ctx.close();
  }
  await b.close();
})();
