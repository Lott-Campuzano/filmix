<div align="center">

# FLMX (`filmix`)

**1,000+ actually open-licensed resources for creatives and engineers. No "free if you give us your email and credit card" nonsense.**

[![Live Archive](https://img.shields.io/badge/Live%20Archive-GitHub%20Pages-2563EB?style=flat-square&logo=githubpages&logoColor=white)](https://lott-campuzano.github.io/filmix/)
[![Astro](https://img.shields.io/badge/Astro-7.4-BC52EE?style=flat-square&logo=astro&logoColor=white)](https://astro.build/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.3-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![QA](https://img.shields.io/badge/QA-Behemoth%2013%20Domains-16a34a?style=flat-square)](https://github.com/Lott-Campuzano/behemoth)
[![License](https://img.shields.io/badge/License-MIT-22c55e?style=flat-square)](LICENSE)

**English** · [Español](docs/README.es.md) · [Asset Spec](docs/ASSET-SPEC.md) · [Contributing](CONTRIBUTING.md)

</div>

---

## What is FLMX?

Finding genuinely free creative assets shouldn't feel like dodging pop-ups on a 2009 torrent site. **FLMX** collects fonts, video, audio, color tools, textures, design kits, stock media, code, and extensions where every single card answers three things: **who made it**, **where it came from**, and **what the license actually lets you do**. External resources link straight to their official source; nothing gets re-hosted or repackaged behind anyone's back.

- **Live site:** [lott-campuzano.github.io/filmix](https://lott-campuzano.github.io/filmix/)
- **1,000+ entries** in `src/data/catalog.json`, strictly open licenses only (public domain, permissive, or copyleft).
- **Daily discovery queue:** A daily job scans GitHub, npm, and Open VSX and drops candidates into `tools/inbox/`. Nothing goes live until a human checks it.
- **No trackers, no cookies, no required backend.** Resource requests just open as GitHub Issues or copyable text.
- **Self-hosted fonts:** Inter and JetBrains Mono (SIL OFL 1.1).

## Under the hood

| Piece | What's running |
| --- | --- |
| Framework | Astro 7.4 (static output) |
| Styling | Tailwind CSS 4.3 with `@tailwindcss/vite` |
| Client JS | Plain `public/site.js` (no islands, no client framework bloat) |
| Data | `src/data/catalog.json` + `src/data/font-sources.json` |
| QA & E2E | Vendored Behemoth (13 ISO domains) + Playwright (`1440 / 768 / 375` + WCAG/APCA) |
| Hosting | GitHub Actions → GitHub Pages |

## Commands

```bash
npm install
npm run dev              # http://localhost:4321/filmix/
npm run validate         # check schema, open licenses, and local files
npm run discover         # daily candidate scan (needs GITHUB_TOKEN)
npm run check:links      # check if upstream links are still alive
npm run build            # validate and build dist/
npm run preview          # preview dist/ locally
npm run check:types      # astro check
npm run test:unit        # 16 unit tests (catalog, licenses, security)
npm run qa               # 13-domain ISO/IEC 25010 & 27001 QA suite (96 checks)
npm run behemoth:qa      # build + Behemoth QA run
npm run test:e2e         # Playwright responsive + WCAG/APCA checks
npm test                 # full CI gate (same as test-gate.yml)
```

## Project map

```text
data/license-grants.json    # Public log of explicit creator permissions
public/
  assets/                   # First-party assets, samples, self-hosted fonts
  site.js                   # Filters, kit builder, theme toggle, requests
src/
  components/               # Header, footer, cards, previews, dialogs
  data/catalog.json         # Source of truth for all catalog items
  data/font-sources.json    # 99 font directories (/fuentes)
  lib/                      # Catalog helpers, license list, path helpers
  pages/                    # Home, catalog, item pages, fonts, changelog, requests
tools/
  validate.mjs              # Schema & license validator
  discover-daily.mjs        # Daily GitHub / npm / Open VSX scan
  check-links.mjs           # Upstream link checker
  behemoth/                 # Vendored Behemoth QA runner
scripts/                    # Unit tests & 13-domain ISO QA suite
tests/e2e/                  # Playwright accessibility, contrast & UI tests
```

## License policy

Only real open licenses make the cut: **CC0**, Public Domain, **CC BY**, **CC BY-SA**, **MIT**, **ISC**, **0BSD**, **Apache**, **BSD**, **GPL**, **LGPL**, **MPL**, **AGPL**, **EPL**, **EUPL**, **OFL**, **Zlib**, **BSL**, and **Unlicense**. "Personal use only" or mandatory-account freeware gets rejected. Full rules live in [`docs/ASSET-SPEC.md`](docs/ASSET-SPEC.md).

## License

Code is [MIT](LICENSE); first-party assets are under [LICENSE-ASSETS](LICENSE-ASSETS).
