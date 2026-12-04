import { CuerpoPagina, metadatosPagina, viewportPagina } from "@/components/sites/pagesbyme/pagina";

export const viewport = viewportPagina;

export const metadata = metadatosPagina("/recursos");

export default function Pagina() {
  return <CuerpoPagina ruta="/recursos" />;
}
