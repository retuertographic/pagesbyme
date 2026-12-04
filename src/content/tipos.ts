export interface Pagina {
  bodyClass: string;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  robots: string;
  scripts: string[];
  h1: string;
  faq: { q: string; a: string }[];
  html: string;
}
