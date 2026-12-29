# Water Access & Resource Monitor — East Africa

**File:** `water_access_monitor.js`  
**Region:** Kenya Counties or East Africa countries  
**Method:** JRC Global Surface Water + CHIRPS + GHSL proximity analysis

---

## Overview

Monitors surface water availability, seasonal water dynamics and population proximity to water sources. Supports water security planning, WASH programme targeting and climate adaptation for communities dependent on surface water. Particularly valuable for ASAL (arid and semi-arid) counties where water access is a primary livelihood determinant.

## SDG Alignment

| SDG | Relevance |
|-----|-----------|
| SDG 6 Clean Water & Sanitation | Water access, water body coverage |
| SDG 1 No Poverty | Water-insecure communities |
| SDG 2 Zero Hunger | Irrigation water availability |
| SDG 13 Climate Action | Climate-driven water stress |
| SDG 11 Sustainable Cities | Urban water security |
| SDG 3 Good Health | Waterborne disease proximity risk |

**ESG Themes:** Water Security · WASH · Climate Resilience · Community Empowerment · Environmental Stewardship

---

## Water Classification

| JRC Occurrence | Category | Description |
|---------------|----------|-------------|
| ≥ 90% | Permanent water | Present almost every year |
| 25–89% | Seasonal water | Present in some years/months |
| < 25% | Occasional water | Ephemeral / flood-related |

---

## Water Stress Classification

| Condition | Classification |
|-----------|--------------|
| Rainfall ≥ 600 mm/yr AND water coverage > 2% | Low stress |
| Rainfall 400–600 mm/yr OR water coverage 1–2% | Moderate stress |
| Rainfall 200–400 mm/yr AND water coverage < 1% | High stress |
| Rainfall < 200 mm/yr | Extreme stress |

---

## Population Proximity Analysis

Population within 2 km of any surface water body (JRC occurrence ≥ 25%) is computed with a 2 km `focal_max` around water pixels (no-data unmasked to 0) applied to the GHSL R2023A 2020 population layer.

> This measures spatial proximity — not water quality, infrastructure access or affordability.

---

## Parameters

| Parameter | Default | Options |
|-----------|---------|---------|
| Level | County | Kenya county or country |
| Country | Kenya | 10 East African countries |
| County | Turkana | All 47 Kenya counties |
| Reference year | 2022 | 2015–2023 |

---

## Outputs

| Output | Description |
|--------|-------------|
| Water occurrence map | 0–100% frequency raster |
| Permanent water layer | ≥ 90% occurrence |
| Seasonal water layer | 25–89% occurrence |
| Population near water | People within 2 km heat map |
| Permanent water (ha) | Area statistic |
| Seasonal water (ha) | Area statistic |
| Water coverage (%) | % of total area |
| Annual rainfall (mm) | Reference year |
| Population within 2 km | People count |
| Water stress class | Low / Moderate / High / Extreme |

## Charts

1. Surface water composition: permanent vs seasonal (bar)
2. Annual rainfall trend 2001–year (line)
3. Water access summary: coverage, rainfall, population proximity (bar)

## Exports

- Water occurrence raster (GeoTIFF, 500 m)
- Water statistics CSV (8 fields)

---

## Datasets

| Dataset | ID | Resolution |
|---------|----|-----------|
| JRC Surface Water | `JRC/GSW1_4/GlobalSurfaceWater` | 30 m |
| CHIRPS Daily | `UCSB-CHG/CHIRPS/DAILY` | 5 km |
| GHSL Population R2023A (2020) | `JRC/GHSL/P2023A/GHS_POP` | 100 m |
| FAO GAUL | `FAO/GAUL/2015/level0/2` | Vector |

---

## How to run

1. Sign in at [code.earthengine.google.com](https://code.earthengine.google.com). A Google Earth Engine account is required.
2. Create a new script, paste in the contents of [`water_access_monitor.js`](water_access_monitor.js) and click **Run**.
3. Set the area, dates and parameters in the side panel, then run the analysis.
4. Start any exports from the **Tasks** tab. They are saved to your Google Drive.

## License

[MIT](LICENSE)

## Author

**Kevin Ng'eno Kipyegon** · [Portfolio](https://kngeno.github.io/#earth-engine) · [LinkedIn](https://www.linkedin.com/in/ngenokipyegon/)
