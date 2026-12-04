import type { Metadata } from "next";
import { viewportPagina } from "@/components/sites/pagesbyme/pagina";
import { withBase } from "@/lib/base";
import { whatsappUrl } from "@/lib/contacto";

// Página 404 propia: scripts/strip-next-runtime.mjs la copia a out/404.html.
export const viewport = viewportPagina;
export const metadata: Metadata = { title: { absolute: "Página no encontrada · PagesByMe" }, robots: "noindex, follow" };

const SECTORES = [
  ["/webs-para-bares/", "Bares y cafeterías"],
  ["/webs-para-restaurantes/", "Restaurantes"],
  ["/webs-para-peluquerias/", "Peluquerías y barberías"],
  ["/webs-para-centros-de-unas/", "Centros de uñas"],
  ["/webs-para-fisioterapeutas/", "Fisioterapeutas"],
];

export default function NoEncontrada() {
  return (
    <>
      <header className="nav-legal contenedor">
        <a href={withBase("/")} className="marca">
          pagesbyme<b>.</b>
        </a>
        <a href={withBase("/")} className="mono">
          ← Volver a la web
        </a>
      </header>
      <main className="contenedor legal no-encontrada" id="contenido">
        <p className="etiqueta mono">Error 404</p>
        <h1>Esta página no existe.</h1>
        <p>Puede que el enlace esté mal escrito o que la página ya no esté. Desde aquí llegas a lo más visitado:</p>
        <ul className="accesos">
          <li>
            <a className="boton boton-lima" href={withBase("/#propuesta")}>
              Pide tu propuesta gratis <i className="ph ph-arrow-right" aria-hidden="true" />
            </a>
          </li>
          <li>
            <a className="boton boton-fantasma" href={withBase("/diagnostico/")}>
              Haz el diagnóstico
            </a>
          </li>
          <li>
            <a className="boton boton-fantasma" href={whatsappUrl("Hola PagesByMe, he llegado a una página que no existe en vuestra web.")} target="_blank" rel="noopener">
              <i className="ph ph-whatsapp-logo" aria-hidden="true" /> WhatsApp
            </a>
          </li>
        </ul>
        <h2>Webs para</h2>
        <ul>
          {SECTORES.map(([href, nombre]) => (
            <li key={href}>
              <a href={withBase(href)}>{nombre}</a>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
