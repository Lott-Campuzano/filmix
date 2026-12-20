export type LicenseKind =
  | "public"
  | "permissive"
  | "copyleft"
  | "platform"
  | "freeware"
  | "personal"
  | "proprietary"
  | "custom";

export type LicenseMeta = {
  id: string;
  name: string;
  short: string;
  kind: LicenseKind;
  attribution: boolean;
  shareAlike: boolean;
  commercial: "yes" | "check" | "no";
  url: string;
  summary: string;
};

export const licenses: Record<string, LicenseMeta> = {
  "CC0-1.0": {
    id: "CC0-1.0", name: "CC0 1.0", short: "CC0", kind: "public",
    attribution: false, shareAlike: false, commercial: "yes",
    url: "https://creativecommons.org/publicdomain/zero/1.0/",
    summary: "Dominio público voluntario. Usa, adapta y redistribuye sin pedir permiso.",
  },
  "PUBLIC-DOMAIN": {
    id: "PUBLIC-DOMAIN", name: "Dominio público", short: "PD", kind: "public",
    attribution: false, shareAlike: false, commercial: "yes",
    url: "https://fairuse.stanford.edu/overview/public-domain/",
    summary: "Sin restricciones conocidas de copyright. Revisa cada pieza por posibles materiales de terceros.",
  },
  "MIT": {
    id: "MIT", name: "MIT", short: "MIT", kind: "permissive",
    attribution: true, shareAlike: false, commercial: "yes",
    url: "https://opensource.org/license/mit",
    summary: "Uso, modificación y redistribución conservando el aviso de copyright y la licencia.",
  },
  "ISC": {
    id: "ISC", name: "ISC", short: "ISC", kind: "permissive",
    attribution: true, shareAlike: false, commercial: "yes",
    url: "https://opensource.org/license/isc",
    summary: "Equivalente funcional a MIT, con un texto más corto. Conserva el aviso.",
  },
  "0BSD": {
    id: "0BSD", name: "BSD Zero Clause", short: "0BSD", kind: "permissive",
    attribution: false, shareAlike: false, commercial: "yes",
    url: "https://opensource.org/license/0bsd",
    summary: "Licencia permisiva sin obligación de conservar el aviso. Equivale a dominio público para muchos usos.",
  },
  "Unlicense": {
    id: "Unlicense", name: "The Unlicense", short: "Unlicense", kind: "public",
    attribution: false, shareAlike: false, commercial: "yes",
    url: "https://unlicense.org/",
    summary: "Renuncia al copyright y dedica la obra al dominio público. Sin atribución obligatoria.",
  },
  "Zlib": {
    id: "Zlib", name: "zlib License", short: "zlib", kind: "permissive",
    attribution: true, shareAlike: false, commercial: "yes",
    url: "https://opensource.org/license/zlib",
    summary: "Licencia permisiva para software. Conserva el aviso y no usa el origen para promocionar derivados.",
  },
  "BSL-1.0": {
    id: "BSL-1.0", name: "Boost Software License 1.0", short: "BSL-1.0", kind: "permissive",
    attribution: true, shareAlike: false, commercial: "yes",
    url: "https://www.boost.org/LICENSE_1_0.txt",
    summary: "Licencia permisiva para librerías. Conserva el aviso de copyright en el código fuente distribuido.",
  },
  "EPL-2.0": {
    id: "EPL-2.0", name: "Eclipse Public License 2.0", short: "EPL-2.0", kind: "copyleft",
    attribution: true, shareAlike: true, commercial: "yes",
    url: "https://www.eclipse.org/legal/epl-2.0/",
    summary: "Copyleft débil por archivo. Los cambios a los archivos cubiertos se comparten bajo EPL.",
  },
  "EUPL-1.2": {
    id: "EUPL-1.2", name: "European Union Public License 1.2", short: "EUPL-1.2", kind: "copyleft",
    attribution: true, shareAlike: true, commercial: "yes",
    url: "https://eupl.eu/1.2/en/",
    summary: "Licencia copyleft compatible con varias licencias libres. Los derivados mantienen la EUPL.",
  },
  "Apache-2.0": {
    id: "Apache-2.0", name: "Apache 2.0", short: "Apache", kind: "permissive",
    attribution: true, shareAlike: false, commercial: "yes",
    url: "https://www.apache.org/licenses/LICENSE-2.0",
    summary: "Uso comercial y modificación con avisos de licencia, cambios y patentes.",
  },
  "BSD-2-Clause": {
    id: "BSD-2-Clause", name: "BSD 2-Clause", short: "BSD-2", kind: "permissive",
    attribution: true, shareAlike: false, commercial: "yes",
    url: "https://opensource.org/license/bsd-2-clause",
    summary: "Redistribución permitida conservando copyright y licencia.",
  },
  "BSD-3-Clause": {
    id: "BSD-3-Clause", name: "BSD 3-Clause", short: "BSD-3", kind: "permissive",
    attribution: true, shareAlike: false, commercial: "yes",
    url: "https://opensource.org/license/bsd-3-clause",
    summary: "Como BSD 2-Clause, sin usar el nombre del proyecto para promocionar derivados.",
  },
  "OFL-1.1": {
    id: "OFL-1.1", name: "SIL Open Font License 1.1", short: "OFL", kind: "copyleft",
    attribution: true, shareAlike: true, commercial: "yes",
    url: "https://openfontlicense.org/",
    summary: "Fuentes libres para uso comercial. Los derivados conservan la licencia y no se venden por separado.",
  },
  "CC-BY-3.0": {
    id: "CC-BY-3.0", name: "CC BY 3.0", short: "CC BY", kind: "permissive",
    attribution: true, shareAlike: false, commercial: "yes",
    url: "https://creativecommons.org/licenses/by/3.0/",
    summary: "Uso y adaptación con atribución al autor original.",
  },
  "CC-BY-4.0": {
    id: "CC-BY-4.0", name: "CC BY 4.0", short: "CC BY", kind: "permissive",
    attribution: true, shareAlike: false, commercial: "yes",
    url: "https://creativecommons.org/licenses/by/4.0/",
    summary: "Uso y adaptación con atribución razonable al autor original.",
  },
  "CC-BY-SA-4.0": {
    id: "CC-BY-SA-4.0", name: "CC BY-SA 4.0", short: "CC BY-SA", kind: "copyleft",
    attribution: true, shareAlike: true, commercial: "yes",
    url: "https://creativecommons.org/licenses/by-sa/4.0/",
    summary: "Uso y adaptación con atribución; los derivados se comparten bajo la misma licencia.",
  },
  "GPL-2.0": {
    id: "GPL-2.0", name: "GNU GPL 2.0 o posterior", short: "GPL-2", kind: "copyleft",
    attribution: true, shareAlike: true, commercial: "yes",
    url: "https://www.gnu.org/licenses/old-licenses/gpl-2.0.html",
    summary: "Software libre con copyleft fuerte: las versiones derivadas se distribuyen bajo GPL.",
  },
  "GPL-3.0": {
    id: "GPL-3.0", name: "GNU GPL 3.0", short: "GPL-3", kind: "copyleft",
    attribution: true, shareAlike: true, commercial: "yes",
    url: "https://www.gnu.org/licenses/gpl-3.0.html",
    summary: "Software libre con copyleft fuerte y protección contra la tivoización.",
  },
  "LGPL-2.1": {
    id: "LGPL-2.1", name: "GNU LGPL 2.1", short: "LGPL-2.1", kind: "copyleft",
    attribution: true, shareAlike: true, commercial: "yes",
    url: "https://www.gnu.org/licenses/old-licenses/lgpl-2.1.html",
    summary: "Copyleft débil: se puede enlazar desde proyectos privados; la librería modificada se comparte.",
  },
  "LGPL-3.0": {
    id: "LGPL-3.0", name: "GNU LGPL 3.0", short: "LGPL-3", kind: "copyleft",
    attribution: true, shareAlike: true, commercial: "yes",
    url: "https://www.gnu.org/licenses/lgpl-3.0.html",
    summary: "Copyleft débil para librerías: uso en proyectos abiertos o privados, cambios a la librería compartidos.",
  },
  "MPL-2.0": {
    id: "MPL-2.0", name: "Mozilla Public License 2.0", short: "MPL-2", kind: "copyleft",
    attribution: true, shareAlike: true, commercial: "yes",
    url: "https://www.mozilla.org/en-US/MPL/2.0/",
    summary: "Copyleft por archivo: los archivos modificados se publican bajo MPL; el resto puede convivir.",
  },
  "FONT-AWESOME": {
    id: "FONT-AWESOME", name: "Font Awesome Free", short: "FA Free", kind: "platform",
    attribution: true, shareAlike: false, commercial: "yes",
    url: "https://fontawesome.com/license/free",
    summary: "Iconos CC BY 4.0, fuentes SIL OFL 1.1 y código MIT. Conserva la atribución en los iconos.",
  },
  "PEXELS": {
    id: "PEXELS", name: "Pexels License", short: "Pexels", kind: "platform",
    attribution: false, shareAlike: false, commercial: "yes",
    url: "https://www.pexels.com/license/",
    summary: "Fotos y vídeos para uso comercial sin atribución. No revender ni redistribuir como stock.",
  },
  "UNSPLASH": {
    id: "UNSPLASH", name: "Unsplash License", short: "Unsplash", kind: "platform",
    attribution: false, shareAlike: false, commercial: "yes",
    url: "https://unsplash.com/license",
    summary: "Uso comercial sin atribución. No crear un servicio de stock competidor con las fotos.",
  },
  "PIXABAY": {
    id: "PIXABAY", name: "Pixabay Content License", short: "Pixabay", kind: "platform",
    attribution: false, shareAlike: false, commercial: "yes",
    url: "https://pixabay.com/service/license-summary/",
    summary: "Contenido para uso comercial sin atribución, con límites de redistribución.",
  },
  "MIXKIT": {
    id: "MIXKIT", name: "Mixkit License", short: "Mixkit", kind: "platform",
    attribution: false, shareAlike: false, commercial: "yes",
    url: "https://mixkit.co/license/",
    summary: "Clips, música y plantillas para proyectos personales y comerciales. No redistribuir el archivo aislado.",
  },
  "COVERR": {
    id: "COVERR", name: "Coverr License", short: "Coverr", kind: "platform",
    attribution: false, shareAlike: false, commercial: "yes",
    url: "https://coverr.co/license",
    summary: "Vídeo de archivo para uso personal y comercial sin atribución. No revender como stock.",
  },
  "CYMATICS": {
    id: "CYMATICS", name: "Cymatics Free License", short: "Cymatics", kind: "platform",
    attribution: false, shareAlike: false, commercial: "yes",
    url: "https://cymatics.fm/pages/license",
    summary: "Samples libres de regalías para tus producciones. Prohibida su redistribución o reventa como pack.",
  },
  "IWLTBAP": {
    id: "IWLTBAP", name: "IWLTBAP Free License", short: "IWLTBAP", kind: "platform",
    attribution: false, shareAlike: false, commercial: "yes",
    url: "https://luts.iwltbap.com/license/",
    summary: "LUTs para proyectos personales y comerciales. No revender ni redistribuir como pack propio.",
  },
  "ITF-FFL": {
    id: "ITF-FFL", name: "ITF Free Font License", short: "ITF FFL", kind: "platform",
    attribution: false, shareAlike: false, commercial: "yes",
    url: "https://www.fontshare.com/licenses/itf-ffl",
    summary: "Fuentes de Fontshare para uso personal y comercial. No revender ni redistribuir sin permiso.",
  },
  "AGPL-3.0": {
    id: "AGPL-3.0", name: "GNU AGPL 3.0", short: "AGPL-3", kind: "copyleft",
    attribution: true, shareAlike: true, commercial: "yes",
    url: "https://www.gnu.org/licenses/agpl-3.0.html",
    summary: "Copyleft fuerte con obligación de compartir el código también cuando el software se usa como servicio en red.",
  },
  "FREEPIK": {
    id: "FREEPIK", name: "Freepik License", short: "Freepik", kind: "platform",
    attribution: true, shareAlike: false, commercial: "check",
    url: "https://www.freepik.com/legal/terms-of-use",
    summary: "Contenido de plataforma con atribución o plan de pago. Requiere cuenta y revisar la licencia de cada archivo antes de usarlo.",
  },
  "BLACKMAGIC": {
    id: "BLACKMAGIC", name: "Blackmagic Free Edition", short: "Blackmagic", kind: "freeware",
    attribution: false, shareAlike: false, commercial: "check",
    url: "https://www.blackmagicdesign.com/company/legal",
    summary: "Edición de uso personal de DaVinci Resolve. El código no es abierto; revisa el EULA para usos comerciales y funciones de pago.",
  },
  "TRACKTION": {
    id: "TRACKTION", name: "Tracktion Free License", short: "Tracktion", kind: "freeware",
    attribution: false, shareAlike: false, commercial: "check",
    url: "https://www.tracktion.com/products/waveform-free",
    summary: "DAW propietaria con edición de uso personal. Requiere cuenta en Tracktion para descargar y activar; no es código abierto.",
  },
  "CAKEWALK": {
    id: "CAKEWALK", name: "Cakewalk Free License", short: "Cakewalk", kind: "freeware",
    attribution: false, shareAlike: false, commercial: "check",
    url: "https://www.cakewalk.com/",
    summary: "DAW propietaria de BandLab para Windows. Requiere cuenta y revisar los términos de uso comercial.",
  },
  "REAPER": {
    id: "REAPER", name: "REAPER License", short: "REAPER", kind: "proprietary",
    attribution: false, shareAlike: false, commercial: "no",
    url: "https://www.reaper.fm/purchase.php",
    summary: "DAW propietaria con licencia de pago y periodo de evaluación. No es código abierto; revisa las condiciones de uso.",
  },
  "PROCREATE": {
    id: "PROCREATE", name: "Procreate License", short: "Procreate", kind: "proprietary",
    attribution: false, shareAlike: false, commercial: "check",
    url: "https://procreate.com/terms",
    summary: "Aplicación propietaria para iPadOS. Se compra en la tienda de Apple y no se redistribuye.",
  },
  "JETBRAINS": {
    id: "JETBRAINS", name: "JetBrains License", short: "JetBrains", kind: "proprietary",
    attribution: false, shareAlike: false, commercial: "check",
    url: "https://www.jetbrains.com/legal/docs/toolbox/license.html",
    summary: "IDEs propietarios con ediciones comunitarias gratuitas y licencias de pago. Los plugins abiertos conservan su propia licencia.",
  },
  "MANGO-STREET": {
    id: "MANGO-STREET", name: "Mango Street Terms", short: "Mango Street", kind: "personal",
    attribution: true, shareAlike: false, commercial: "check",
    url: "https://mangostreetlab.com/terms",
    summary: "Recursos educativos y presets del sitio. Uso personal; requiere cuenta y no permite redistribuirlos como propios.",
  },
  "SYNTH1": {
    id: "SYNTH1", name: "Synth1 Freeware License", short: "Synth1", kind: "freeware",
    attribution: true, shareAlike: false, commercial: "yes",
    url: "https://www.geocities.jp/daichi1969/softsynth/",
    summary: "Sintetizador freeware para Windows. Puedes usarlo en tus producciones; no redistribuyas el instalador como si fuera tuyo.",
  },
  "TAL": {
    id: "TAL", name: "TAL Freeware License", short: "TAL", kind: "freeware",
    attribution: true, shareAlike: false, commercial: "yes",
    url: "https://tal-software.com/",
    summary: "Plugins freeware de TAL para Windows y macOS. Uso musical libre; la redistribución del binario requiere permiso.",
  },
  "GRAPHICSGALE": {
    id: "GRAPHICSGALE", name: "GraphicsGale Freeware", short: "GraphicsGale", kind: "freeware",
    attribution: false, shareAlike: false, commercial: "check",
    url: "https://graphicsgale.com/us/",
    summary: "Editor de píxeles freeware para Windows, sin mantenimiento reciente. No es código abierto.",
  },
  "PAINTNET": {
    id: "PAINTNET", name: "Paint.NET License", short: "Paint.NET", kind: "freeware",
    attribution: false, shareAlike: false, commercial: "check",
    url: "https://www.getpaint.net/license.html",
    summary: "Editor de imágenes freeware para Windows. El código se publica aparte con su propia licencia; revisa ambas.",
  },
  "SKETCHUP": {
    id: "SKETCHUP", name: "SketchUp Make 2017 License", short: "SketchUp", kind: "proprietary",
    attribution: false, shareAlike: false, commercial: "no",
    url: "https://www.sketchup.com/license",
    summary: "Versión legacy de uso personal, sin soporte ni actualizaciones. No es código abierto ni se redistribuye.",
  },
  "ASEPRITE": {
    id: "ASEPRITE", name: "Aseprite EULA", short: "Aseprite", kind: "proprietary",
    attribution: false, shareAlike: false, commercial: "check",
    url: "https://www.aseprite.org/license/",
    summary: "Editor de píxeles con código disponible bajo EULA. Los binarios oficiales son de pago; no es una licencia abierta.",
  },
  "RESOLVE-STORE": {
    id: "RESOLVE-STORE", name: "Resolve Store Terms", short: "Resolve Store", kind: "platform",
    attribution: true, shareAlike: false, commercial: "check",
    url: "https://www.blackmagicdesign.com/products/davinciresolve",
    summary: "Marketplace de plantillas y recursos para DaVinci Resolve. Cada producto define su licencia; revisa los términos antes de usarlo.",
  },
  "SQ8L": {
    id: "SQ8L", name: "SQ8L Freeware", short: "SQ8L", kind: "freeware",
    attribution: true, shareAlike: false, commercial: "check",
    url: "https://www.kvraudio.com/product/sq8l-by-siegfried-kullmann",
    summary: "Plugin freeware de 32 bits para Windows, sin mantenimiento reciente. Úsalo en producciones propias y no redistribuyas el instalador.",
  },
  "PROPRIETARY": {
    id: "PROPRIETARY", name: "Licencia propietaria", short: "Propietaria", kind: "proprietary",
    attribution: false, shareAlike: false, commercial: "check",
    url: "https://opensource.org/osd",
    summary: "Software o servicio cerrado. Se enlaza a la fuente oficial; revisa sus términos antes de usarlo en un proyecto.",
  },
  "CUSTOM": {
    id: "CUSTOM", name: "Licencia del autor", short: "A medida", kind: "custom",
    attribution: true, shareAlike: false, commercial: "check",
    url: "#licencias",
    summary: "Términos propios del autor. Revisa el enlace de la ficha antes de reutilizar.",
  },
};

