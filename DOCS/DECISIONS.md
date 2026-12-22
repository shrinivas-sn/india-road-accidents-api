# Decisions

- D1. Committed JSON, no database: under 4,000 rows, changing about once a year. *(assumed)*
- D2. The new edition wins for 2021–2024; the old one supplies only 2019–2020. Counts are identical where they overlap.
- D3. No 2023 breakdowns, and no estimate in their place. The API says why.
- D4. State causes are served for 2022 although they are older, because no later table exists.
- D5. `state` defaults to India, and `all` must be asked for. This keeps a bare request small and useful. *(assumed)*
- D6. Flat rows instead of nested objects, so a result loads straight into a table or data frame. *(assumed)*
- D7. Rates come from MoRTH and are never recalculated, so they match the report.
- D8. A source change opens an issue and is never committed automatically, because the portal has published wrong tables.
- D9. The `india-isro-missions-api` repo is the template: live, passes the full production checklist, same stack and storage. *(assumed)*
- D10. The kilometre-stone look is settled here so that the executor does not have to design one. *(assumed)*
- D11. Later options, not in v1: collision type, age and sex, seat belt, helmet, weather, urban or rural, road features, CSV output.
- D12. `DOCS/STATUS.md` and `IDEA-LOG.md` are shared with the other live plans. This plan edits only its own row and its own status lines.


