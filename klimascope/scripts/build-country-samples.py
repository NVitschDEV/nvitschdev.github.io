#!/usr/bin/env python3
"""Build a compact country catalog and area-weighted climate sampling grid.

Input: Natural Earth Admin 0 countries, 1:50m GeoJSON.
Output: src/lib/country-catalog.json and src/lib/country-samples.json.

The deterministic sampling method assigns up to 24 climate coordinates to each
country, distributed across its largest boundary components. Each coordinate
carries the area weight of its component divided by that component's sample
count, so small islands do not receive the same statistical weight as a large
mainland. The resulting averages are approximate area means, not station data.
"""

from __future__ import annotations

import hashlib
import json
import math
import urllib.request
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
LIB = ROOT / "src" / "lib"
SOURCE_URL = (
    "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/"
    "master/geojson/ne_50m_admin_0_countries.geojson"
)
MAX_SAMPLES = 24
EARTH_RADIUS_KM = 6371.0088


def halton(index: int, base: int) -> float:
    fraction = 1.0
    result = 0.0
    while index:
        fraction /= base
        result += fraction * (index % base)
        index //= base
    return result


def point_in_ring(point: tuple[float, float], ring: list[list[float]]) -> bool:
    x, y = point
    inside = False
    previous = len(ring) - 1
    for current in range(len(ring)):
        x1, y1 = ring[current][:2]
        x2, y2 = ring[previous][:2]
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            inside = not inside
        previous = current
    return inside


def point_in_polygon(point: tuple[float, float], polygon: list[list[list[float]]]) -> bool:
    return bool(polygon) and point_in_ring(point, polygon[0]) and not any(
        point_in_ring(point, hole) for hole in polygon[1:]
    )


def spherical_ring_area(ring: list[list[float]]) -> float:
    """Approximate spherical ring area using the Chamberlain-Duquette formula."""
    if len(ring) < 3:
        return 0.0
    total = 0.0
    for index, point in enumerate(ring):
        next_point = ring[(index + 1) % len(ring)]
        lon1, lat1 = map(math.radians, point[:2])
        lon2, lat2 = map(math.radians, next_point[:2])
        longitude_delta = lon2 - lon1
        if longitude_delta > math.pi:
            longitude_delta -= 2 * math.pi
        elif longitude_delta < -math.pi:
            longitude_delta += 2 * math.pi
        total += longitude_delta * (2 + math.sin(lat1) + math.sin(lat2))
    return abs(total) * EARTH_RADIUS_KM**2 / 2


def spherical_polygon_area(polygon: list[list[list[float]]]) -> float:
    if not polygon:
        return 0.0
    return max(0.0, spherical_ring_area(polygon[0]) - sum(spherical_ring_area(hole) for hole in polygon[1:]))


def polygon_sample(
    polygon: list[list[list[float]]],
    code: str,
    polygon_index: int,
    sample_index: int,
) -> tuple[float, float] | None:
    exterior = polygon[0] if polygon else []
    if len(exterior) < 3:
        return None
    longitudes = [point[0] for point in exterior]
    latitudes = [point[1] for point in exterior]
    min_lon, max_lon = min(longitudes), max(longitudes)
    min_lat, max_lat = max(-89.9, min(latitudes)), min(89.9, max(latitudes))
    if min_lat > max_lat:
        return None
    sin_min = math.sin(math.radians(min_lat))
    sin_max = math.sin(math.radians(max_lat))
    seed = int(hashlib.sha1(f"{code}:{polygon_index}".encode()).hexdigest()[:8], 16) % 100_000
    for attempt in range(1, 250_001):
        sequence_index = seed + sample_index * 250_001 + attempt
        longitude = min_lon + (max_lon - min_lon) * halton(sequence_index, 2)
        sin_latitude = sin_min + (sin_max - sin_min) * halton(sequence_index, 3)
        latitude = math.degrees(math.asin(max(-1.0, min(1.0, sin_latitude))))
        if point_in_polygon((longitude, latitude), polygon):
            return round(latitude, 4), round(longitude, 4)
    return None


def clean_text(value: Any) -> str | None:
    if not isinstance(value, str):
        return None
    value = value.strip()
    return value if value and value != "-99" else None


