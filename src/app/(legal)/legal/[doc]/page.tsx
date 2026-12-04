import { CuerpoPagina, metadatosPagina, viewportPagina } from "@/components/sites/pagesbyme/pagina";
import { PAGINAS } from "@/content/paginas.generated";

export const viewport = viewportPagina;

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(PAGINAS)
    .filter((ruta) => ruta.startsWith("/legal/"))
    .map((ruta) => ({ doc: ruta.slice("/legal/".length) }));
}

export async function generateMetadata({ params }: { params: Promise<{ doc: string }> }) {
  const { doc } = await params;
  return metadatosPagina(`/legal/${doc}`);
}

export default async function PaginaLegal({ params }: { params: Promise<{ doc: string }> }) {
  const { doc } = await params;
  return <CuerpoPagina ruta={`/legal/${doc}`} />;
}
