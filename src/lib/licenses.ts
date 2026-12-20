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
  "AGPL-3.0": {
    id: "AGPL-3.0", name: "GNU AGPL 3.0", short: "AGPL-3", kind: "copyleft",
    attribution: true, shareAlike: true, commercial: "yes",
    url: "https://www.gnu.org/licenses/agpl-3.0.html",
    summary: "Copyleft fuerte con obligación de compartir el código también cuando el software se usa como servicio en red.",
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
