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



## Quality gates, 22/12/2026

| Gate | How | Result |
|---|---|---|
| Real data | `pipeline/build/real-data-gate.js` | PASS, 0 findings |
| UI audit | `pipeline/checks/ui-audit.js` | PASS |
| Visual slop | patterns of `_knowledge/slop-signatures.md` searched in `frontend/src` by hand; `no-ai-slop` skill workflow not run | one gap fixed (no focus style) |
| Prose slop | `no-ai-slop-writing`, detect | no findings |
| Security | manual read: parameters, error bodies, committed secrets; `security-review` skill not run | no findings |
| Bug audit | author's own read of `backend/` and `ingest/`; no independent reviewer | no findings |
| npm audit, root | `npm audit --omit=dev` | 0 vulnerabilities |
| npm audit, frontend | `npm audit --omit=dev` | 1 high (`react-router` 6), 1 moderate; only a breaking upgrade fixes them. The site passes no visitor input to redirects or link targets |

The plan's `slop-prelint-gate` style tool screens idea text, not a portal, so it was not used.

Full `npm audit` on the frontend also lists `vite` (critical) and `esbuild` (moderate). Both are build-time tools whose dev server does not run in production; upgrading `vite` 5 is a breaking change, left for the owner.

Phone check, 22/12/2026: all 9 pages render at 360 px with no sideways scroll and no console errors (headless Chrome).
