#!/usr/bin/env python3
"""Build compact, locally served map-click place tiles from the GeoNames dump.

Usage:
  python3 scripts/build-geonames-places.py /path/to/allCountries.zip /path/to/countryInfo.txt /path/to/alternateNamesV2.zip

GeoNames data is CC BY 4.0. The generated files retain a source/attribution manifest.
"""
from __future__ import annotations

import gzip
import json
import shutil
import sys
import tempfile
import zipfile
from collections import OrderedDict
from pathlib import Path

LAT_TILE_DEGREES = 2
LON_TILE_DEGREES = 2
EXCLUDED_CODES = {"PPLX", "PPLH", "PPLQ", "PPLW", "PPLCH"}
CORE_CODES = {"PPLC", "PPLA", "PPLA2", "PPLA3", "PPLA4"}
OPEN_WRITER_LIMIT = 128


def country_names(path: Path) -> dict[str, str]:
    names: dict[str, str] = {}
    with path.open(encoding="utf-8") as source:
        for line in source:
            if not line or line.startswith("#"):
                continue
            fields = line.rstrip("\n").split("\t")
            if len(fields) > 4 and len(fields[0]) == 2:
                names[fields[0]] = fields[4]
    return names


def german_alternate_names(path: Path) -> dict[int, tuple[int, str]]:
    """Select one current German name for each GeoNames record when available."""
    names: dict[int, tuple[int, str]] = {}
    with zipfile.ZipFile(path) as archive:
        member = next((name for name in archive.namelist() if name.endswith("alternateNamesV2.txt")), None)
        if member is None:
            raise RuntimeError("The alternate-name archive does not contain alternateNamesV2.txt.")
        with archive.open(member) as source:
            for line_number, raw_line in enumerate(source, start=1):
                fields = raw_line.decode("utf-8").rstrip("\n").split("\t")
                if len(fields) < 8:
                    continue
                language = fields[2].lower()
                if language not in {"de", "deu", "ger"} and not language.startswith("de-"):
                    continue
                if fields[7] == "1":
                    continue
                try:
                    geoname_id = int(fields[1])
                except ValueError:
                    continue
                name = fields[3].strip()
                if not name:
                    continue
                preferred = fields[4] == "1"
                short_or_colloquial = fields[5] == "1" or fields[6] == "1"
                language_preference = 1 if language == "de" else 0
                score = (int(preferred) * 10) + (int(not short_or_colloquial) * 2) + language_preference
                previous = names.get(geoname_id)
                if previous is None or score > previous[0]:
                    names[geoname_id] = (score, name)
                if line_number % 2_000_000 == 0:
                    print(f"Scanned {line_number:,} alternate names; selected {len(names):,} German names", flush=True)
    return names


