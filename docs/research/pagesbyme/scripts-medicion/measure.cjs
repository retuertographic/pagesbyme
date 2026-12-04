// Mide rendimiento de laboratorio (peso, peticiones, TTFB, LCP, CLS; mediana de N pases).
// Uso: PAGES="/,/servicios/" node measure.cjs <url-base> <salida-sin-extensión> [pases=3]  → <salida>.json
// Claves del JSON: "<ruta> · desktop|mobile" → { kb, requests, ttfb, lcp (ms), cls, types, hosts, cookies }.
// Mide las dos webs el mismo día y con el mismo número de pases para que la comparación sea justa.
const { chromium } = require('playwright');
const fs = require('fs');
const [,, base, label, passesArg] = process.argv;
const passes = +(passesArg || 3);
const pages = (process.env.PAGES || '/').split(',');
// Móvil: 4G (150 ms de latencia, 10 Mbit/s) y CPU ralentizada ×4.
const profiles = {
  desktop: { viewport: { width: 1440, height: 900 }, cpu: 1, net: null },
  mobile: {
    viewport: { width: 390, height: 844 }, cpu: 4, isMobile: true, hasTouch: true, deviceScaleFactor: 3,
    net: { latency: 150, downloadThroughput: 10e6 / 8, uploadThroughput: 3e6 / 8 },
  },
};
const median = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
(async () => {
  const browser = await chromium.launch();
  const results = {};
  for (const [pname, prof] of Object.entries(profiles)) for (const path of pages) {
    const runs = [];
    for (let i = 0; i < passes; i++) {
      const ctx = await browser.newContext({ viewport: prof.viewport, isMobile: prof.isMobile, hasTouch: prof.hasTouch, deviceScaleFactor: prof.deviceScaleFactor || 1 });
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
      if (prof.net) await cdp.send('Network.emulateNetworkConditions', { offline: false, ...prof.net });
      if (prof.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: prof.cpu });
      const reqs = new Map(); const types = {}; const hosts = new Set();
      cdp.on('Network.responseReceived', e => { reqs.set(e.requestId, { url: e.response.url, type: e.type, mime: e.response.mimeType, bytes: 0, timing: e.response.timing }); });
      cdp.on('Network.loadingFinished', e => { const r = reqs.get(e.requestId); if (r) r.bytes = e.encodedDataLength; });
      await page.addInitScript(() => {
        window.__lcp = 0; window.__cls = 0;
        new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto(base + path, { waitUntil: 'load', timeout: 120000 });
      await page.waitForTimeout(3500);
      const m = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { lcp: window.__lcp, cls: window.__cls, ttfb: n.responseStart, dcl: n.domContentLoadedEventEnd, load: n.loadEventEnd }; });
      const cookies = (await ctx.cookies()).map(c => c.name + '@' + c.domain);
      let total = 0, n = 0;
      for (const r of reqs.values()) { total += r.bytes; n++; const t = (r.type || 'Other'); types[t] = (types[t] || 0) + r.bytes; try { hosts.add(new URL(r.url).host); } catch {} }
      runs.push({ ...m, bytes: total, requests: n, types, hosts: [...hosts], cookies });
      await ctx.close();
    }
    const key = `${path} · ${pname}`;
    const pick = f => median(runs.map(f));
    const typeKeys = new Set(runs.flatMap(r => Object.keys(r.types)));
    const types = {}; for (const t of typeKeys) types[t] = Math.round(pick(r => r.types[t] || 0) / 1024);
    results[key] = { kb: Math.round(pick(r => r.bytes) / 1024), requests: pick(r => r.requests), ttfb: Math.round(pick(r => r.ttfb)), lcp: Math.round(pick(r => r.lcp)), cls: +pick(r => r.cls).toFixed(3), types, hosts: runs[0].hosts, cookies: runs[0].cookies };
    console.log(label, key, JSON.stringify(results[key]));
  }
  fs.writeFileSync(`${label}.json`, JSON.stringify(results, null, 1));
  await browser.close();
})();
