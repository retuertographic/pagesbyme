// Ruta base ("/pagesbyme" en github.io, vacía con dominio propio) y URL pública de la web.
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://retuertographic.github.io/pagesbyme").replace(/\/$/, "");

export const withBase = (p: string) => (p.startsWith("/") && !p.startsWith("//") ? `${BASE_PATH}${p}` : p);

/** URL absoluta de una ruta interna, con barra final como en la exportación estática. */
export const absUrl = (ruta: string) => `${SITE_URL}${ruta === "/" ? "/" : `${ruta}/`}`;
