import type { Pagina } from "@/content/tipos";
import { SITE_URL, absUrl } from "@/lib/base";
import { CONTACTO } from "@/lib/contacto";

/** Descripciones de las páginas que no tenían en la web original. */
export const DESCRIPCIONES_NUEVAS: Record<string, string> = {
  "/legal/aviso-legal": "Aviso legal de PagesByMe, estudio de diseño web en Madrid: titular, condiciones de uso de la web y contacto.",
  "/legal/privacidad": "Cómo trata PagesByMe los datos del formulario de propuesta: finalidad, conservación y tus derechos de acceso, rectificación y supresión.",
  "/legal/cookies": "Política de cookies de PagesByMe: qué guarda la web en tu navegador y cómo gestionarlo.",
  "/legal/condiciones-carta-qr": "Condiciones de la Carta QR gratuita de PagesByMe para restaurantes y cafeterías: qué incluye, plazos y cambios.",
};

const ORG_ID = `${SITE_URL}/#organizacion`;

const organizacion = () => ({
  "@type": "ProfessionalService",
  "@id": ORG_ID,
  name: "PagesByMe",
  description:
    "Estudio de diseño web en Madrid: webs a medida para bares, cafeterías, restaurantes, peluquerías, centros de uñas y fisioterapeutas, con reservas y citas online sin comisiones.",
  url: absUrl("/"),
  image: `${SITE_URL}/img/og.jpg`,
  logo: `${SITE_URL}/img/apple-touch-icon.png`,
  email: CONTACTO.email,
  telephone: CONTACTO.telefono,
  address: { "@type": "PostalAddress", addressLocality: "Madrid", addressCountry: "ES" },
  areaServed: { "@type": "City", name: "Madrid" },
  sameAs: [CONTACTO.instagram],
  knowsAbout: ["Diseño web", "Reservas online", "Citas online", "Carta digital con QR", "SEO local"],
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    email: CONTACTO.email,
    telephone: CONTACTO.telefono,
    availableLanguage: "es",
  },
});

const SECTORES: Record<string, string> = {
  "/webs-para-bares": "bares y cafeterías",
  "/webs-para-restaurantes": "restaurantes",
  "/webs-para-peluquerias": "peluquerías y barberías",
  "/webs-para-centros-de-unas": "centros de uñas",
  "/webs-para-fisioterapeutas": "clínicas de fisioterapia",
};

const nombreMiga = (ruta: string, p: Pagina) => p.h1.replace(/\.$/, "") || p.title.split(" · ")[0];

/** Datos estructurados de cada página (schema.org en JSON-LD). */
export function jsonLd(ruta: string, p: Pagina) {
  const grafo: Record<string, unknown>[] = [organizacion()];
  const url = absUrl(ruta);

  if (ruta === "/") {
    grafo.push({ "@type": "WebSite", "@id": `${SITE_URL}/#web`, url, name: "PagesByMe", inLanguage: "es", publisher: { "@id": ORG_ID } });
  } else {
    const migas = [{ name: "Inicio", item: absUrl("/") }];
    if (ruta.startsWith("/legal/")) migas.push({ name: "Legal", item: absUrl("/legal/aviso-legal") });
    migas.push({ name: nombreMiga(ruta, p), item: url });
    grafo.push({
      "@type": "BreadcrumbList",
      itemListElement: migas.map((m, i) => ({ "@type": "ListItem", position: i + 1, name: m.name, item: m.item })),
    });
  }

  if (SECTORES[ruta]) {
    grafo.push({
      "@type": "Service",
      name: `Diseño web para ${SECTORES[ruta]}`,
      serviceType: "Diseño web",
      description: p.description,
      provider: { "@id": ORG_ID },
      areaServed: { "@type": "City", name: "Madrid" },
      url,
    });
  }

  if (p.faq.length) {
    grafo.push({
      "@type": "FAQPage",
      mainEntity: p.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    });
  }

  return { "@context": "https://schema.org", "@graph": grafo };
}
