import { Documento } from "@/components/sites/pagesbyme/documento";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Documento bodyClass="pagina-sola">{children}</Documento>;
}
