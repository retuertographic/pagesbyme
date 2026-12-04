import type { Metadata, Viewport } from "next";
import { PAGINAS } from "@/content/paginas.generated";
import { BASE_PATH, SITE_URL, absUrl, withBase } from "@/lib/base";
import { DESCRIPCIONES_NUEVAS, jsonLd } from "@/lib/seo";

export const viewportPagina: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0b0c0f" };

export function datosPagina(ruta: string) {
  const p = PAGINAS[ruta];
  if (!p) throw new Error(`Página desconocida: ${ruta}`);
  return p;
}

export function metadatosPagina(ruta: string): Metadata {
  const p = datosPagina(ruta);
  const description = p.description || DESCRIPCIONES_NUEVAS[ruta];
  const titulo = p.ogTitle || p.title;
  const imagen = { url: `${SITE_URL}/img/og.jpg`, width: 1200, height: 630, alt: "PagesByMe · Webs para negocios excelentes" };
  return {
    metadataBase: new URL(`${SITE_URL}/`),
    title: { absolute: p.title },
    description,
    robots: p.robots || "index, follow",
    alternates: { canonical: absUrl(ruta) },
    openGraph: {
      type: "website",
      locale: "es_ES",
      siteName: "PagesByMe",
      url: absUrl(ruta),
      title: titulo,
      description: p.ogDescription || description,
      images: [imagen],
    },
    twitter: { card: "summary_large_image", title: titulo, description: p.ogDescription || description, images: [imagen.url] },
  };
}

/** Cuerpo de la página original, con la ruta base aplicada a enlaces y recursos. */
export function CuerpoPagina({ ruta }: { ruta: string }) {
  const p = datosPagina(ruta);
  const html = p.html.split("{{B}}").join(BASE_PATH);
  const ld = JSON.stringify(jsonLd(ruta, p)).replace(/</g, "\\u003c");
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: html }} />
      {p.scripts.map((s) => (
        <script key={s} src={withBase(s)} defer />
      ))}
    </>
  );
}
