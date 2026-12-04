import { Documento } from "@/components/sites/pagesbyme/documento";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Documento bodyClass="pagina-legal">{children}</Documento>;
}
