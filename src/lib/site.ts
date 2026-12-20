export const site = {
  name: "FLMX",
  tagline: "Repositorio comunitario para creativos",
  title: "FLMX — repositorio comunitario para creativos",
  description:
    "Un repositorio curado de tipografías, vídeo, audio, color, texturas, iconos, stock, código y herramientas abiertas. Cada ficha indica su fuente, su autor y su licencia.",
  url: "https://flmx.vercel.app",
  repo: "Lott-Campuzano/filmix",
  branch: "main",
  author: "Lott-Campuzano",
  contactEmail: import.meta.env.PUBLIC_FLMX_EMAIL ?? "",
  requests: {
    uploads: true,
    licenses: true,
  },
} as const;

export const navigation = [
  { href: "/catalogo", label: "Catálogo" },
  { href: "/fuentes", label: "Fuentes" },
  { href: "/como-funciona", label: "Cómo funciona" },
  { href: "/gracias", label: "Gracias" },
  { href: "/legal", label: "Legal" },
  { href: "/pedir", label: "Pedir" },
] as const;

export const footerNav = [
  {
    title: "Catálogo",
    links: [
      { href: "/catalogo", label: "Todos los recursos" },
      { href: "/catalogo?c=fonts", label: "Tipografía" },
      { href: "/fuentes", label: "Fuentes y directorios" },
      { href: "/catalogo?c=video", label: "Vídeo" },
      { href: "/catalogo?c=audio", label: "Audio" },
      { href: "/catalogo?c=code", label: "Código" },
    ],
  },
  {
    title: "El proyecto",
    links: [
      { href: "/como-funciona", label: "Cómo funciona" },
      { href: "/como-funciona#quien", label: "Quién lo hace" },
      { href: "/gracias", label: "Agradecimientos" },
      { href: "/legal", label: "Licencias y normas" },
      { href: "/pedir", label: "Pedir un recurso" },
    ],
  },
  {
    title: "Fuera del sitio",
    links: [
      { href: "https://github.com/Lott-Campuzano/filmix", label: "GitHub" },
      { href: "https://github.com/Lott-Campuzano/OpenMAX", label: "OpenMAX" },
      { href: "/owner", label: "Consola del owner" },
    ],
  },
] as const;
