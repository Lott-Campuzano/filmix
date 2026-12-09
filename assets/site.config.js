/* Configuración pública de Filmix.
   Cambia "repo" por tu usuario/repositorio de GitHub para activar
   las solicitudes con issue precargado y el panel del owner.
   "siteUrl" es la URL pública del sitio (por ejemplo tu dominio de Vercel).
   Si la dejas vacía, el panel del owner usa el origen donde esté abierto.
   Este archivo es público: no pongas tokens ni secretos aquí. */
window.FILMIX_CONFIG = {
  repo: "Lott-Campuzano/filmix",
  branch: "main",
  siteUrl: "",
  contactEmail: "",
  version: "1.0.0",
  requests: {
    uploads: true,
    licenses: true
  }
};
