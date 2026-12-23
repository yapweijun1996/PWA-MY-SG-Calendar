# Tear-off v2 design samples

Status: `sheet.html` was approved by the owner on 2026-12-23 and is implemented in the local app
([fields and release gate](../../docs/TONG-SHENG.md#sheet-fields)). The files here stay as the record.
Open the HTML files directly in a browser. Controls are drawn only and do nothing.

| File | Direction |
| --- | --- |
| `sheet.html`, `sheet-desktop-1440.png`, `sheet-phone-390.png` | One printed sheet, after the owner's reference images of 2026-12-23. Approved. |
| `index.html`, `desktop-1440.png`, `phone-390.png` | Not chosen: sheet on the left, information cards on the right. |

## Data shown

`sheet.html` shows Singapore on Wednesday 23 December 2026.

- From the calendar engine: lunar 十一月十五, 丙午 year, 庚子 month and 辛未 day pillars, clash and
  sha direction, day officer, daily deity, lunar mansion, estimated Hijri and Saka dates.
- 纳音 路旁土 is typed in by hand. The engine does not calculate it and its source is not yet checked.
- `待核实` marks every field without a checked rule. Nothing is guessed.
- The Tong Sheng block carries an unreviewed notice; see
  [the engine plan](../../docs/TONG-SHENG-ENGINE-PLAN.md).

## Checked

Viewed at 1440x900, 768 and 390 wide. At 1440x900 the page fits without scrolling. At 390 there is
no sideways scrolling, no clipped value, and every button is at least 44 by 44 pixels.

Not checked: real devices, dark mode, the other three languages, long names, screen readers.
