# Klimascope

A German-language interactive climate atlas with a MapLibre world map, offline place lookup, and monthly climate diagrams for the 1991–2020 reference period. The website display name remains **Klimascope**; the repository/package slug is **`klimascope`**.

## Run locally

Requires Node.js 22 and npm.

```sh
npm ci
npm run dev
```

The normal build remains available with `npm run build`.

## Offline place data

The bundled GeoNames place index is documented in [PLACE-DATA.md](PLACE-DATA.md), including its source and license.
