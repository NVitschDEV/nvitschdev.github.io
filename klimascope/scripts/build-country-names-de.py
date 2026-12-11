#!/usr/bin/env python3
"""Generate a two-letter ISO country-code to German-name JSON map from Babel/CLDR."""

from __future__ import annotations

import json
import re
from pathlib import Path

from babel import Locale


ROOT = Path(__file__).resolve().parents[1]
names = {
    code: name
    for code, name in Locale.parse("de").territories.items()
    if re.fullmatch(r"[A-Z]{2}", code) and isinstance(name, str)
}
output = ROOT / "scripts" / "country-names-de.json"
output.write_text(
    json.dumps(names, ensure_ascii=False, separators=(",", ":")) + "\n",
    encoding="utf-8",
)
print(f"Wrote {len(names)} German country and territory names to {output}")
