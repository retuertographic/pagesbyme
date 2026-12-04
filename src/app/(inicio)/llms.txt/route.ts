import { PAGINAS } from "@/content/paginas.generated";
import { absUrl } from "@/lib/base";
import { CONTACTO } from "@/lib/contacto";
import { DESCRIPCIONES_NUEVAS } from "@/lib/seo";

export const dynamic = "force-static";

export function GET() {
  const lineas = Object.entries(PAGINAS).map(
    ([ruta, p]) => `- [${p.title.split(" · ")[0]}](${absUrl(ruta)}): ${p.description || DESCRIPCIONES_NUEVAS[ruta] || ""}`,
  );
  const texto = `# PagesByMe

> Estudio de diseño web en Madrid. Webs a medida para bares, cafeterías, restaurantes, peluquerías, centros de uñas y fisioterapeutas, con reservas y citas online sin comisiones. Enseñan la web terminada antes de que el cliente pague.

Contacto: ${CONTACTO.email} · WhatsApp ${CONTACTO.telefono} · Instagram ${CONTACTO.instagram}

## Páginas

${lineas.join("\n")}
`;
  return new Response(texto, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
