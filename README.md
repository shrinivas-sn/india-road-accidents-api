# India Road Accidents API

Free, keyless REST API for road accidents, deaths and injuries in India, from official MoRTH tables.

## Endpoints

| Endpoint | Parameters | Returns |
|---|---|---|
| `GET /v1/accidents` | `state`, `year` | yearly totals and rates, 2019-2024 |
| `GET /v1/causes` | `state` or `city`, `year`, `cause` | traffic violations |
| `GET /v1/time-of-day` | `state`, `year` | three-hour slots, 2022 and 2024 |
| `GET /v1/months` | `state`, `year`, `month` | months, 2022 and 2024 |
| `GET /v1/road-users` | `state`, `year`, `road_user` | people killed by road user and sex |
| `GET /v1/national` | `from`, `to` | India since 1970 |
| `GET /v1/states`, `/v1/cities`, `/v1/meta`, `/health` | | places, coverage, status |

No key. CORS is open. 100 requests per 15 minutes per IP address on each server instance.

```sh
curl -s "https://india-road-accidents-api.vercel.app/v1/accidents?state=karnataka&year=2023"
curl -s "https://india-road-accidents-api.vercel.app/v1/causes?city=bengaluru&year=2024"
```

## Coverage and limits

- State and city breakdowns exist for 2022 and 2024. The data.gov.in tables titled as 2023 breakdowns held other data, so none are served.
- State causes exist for 2022 only. The 2022 road-user table covers 5 of 9 categories.
- No live records, district figures, safety scores or forecasts.

## Data

Ministry of Road Transport and Highways, Government of India, via data.gov.in, under the
[Government Open Data License - India](https://www.data.gov.in/Godl). Cleaning rules and source table
checksums: [DOCS/DATA-NOTES.md](DOCS/DATA-NOTES.md).

## Run and refresh

```sh
npm ci && npm --prefix frontend ci
npm run verify                      # tests, build, SEO checks
npm start                           # http://localhost:3000
node ingest/build.js                # rebuild data/ from ingest/source/
DATA_GOV_API_KEY=... node ingest/fetch.js --check   # compare with data.gov.in
```

The monthly workflow needs the repository secret `DATA_GOV_API_KEY` (Settings, Secrets and variables, Actions).
Until it is set, that job fails.

<!-- identity:start -->
## Built by

Built and maintained by [Shrinivas Nemagoudar](https://www.shrinivasn.com/) ([GitHub](https://github.com/shrinivas-sn)). Why this API exists, and how to report a bug, a data error or a feature request: [About page](https://india-road-accidents-api.vercel.app/about).
More free India data APIs by Shrinivas Nemagoudar: [25 more on the About page](https://india-road-accidents-api.vercel.app/about#more-apis).
<!-- identity:end -->
