# PagesByMe · relanzamiento web (Retuerto Graphic Design)

- Web publicada: https://retuertographic.github.io/pagesbyme/
- Inventario, hallazgos y cambios: `PAGE_BRIEF.md`
- Métricas (4-12-2026): `metricas/original.json` (pagesbyme.es) y `metricas/optimizada.json` (versión publicada), más axe y móvil.
- Scripts de medición usados (versión con espera a `load`; la web original nunca queda en «networkidle»): `scripts-medicion/`.

## Regenerar la web
```bash
node scripts/transform-original.mjs   # HTML original + novedades → src/content/paginas.generated.ts
node scripts/optimize-images.mjs      # variantes AVIF/WebP (solo si cambian las capturas)
STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/pagesbyme npm run build   # prebuild une/minifica assets-web → public
```

## Regenerar el informe
```bash
cd docs/research/pagesbyme/informe
python3 <skill>/scripts/build_report.py informe.json
node <skill>/scripts/export_report.cjs informe.html "Informe-web-PagesByMe.pdf" png
python3 <skill>/scripts/build_slides.py informe.json   # → Informe-web-PagesByMe.pptx (subir a Drive convirtiendo a Slides)
```
