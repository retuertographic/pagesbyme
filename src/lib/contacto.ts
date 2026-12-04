/** Datos de contacto de PagesByMe y enlaces con el mensaje ya escrito. */
export const CONTACTO = {
  email: "contacto@pagesbyme.es",
  telefono: "+34 922 97 17 23",
  whatsapp: "34922971723",
  instagram: "https://instagram.com/pagessbyme",
} as const;

export const whatsappUrl = (mensaje: string) => `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(mensaje)}`;
