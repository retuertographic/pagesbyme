import { withBase } from "@/lib/base";

/** <html> común a todas las páginas, con el <head> de la web original. */
export function Documento({ bodyClass, children }: { bodyClass?: string; children: React.ReactNode }) {
  return (
    <html lang="es">
      {/* eslint-disable-next-line @next/next/no-head-element -- head propio en el layout raíz (App Router) */}
      <head>
        <link rel="icon" href={withBase("/img/favicon-32.png")} sizes="32x32" />
        <link rel="apple-touch-icon" href={withBase("/img/apple-touch-icon.png")} />
        <link rel="preload" href={withBase("/fuentes/bricolage-sub.woff2")} as="font" type="font/woff2" crossOrigin="" />
        <link rel="stylesheet" href={withBase("/css/web.min.css")} />
      </head>
      <body className={bodyClass || undefined}>{children}</body>
    </html>
  );
}
