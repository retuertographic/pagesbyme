import { CuerpoPagina, metadatosPagina, viewportPagina } from "@/components/sites/pagesbyme/pagina";

export const viewport = viewportPagina;

export const metadata = metadatosPagina("/carta-qr");

export default function Pagina() {
  return <CuerpoPagina ruta="/carta-qr" />;
}
