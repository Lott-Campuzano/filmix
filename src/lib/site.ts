import { SITE_URL } from "./paths";

export const site = {
  name: "FLMX",
  tagline: "Archivo abierto de herramientas creativas",
  title: "FLMX - archivo abierto de herramientas creativas",
  description:
    "Un archivo curado de tipografías, vídeo, audio, color, texturas, iconos, stock, código y herramientas abiertas. Cada ficha indica su fuente, su autor y su licencia.",
  url: SITE_URL,
  repo: "Lott-Campuzano/filmix",
  branch: "main",
  author: "Lott-Campuzano",
  contactEmail: import.meta.env.PUBLIC_FLMX_EMAIL ?? "lott-campuzano@proton.me",
  requests: {
    uploads: true,
    licenses: true,
  },
} as const;

export const navigation = [
  { href: "/catalogo", label: "Catálogo" },
  { href: "/fuentes", label: "Fuentes" },
  { href: "/novedades", label: "Novedades" },
  { href: "/como-funciona", label: "Cómo funciona" },
  { href: "/gracias", label: "Gracias" },
  { href: "/pedir", label: "Pedir" },
  { href: "/ayuda", label: "Ayuda" },
] as const;

export const footerNav = [
  {
    title: "Catálogo",
    links: [
      { href: "/catalogo", label: "Todos los recursos" },
      { href: "/catalogo?c=fonts", label: "Tipografía" },
      { href: "/fuentes", label: "Fuentes y directorios" },
      { href: "/catalogo?c=code", label: "Código y librerías" },
      { href: "/catalogo?c=video", label: "Vídeo" },
      { href: "/catalogo?c=audio", label: "Audio" },
    ],
  },
  {
    title: "El proyecto",
    links: [
      { href: "/como-funciona", label: "Cómo funciona" },
      { href: "/novedades", label: "Descubrimiento diario" },
      { href: "/gracias", label: "Agradecimientos" },
      { href: "/legal", label: "Licencias y normas" },
      { href: "/pedir", label: "Pedir un recurso" },
      { href: "/ayuda", label: "Ayuda" },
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
