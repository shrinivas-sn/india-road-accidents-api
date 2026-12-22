# India Road Accidents API

Researched 19/12/2026. Area: transport. **Question answered:** where, when and why do people die on Indian roads, by state and city?

**Verdict: go, rank 16/21** (gap 2x3 + demand 2x2 + data quality 2x2 + scope 1 + cadence 1). This replaces the caution verdict of 06/12/2026, which could not reach the data.

| # | Criterion | Result |
|---|---|---|
| 1 | Source and licence | pass |
| 2 | Not well served | pass (differentiator: checked official tables in one keyless API) |
| 3 | Cadence | pass: yearly, totals for 2019-2024 and breakdown sets for 2022 and 2024 |
| 4 | Buildable v1 | pass, if v1 takes about 10 table families |
| 5 | Awesome-list fit | pass: can be keyless with CORS |

## Source and licence
- Ministry of Road Transport and Highways tables on data.gov.in. The 2022 set was updated 13/07/2026 and the 2024 set 29/06/2026.
- **Correction, 19/12/2026:** the first version of this note counted 56 usable tables for 2023. That was wrong. The 55 tables titled for 2023 hold prison and custody figures. 2023 totals and national causes are still available from the multi-year tables; 2023 state and city breakdowns are not.
- The 19 tables for v1 are saved in `road-accidents-data/`. Their state rows, months, time slots and causes all add up to the published totals, and five figures match a second source. Plan: `api-projects/PLAN-road-accidents-api.md`.
- Licence: https://www.data.gov.in/Godl gives users "a worldwide, royalty-free, non-exclusive license to use, adapt, publish". Attribution is required.

## Real records
Fetched through `api.data.gov.in/resource/<id>` on 19/12/2026.
- `ecb10f27-f907-4606-a2b1-b794a008a75d` (time of occurrence, 2024, 37 rows): Andhra Pradesh 18:00-21:00 = 4,281; total 19,557.
- Same table: Arunachal Pradesh 09:00-12:00 = 43; total 277.
- `7f52805f-cc13-4c44-a533-5979c3f6b15b` (traffic rule violations in million-plus cities, 2024, 51 rows): Agra over-speeding 506 accidents, 269 killed.

## v1 endpoints
`/v1/states`, `/v1/cities`, `/v1/accidents?state=&year=`, `/v1/causes?state=&year=`, `/v1/time-of-day?state=&year=`.

## Limits that shape the build
- Column names differ between tables and years, so each table family needs a checked mapping.
- Some zero values arrive as text (`"0"`), and total rows sit among the state rows.
- Refreshing the data needs the owner's free data.gov.in key: the public sample key returns 10 rows a call. The first build can use the saved tables.
- State causes exist for 2022 only, and the 2022 road-user table covers 5 of 9 categories.

## Competitors
| Name | Free or paid | Key | Updated | Covers v1 | Checked by |
|---|---|---|---|---|---|
| data.gov.in API | free | key needed | 29/06/2026 | raw tables, one ID each | called |
| [OpenCity](https://data.opencity.in/dataset/road-accidents-in-india-2024) | free | none | 2024 report | PDF and state CSV files | search result only |
| Kaggle sets | free | login | mostly 2001-2022 | files; one states it is synthesized, another is partly synthetic | search results only |
| [MALIK1525/morth-accident-analytics](https://github.com/MALIK1525/morth-accident-analytics) | free | none | 10/12/2026 | analysis app, upload your own file | read the README; site answers 200 |

## Differentiator
The only free hosted option found is the keyed data.gov.in API, where each table has its own ID and column names. Synthetic Kaggle sets make a sourced API more useful.

## Demand
- The 2024 report came out in June 2026 ([Vision IAS, 12/06/2026](https://visionias.in/current-affairs/news-today/2026-06-12/society/road-accidents-in-india-2024-report-released-by-ministry-of-road-transport-and-highways-morth)).
- GitHub search for "india road accident" gives 671 repositories; accident analysis repos were updated on 10/12 and 15/12/2026.
- No direct request for an API was found.

Competitor search log: `scout-2026-12-19-round2.md`.
