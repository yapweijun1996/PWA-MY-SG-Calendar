"""Regenerate tests/fixtures/solar-terms-jpl-1900-2100.csv.

Independent reference for the 24 solar terms: the instant the Sun's apparent ecliptic longitude
of date reaches each multiple of 15 degrees, from the NASA JPL DE440s ephemeris through the
Skyfield library (MIT). Needs `pip install skyfield numpy` and the file de440s.bsp from
https://naif.jpl.nasa.gov/pub/naif/generic_kernels/spk/planets/de440s.bsp
Usage: python scripts/make-solar-term-reference.py <path to de440s.bsp> <output csv>
"""
import sys
import numpy as np
from skyfield.api import Loader

bsp, out = sys.argv[1], sys.argv[2]
load = Loader(str(__import__('pathlib').Path(bsp).parent))
eph = load(__import__('pathlib').Path(bsp).name)
ts = load.timescale()
earth, sun = eph['earth'], eph['sun']

def lon_deg(tt_jd):
    t = ts.tt_jd(tt_jd)
    _, lon, _ = earth.at(t).observe(sun).apparent().ecliptic_latlon(epoch='date')
    return lon.degrees

rows = []
for year in range(1900, 2101):
    for i in range(24):
        L = (285 + 15 * i) % 360
        offset = L - 360 if L >= 285 else L
        # Same starting guess idea as the Rust code, then Newton steps on the true longitude.
        jd = np.array([2451545.0 + (year - 2000) * 365.2425 - 285 * 0 + 0.0])
        mar20 = ts.utc(year, 3, 20).tt
        jd = np.array([mar20 + offset / 360 * 365.2422])
        for _ in range(12):
            diff = (L - lon_deg(jd) + 540) % 360 - 180
            jd = jd + diff * 365.2422 / 360
        t = ts.tt_jd(jd)
        rows.append((year, L, float(t.ut1[0])))

with open(out, 'w', encoding='utf-8', newline='\n') as f:
    f.write("# Solar term instants as Julian Day in Universal Time (UT1), 1900-2100, computed from the\n")
    f.write("# NASA JPL DE440s ephemeris with Skyfield (apparent ecliptic longitude of date).\n")
    f.write("# Regenerate with scripts/make-solar-term-reference.py. Source: NASA JPL (public domain).\n")
    f.write("year,longitude,ut_jd\n")
    for year, L, jd in rows:
        f.write(f"{year},{L},{jd:.6f}\n")
print(len(rows), rows[0], rows[-1])
