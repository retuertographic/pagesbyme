import { CuerpoPagina, metadatosPagina, viewportPagina } from "@/components/sites/pagesbyme/pagina";

export const viewport = viewportPagina;

export const metadata = metadatosPagina("/");

export default function Inicio() {
  return <CuerpoPagina ruta="/" />;
}
