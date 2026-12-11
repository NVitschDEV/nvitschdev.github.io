# Offline city and village index

The map uses a locally served GeoNames snapshot for click-to-place resolution. It includes approximately five million populated-place records worldwide and avoids waiting for a remote reverse-geocoding request on normal city, town, and village clicks. When GeoNames provides a current German-language alternate name, that preferred variant is shown; historic, colloquial, and short variants are skipped. The country label uses the German territory name from Unicode CLDR. If a German place-name variant is not present, the current GeoNames name is retained rather than inventing a translation.

- **Source:** [GeoNames global extract](https://download.geonames.org/export/dump/allCountries.zip)
- **German place-name variants:** [GeoNames alternateNamesV2](https://download.geonames.org/export/dump/alternateNamesV2.zip)
- **German country names:** [Unicode CLDR](https://cldr.unicode.org/)
- **German map labels:** OpenFreeMap Positron vector style; OpenFreeMap/OpenMapTiles/OpenStreetMap attributions are displayed on the map.
- **Attribution:** [GeoNames](https://www.geonames.org/)
- **License:** [Creative Commons Attribution 4.0 (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/)
- **Generated files:** `public/place-tiles/` (preloaded city core and small geographic lookup tiles)
- **Tile size:** 2° latitude × 2° longitude
- **Builder:** `scripts/build-geonames-places.py`
- **German country-name generator:** `scripts/build-country-names-de.py` (Babel/CLDR; optional build-only dependency in `requirements-data.txt`)

To refresh the snapshot, download `allCountries.zip`, `countryInfo.txt`, and `alternateNamesV2.zip` from the GeoNames download directory, then run:

```bash
python3 -m pip install -r requirements-data.txt
python3 scripts/build-country-names-de.py
python3 scripts/build-geonames-places.py /path/to/allCountries.zip /path/to/countryInfo.txt /path/to/alternateNamesV2.zip
```

The GeoNames attribution is also shown in the application footer. Map-label and country-name data may not have a German translation for every feature; those place labels fall back to the source name. Place records are provided as-is by GeoNames; names, coordinates, and coverage may be incomplete or occasionally inaccurate.

## Unicode CLDR license notice

The generated German country-name table is derived from Unicode CLDR territory names. In accordance with the [Unicode License v3](https://www.unicode.org/license.txt), the required notice is reproduced here:

> Copyright © 1991–2026 Unicode, Inc.
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of data files and any associated documentation (the “Data Files”) or software and any associated documentation (the “Software”) to deal in the Data Files or Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, and/or sell copies of the Data Files or Software, and to permit persons to whom the Data Files or Software are furnished to do so, provided that either (a) this copyright and permission notice appear with all copies of the Data Files or Software, or (b) this copyright and permission notice appear in associated Documentation.
>
> THE DATA FILES AND SOFTWARE ARE PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF THIRD PARTY RIGHTS. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR HOLDERS INCLUDED IN THIS NOTICE BE LIABLE FOR ANY CLAIM, OR ANY SPECIAL INDIRECT OR CONSEQUENTIAL DAMAGES, OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THE DATA FILES OR SOFTWARE.
>
> Except as contained in this notice, the name of a copyright holder shall not be used in advertising or otherwise to promote the sale, use or other dealings in these Data Files or Software without prior written authorization of the copyright holder.

## Country catalog and climate samples

Country search labels and the generated area-weighted climate sample coordinates use [Natural Earth Admin 0 country boundaries, 1:50m](https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries-2/). The generator downloads the Natural Earth GeoJSON source and writes `src/lib/country-catalog.json` and `src/lib/country-samples.json`:

```bash
python3 scripts/build-country-samples.py
```

Each country has up to 24 deterministic points across its largest boundary components. Point weights are proportional to the area represented by each component, and are normalized per country. These samples produce an approximate area-wide model estimate, not a population-weighted statistic or station observation. Natural Earth data is in the public domain; consult the source page for details.

Country climate results currently use Open-Meteo ERA5-Land only. They are not Copernicus precomputed values. A future Copernicus country dataset must be generated separately from the [ERA5-Land monthly means](https://cds.climate.copernicus.eu/datasets/reanalysis-era5-land-monthly-means); downloading requires a CDS account, an API token, and acceptance of the dataset terms. Klimascope must not mix those results with Open-Meteo country estimates.
