import type { MetadataRoute } from "next";
import { PAGINAS } from "@/content/paginas.generated";
import { absUrl } from "@/lib/base";

export const dynamic = "force-static";

const PRIORIDAD = (ruta: string) => (ruta === "/" ? 1 : ruta.startsWith("/webs-para-") ? 0.8 : ruta.startsWith("/legal/") ? 0.2 : 0.6);

export default function sitemap(): MetadataRoute.Sitemap {
  const fecha = new Date();
  return Object.keys(PAGINAS).map((ruta) => ({
    url: absUrl(ruta),
    lastModified: fecha,
    changeFrequency: ruta.startsWith("/legal/") ? "yearly" : "monthly",
    priority: PRIORIDAD(ruta),
  }));
}
