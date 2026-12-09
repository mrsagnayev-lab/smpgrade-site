# Vendored third-party files (served from our own domain — no CDN, no visitor IP sent to third parties)

| Package | Version | Files | Licence |
|---|---|---|---|
| Apache ECharts | 5.5.1 (npm `echarts`, `dist/echarts.min.js`) | `echarts-5.5.1/` | Apache-2.0 — `LICENSE`, `NOTICE` |
| flag-icons | 7.2.3 (npm `flag-icons`) | `flag-icons-7.2.3/css/flag-icons.min.css`, `flags/4x3/*.svg` (only the 227 countries in `ref/countries.csv`) | MIT — `LICENSE` |
| Inter (variable) | @fontsource-variable/inter 5.1.0, latin + latin-ext | `../fonts/inter/*.woff2` | SIL Open Font License 1.1 — `../fonts/inter/OFL.txt` |

SHA-384 of `echarts.min.js` and `flag-icons.min.css` match the jsDelivr files used before (checked 25.11.2026).
To add a country flag: copy `flags/4x3/<iso2>.svg` from the same flag-icons 7.2.3 package.
