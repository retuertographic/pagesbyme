import type { Metadata, Viewport } from "next";
import { PAGINAS } from "@/content/paginas.generated";
import { BASE_PATH, SITE_URL, absUrl, withBase } from "@/lib/base";

export const viewportPagina: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0b0c0f" };

export function datosPagina(ruta: string) {
  const p = PAGINAS[ruta];
  if (!p) throw new Error(`Página desconocida: ${ruta}`);
  return p;
}

export function metadatosPagina(ruta: string): Metadata {
  const p = datosPagina(ruta);
  return {
    metadataBase: new URL(`${SITE_URL}/`),
    title: { absolute: p.title },
    description: p.description || undefined,
    robots: p.robots || undefined,
    alternates: { canonical: absUrl(ruta) },
    openGraph: p.ogTitle
      ? { type: "website", title: p.ogTitle, description: p.ogDescription, images: p.ogImage ? [withBase(p.ogImage)] : undefined }
      : undefined,
  };
}

/** Cuerpo de la página original, con la ruta base aplicada a enlaces y recursos. */
export function CuerpoPagina({ ruta }: { ruta: string }) {
  const p = datosPagina(ruta);
  const html = p.html.split("{{B}}").join(BASE_PATH);
  return (
    <>
      <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: html }} />
      {p.scripts.map((s) => (
        <script key={s} src={withBase(s)} defer />
      ))}
    </>
  );
}
