# Western signs: Sun, Moon and rising sign

`crates/calendar-core/src/personal/western.rs` names three signs of the tropical zodiac for a birth in
Singapore or Malaysia. It has no planets, houses, aspects or forecasts, and says nothing about meaning.

| Part | Method | Checked against |
| --- | --- | --- |
| Moon | Meeus, *Astronomical Algorithms*, table 47.A with its additive terms, and nutation | NASA JPL Horizons (DE441), 922 moments, 1900–2100: largest difference 0.21 arcminutes |
| Sun | The short series that the solar terms already use | The same moments: largest difference 0.56 arcminutes |
| Rising sign | The ecliptic degree on the eastern horizon, from sidereal time, the obliquity and the latitude | Altitude zero east of the meridian, and 100 or so sunrise times of the US Naval Observatory from 1938 to 2026, in every civil clock of the region: the rising degree is 0.6 to 1.2 degrees behind the Sun, as refraction and the Sun's radius require |

The samples are in `tests/fixtures/moon-sun-jpl-1900-2100.csv`.

## Rules

- The civil clock of the birth and the coordinates of the chosen city are used. Solar time and the 23:00 rule
  of BaZi never apply.
- With a known time each sign is the one at that minute. When another sign begins within 15 minutes, that
  neighbour is reported too, because family memory is seldom exact to the minute.
- Without a time there is no rising sign. The Sun and the Moon are named only when the sign is the same at both
  ends of the day; otherwise both candidates are reported and none is chosen.
- The page, its tools and the AI get sign names only. Degrees never leave the engine, because together they
  would give away the birth time. The names still narrow it down, and the page says so.
- A failed calculation costs only the signs, never the BaZi chart.