def tile_key(latitude: float, longitude: float) -> str:
    lat_index = min(89, max(0, int((latitude + 90) // LAT_TILE_DEGREES)))
    lon_index = min(179, max(0, int((longitude + 180) // LON_TILE_DEGREES)))
    return f"{lat_index:02d}_{lon_index:03d}"


def main() -> None:
    if len(sys.argv) != 4:
        raise SystemExit(__doc__)
    archive = Path(sys.argv[1]).resolve()
    country_info = Path(sys.argv[2]).resolve()
    alternate_names_archive = Path(sys.argv[3]).resolve()
    project = Path(__file__).resolve().parents[1]
    output_dir = project / "public" / "place-tiles"
    countries = country_names(country_info)
    countries_de = json.loads((project / "scripts" / "country-names-de.json").read_text(encoding="utf-8"))
    german_names = german_alternate_names(alternate_names_archive)

    if output_dir.exists():
        shutil.rmtree(output_dir)
    output_dir.mkdir(parents=True)

    counts: dict[str, int] = {}
    writers: OrderedDict[str, object] = OrderedDict()
    core_count = 0
    german_name_count = 0

    with tempfile.TemporaryDirectory(prefix="geonames-tiles-") as temp_name:
        temp_dir = Path(temp_name)
        core_path = temp_dir / "cities-core.ndjson"
        with core_path.open("wb") as core_writer:
            with zipfile.ZipFile(archive) as source_zip:
                member = next((name for name in source_zip.namelist() if name.endswith(".txt")), None)
                if member is None:
                    raise RuntimeError("The GeoNames archive does not contain a tab-delimited text file.")
                with source_zip.open(member) as source:
                    for line_number, raw_line in enumerate(source, start=1):
                        fields = raw_line.decode("utf-8").rstrip("\n").split("\t")
                        if len(fields) < 19 or fields[6] != "P" or fields[7] in EXCLUDED_CODES:
                            continue
                        try:
                            geoname_id = int(fields[0])
                            latitude = float(fields[4])
                            longitude = float(fields[5])
                            population = max(0, int(fields[14] or 0))
                        except ValueError:
                            continue
                        if not (-90 <= latitude <= 90 and -180 <= longitude <= 180):
                            continue
                        country_code = fields[8]
                        name = german_names.get(geoname_id, (0, fields[1] or fields[2]))[1]
                        if not name:
                            continue
                        if geoname_id in german_names:
                            german_name_count += 1
                        record = [
                            round(latitude, 5),
                            round(longitude, 5),
                            name,
                            country_code,
                            countries_de.get(country_code, countries.get(country_code, country_code)),
                            population,
                            fields[7],
                        ]
                        if population >= 10000 or fields[7] in CORE_CODES:
                            core_writer.write(
                                json.dumps(record, ensure_ascii=False, separators=(",", ":")).encode("utf-8") + b"\n"
                            )
                            core_count += 1
                        key = tile_key(latitude, longitude)
                        writer = writers.pop(key, None)
                        if writer is None:
                            writer = (temp_dir / f"{key}.ndjson").open("ab")
                        writers[key] = writer
                        if len(writers) > OPEN_WRITER_LIMIT:
                            _, evicted = writers.popitem(last=False)
                            evicted.close()
                        writer.write(json.dumps(record, ensure_ascii=False, separators=(",", ":")).encode("utf-8") + b"\n")
                        counts[key] = counts.get(key, 0) + 1
                        if line_number % 1_000_000 == 0:
                            print(f"Scanned {line_number:,} records; indexed {sum(counts.values()):,} populated places", flush=True)
        for writer in writers.values():
            writer.close()

        for key in sorted(counts):
            source = temp_dir / f"{key}.ndjson"
            target = output_dir / f"{key}.json.gz"
            with source.open("rb") as inp, target.open("wb") as raw_out:
                with gzip.GzipFile(fileobj=raw_out, mode="wb", compresslevel=6, mtime=0) as out:
                    out.write(b'{"v":1,"places":[')
                    first = True
                    for record in inp:
                        if not first:
                            out.write(b",")
                        out.write(record.rstrip(b"\n"))
                        first = False
                    out.write(b"]}")
            source.unlink()

        with core_path.open("rb") as inp, (output_dir / "cities-core.json.gz").open("wb") as raw_out:
            with gzip.GzipFile(fileobj=raw_out, mode="wb", compresslevel=6, mtime=0) as out:
                out.write(b'{"v":1,"places":[')
                first = True
                for record in inp:
                    if not first:
                        out.write(b",")
                    out.write(record.rstrip(b"\n"))
                    first = False
                out.write(b"]}")

    manifest = {
        "source": "GeoNames allCountries extract",
        "license": "Creative Commons Attribution 4.0 (CC BY 4.0)",
        "attribution": "GeoNames (https://www.geonames.org/)",
        "source_download": "https://download.geonames.org/export/dump/allCountries.zip",
        "alternate_name_source": "GeoNames alternateNamesV2.zip (current German variants; preferred names ranked first)",
        "country_name_source": "Unicode CLDR German territory names",
        "created_utc": __import__("datetime").datetime.now(__import__("datetime").timezone.utc).isoformat(timespec="seconds"),
        "tile_size_degrees": {"latitude": LAT_TILE_DEGREES, "longitude": LON_TILE_DEGREES},
        "feature_class": "P (populated places); excludes historical, destroyed, and neighborhood features",
        "records": sum(counts.values()),
        "records_with_german_place_names": german_name_count,
        "non_empty_tiles": len(counts),
        "core_city_records": core_count,
    }
    (output_dir / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    size = sum(path.stat().st_size for path in output_dir.iterdir() if path.is_file())
    print(f"Wrote {manifest['records']:,} places in {manifest['non_empty_tiles']:,} non-empty tiles ({size / 1_000_000:.1f} MB compressed).")


if __name__ == "__main__":
    main()
