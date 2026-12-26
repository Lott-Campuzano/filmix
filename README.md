<div align="center">

# FLMX (`filmix`)

**An open-licensed archive of 1,000+ curated fonts, video, audio, design, and code resources for creatives and engineers.**

[![Live Archive](https://img.shields.io/badge/Live%20Archive-GitHub%20Pages-2563EB?style=flat-square&logo=githubpages&logoColor=white)](https://lott-campuzano.github.io/filmix/)
[![Astro](https://img.shields.io/badge/Astro-7.4-BC52EE?style=flat-square&logo=astro&logoColor=white)](https://astro.build/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.3-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![QA](https://img.shields.io/badge/QA-Behemoth%2013%20Domains-16a34a?style=flat-square)](https://github.com/Lott-Campuzano/behemoth)
[![License](https://img.shields.io/badge/License-MIT-22c55e?style=flat-square)](LICENSE)

**English** · [Español](docs/README.es.md) · [Asset Spec](docs/ASSET-SPEC.md) · [Contributing](CONTRIBUTING.md)

</div>

---

## Overview

**FLMX** curates typography, video, audio, color, textures, design tools, stock media, code, and extensions. Every entry answers three core questions: **who made it**, **where it comes from**, and **what its license permits**. External resources always link to their official source — no third-party binaries are redistributed.

- **Live static site:** [lott-campuzano.github.io/filmix](https://lott-campuzano.github.io/filmix/)
- **1,000+ verified open-licensed entries** in `src/data/catalog.json` (public domain, permissive, or copyleft only — no freeware or gated accounts).
- **Daily discovery pipeline:** Automated scanning of GitHub, npm, and Open VSX feeds a human-reviewed inbox (`tools/inbox/`). Nothing publishes without manual verification.
- **Zero tracking:** No mandatory backend, no cookies, no analytics; community requests open directly as public GitHub Issues.
- **Self-hosted typography:** **Inter** and **JetBrains Mono** (SIL OFL 1.1).

## Tech Stack

| Layer | Implementation |
| --- | --- |
| Framework | Astro 7.4 (static output) |
| Styling | Tailwind CSS 4.3 via `@tailwindcss/vite` |
| Client JS | Vanilla `public/site.js` (zero islands, zero client frameworks) |
| Data Source | `src/data/catalog.json` + `src/data/font-sources.json` |
| QA & E2E | Behemoth 13-domain ISO QA + Playwright (`1440 / 768 / 375` + WCAG/APCA) |
| Deployment | GitHub Actions → GitHub Pages |

## Commands

```bash
npm install
npm run dev              # http://localhost:4321/filmix/
npm run validate         # validate schema, open licenses, and local assets
npm run discover         # daily candidate discovery (requires GITHUB_TOKEN)
npm run check:links      # verify upstream official URLs
npm run build            # validate and generate static dist/
npm run preview          # preview dist/ locally
npm run check:types      # astro check
npm run test:unit        # 16 unit tests (catalog, licenses, security)
npm run qa               # 13-domain ISO/IEC 25010 & 27001 QA suite (96 checks)
npm run behemoth:qa      # build + vendored Behemoth QA
npm run test:e2e         # Playwright responsive + WCAG/APCA contrast checks
npm test                 # full CI gate (matches test-gate.yml)
```

## Project Structure

```text
data/license-grants.json    # Public registry of explicit creator permissions
public/
  assets/                   # First-party assets, samples, and self-hosted fonts
  site.js                   # Client-side filtering, kit builder, theme & requests
src/
  components/               # Header, footer, cards, previews, dialogs
  data/catalog.json         # Single source of truth for all catalog items
  data/font-sources.json    # 99 curated typography directories (/fuentes)
  lib/                      # Catalog helpers, license registry, path utils
  pages/                    # Home, catalog, item pages, fonts, changelog, requests
tools/
  validate.mjs              # Schema & open-license validator
  discover-daily.mjs        # Daily GitHub / npm / Open VSX discovery job
  check-links.mjs           # Upstream link checker
  behemoth/                 # Vendored Behemoth QA runner
scripts/                    # Unit tests & 13-domain ISO QA suite
tests/e2e/                  # Playwright accessibility, contrast & UI tests
```

## Accepted Open Licenses

Only genuine open licenses are accepted into the catalog: **CC0**, Public Domain, **CC BY**, **CC BY-SA**, **MIT**, **ISC**, **0BSD**, **Apache**, **BSD**, **GPL**, **LGPL**, **MPL**, **AGPL**, **EPL**, **EUPL**, **OFL**, **Zlib**, **BSL**, and **Unlicense**. Full schema rules live in [`docs/ASSET-SPEC.md`](docs/ASSET-SPEC.md).

## License

Code licensed under [MIT](LICENSE); first-party assets governed by [LICENSE-ASSETS](LICENSE-ASSETS).