export function licenseMeta(id: string): LicenseMeta {
  return (
    licenses[id] ?? {
      id,
      name: id || "Sin licencia",
      short: id || "—",
      kind: "custom",
      attribution: true,
      shareAlike: false,
      commercial: "check",
      url: "#licencias",
      summary: "Consulta la ficha del recurso y la licencia original.",
    }
  );
}

export const licenseKindLabel: Record<LicenseKind, string> = {
  public: "Dominio público",
  permissive: "Permisiva",
  copyleft: "Copyleft",
  platform: "Plataforma",
  freeware: "Edición de uso personal",
  personal: "Uso personal",
  proprietary: "Propietaria",
  custom: "A medida",
};

export const licenseKindDescription: Record<LicenseKind, string> = {
  public: "Sin copyright conocido. Se puede usar, adaptar y redistribuir sin permiso.",
  permissive: "Permite uso, modificación y redistribución conservando el aviso de autoría.",
  copyleft: "Permite usar y modificar, pero los derivados mantienen la misma licencia.",
  platform: "Términos del sitio de origen. Requiere cuenta o atribución y limita la redistribución.",
  freeware: "Software propietario de uso personal. No es código abierto y puede pedir cuenta o activación.",
  personal: "Uso personal del recurso. No permite redistribuirlo ni venderlo como propio.",
  proprietary: "Software o recurso cerrado. Se enlaza a la fuente oficial y no se redistribuye.",
  custom: "Términos propios del autor. Hay que leer la licencia original antes de reutilizar.",
};
