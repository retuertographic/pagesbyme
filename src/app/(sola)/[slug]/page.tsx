import { CuerpoPagina, metadatosPagina, viewportPagina } from "@/components/sites/pagesbyme/pagina";
import { PAGINAS } from "@/content/paginas.generated";

export const viewport = viewportPagina;

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.entries(PAGINAS)
    .filter(([, p]) => p.bodyClass === "pagina-sola")
    .map(([ruta]) => ({ slug: ruta.slice(1) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return metadatosPagina(`/${slug}`);
}

export default async function PaginaSola({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <CuerpoPagina ruta={`/${slug}`} />;
}