def build(source: dict[str, Any]) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    catalog: list[dict[str, Any]] = []
    samples_data: list[dict[str, Any]] = []
    seen_codes: set[str] = set()

    for feature in source["features"]:
        properties = feature["properties"]
        code = clean_text(properties.get("ISO_A2_EH"))
        if not code or len(code) != 2 or not code.isalpha() or code == "AQ" or code in seen_codes:
            continue
        seen_codes.add(code)

        geometry = feature["geometry"]
        if geometry["type"] == "Polygon":
            polygons = [geometry["coordinates"]]
        elif geometry["type"] == "MultiPolygon":
            polygons = geometry["coordinates"]
        else:
            continue

        components = [
            (index, polygon, spherical_polygon_area(polygon))
            for index, polygon in enumerate(polygons)
        ]
        components = [component for component in components if component[2] > 0]
        if not components:
            continue
        components.sort(key=lambda component: component[2], reverse=True)
        selected = components[:MAX_SAMPLES]

        # Reserve one sample per selected boundary component; assign the rest
        # proportionally to area for a useful estimate on large countries.
        allocation = {index: 1 for index, _, _ in selected}
        remaining = MAX_SAMPLES - len(selected)
        total_area = sum(area for _, _, area in selected)
        if remaining > 0 and total_area > 0:
            quotas = [(index, (area / total_area) * remaining) for index, _, area in selected]
            for index, quota in quotas:
                allocation[index] += math.floor(quota)
            leftover = MAX_SAMPLES - sum(allocation.values())
            for index, _, _ in sorted(
                selected,
                key=lambda item: (-(item[2] / total_area * remaining % 1), -item[2]),
            )[:leftover]:
                allocation[index] += 1

        country_samples: list[list[float]] = []
        for polygon_index, polygon, area in selected:
            count = allocation[polygon_index]
            weight = area / count
            accepted = 0
            for sample_index in range(count):
                point = polygon_sample(polygon, code, polygon_index, sample_index)
                if point is None:
                    continue
                country_samples.append([point[0], point[1], weight])
                accepted += 1
            if accepted < count:
                # Keep total component weight correct if an exceptionally thin
                # component yielded fewer distinct valid sample points.
                for point in country_samples[-accepted:] if accepted else []:
                    point[2] = area / max(accepted, 1)

        if not country_samples:
            continue
        total_weight = sum(sample[2] for sample in country_samples)
        if total_weight <= 0:
            continue
        for sample in country_samples:
            sample[2] = round(sample[2] / total_weight, 10)

        english_name = clean_text(properties.get("NAME_EN")) or clean_text(properties.get("ADMIN")) or code
        german_name = clean_text(properties.get("NAME_DE")) or clean_text(properties.get("ADMIN")) or code
        aliases: list[str] = []
        for key in ("ADMIN", "NAME", "NAME_EN", "NAME_LONG", "FORMAL_EN", "BRK_NAME", "ABBREV"):
            alias = clean_text(properties.get(key))
            if alias and alias not in (english_name, german_name) and alias not in aliases:
                aliases.append(alias)
        alternate_names = clean_text(properties.get("NAME_ALT"))
        if alternate_names:
            for alias in alternate_names.split("|"):
                alias = alias.strip()
                if alias and alias not in (english_name, german_name) and alias not in aliases:
                    aliases.append(alias)

        catalog.append(
            {
                "code": code,
                "a3": clean_text(properties.get("ADM0_A3")),
                "en": english_name,
                "de": german_name,
                "aliases": aliases,
                "sampleCount": len(country_samples),
                "latitude": round(
                    sum(sample[0] * sample[2] for sample in country_samples), 4
                ),
                "longitude": round(
                    sum(sample[1] * sample[2] for sample in country_samples), 4
                ),
            }
        )
        samples_data.append({"code": code, "samples": country_samples})

    return catalog, samples_data


def main() -> None:
    LIB.mkdir(parents=True, exist_ok=True)
    with urllib.request.urlopen(SOURCE_URL, timeout=60) as response:
        source = json.load(response)
    catalog, samples = build(source)
    (LIB / "country-catalog.json").write_text(
        json.dumps(catalog, separators=(",", ":"), ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    (LIB / "country-samples.json").write_text(
        json.dumps(samples, separators=(",", ":")) + "\n",
        encoding="utf-8",
    )
    print(f"Wrote {len(catalog)} countries and {sum(c['sampleCount'] for c in catalog)} sample points.")


if __name__ == "__main__":
    main()
