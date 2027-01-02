# Western signs, including Venus and Mars

`crates/calendar-core/src/personal/western.rs` calculates tropical signs for a birth in
Singapore or Malaysia. Venus and Mars are optional Rust fields for civil years 1925–2045.
`private_signs` still counts the six fields of the Sun, Moon and rising sign; Venus and Mars follow them in the
record (fields 6 to 9), so that a page of an earlier release still accepts the engine. -1 means outside those years.

| Part | Method | Checked against |
| --- | --- | --- |
| Moon | Meeus, *Astronomical Algorithms*, table 47.A with its additive terms, and nutation | NASA JPL Horizons (DE441), 922 moments, 1900–2100: largest difference 0.21 arcminutes |
| Sun | The short series that the solar terms already use | The same moments: largest difference 0.56 arcminutes |
| Venus and Mars | JPL, *Approximate Positions of the Planets*, Table 1, with light time, annual aberration, precession and nutation | Horizons apparent geocentric longitudes of date, 601 UT samples per planet. Maximum differences rounded up to 0.000001° were 0.014335° for Venus and 0.041209° for Mars |
| Rising sign | The ecliptic degree on the eastern horizon, from sidereal time, the obliquity and the latitude | Altitude zero east of the meridian, and 100 or so sunrise times of the US Naval Observatory from 1938 to 2026, in every civil clock of the region: the rising degree is 0.6 to 1.2 degrees behind the Sun, as refraction and the Sun's radius require |

The samples are in `tests/fixtures/moon-sun-jpl-1900-2100.csv` and
`tests/fixtures/planets-jpl-1925-2045.csv`. The planet series uses the Earth-Moon barycentre
as an approximation to Earth's centre. The planet samples run every 73 days from 1925-01-01
through 2044-12-02. The observed maxima set the neighbour margins and cannot guarantee
accuracy between samples or in 2045.

## Rules

- The civil clock of the birth and the coordinates of the chosen city are used. Solar time and the 23:00 rule
  of BaZi never apply.
- With a known time each sign is the one at that minute. When another sign begins within 15 minutes, that
  neighbour is reported too, because family memory is seldom exact to the minute.
- Without a time there is no rising sign. The other signs use both ends of the local day.
  Planet margins apply in both directions to cover retrograde motion.
- The page, its tools and the AI get sign names only. Degrees never leave the engine, because together they
  would give away the birth time. The names still narrow it down, and the page says so.
- A failed calculation costs only the signs, never the BaZi chart.
