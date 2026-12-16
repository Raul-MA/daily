# Games Compass

## Start Here

- [Root rules](../../AGENTS.md).
- [Migration inventory](../../reports/migration-test-inventory.md).
- [Data and session lifecycle](docs/behavior.md): scoring, cooperative results, archival, activities, drafts and replace-only recovery.
- [Wingspan scoring and reports](docs/wingspan-plan.md): separate base-game scorer, 2–5 players, scorecard persistence and player category reports.

## Commands

- `npm run test:games` runs this module suite.

## Key Files

- `src/frontend/components/score-input.js`: shared arithmetic text field and preview for rounds and categories; [reuse guidance](docs/behavior.md#reuse-for-new-scoring-views) is required before creating scoring views.

- `src/service.js`, `src/activity-sync.js`, `src/imports.js`: atomic module/activity storage and preview/recovery.
- `src/backend/`: retained domain API; `src/frontend/app/`: split original screens; `src/view.js`: shell mount.
- `src/scoring/wingspan/`: base-game categories, validation, winners, score sheet and reports; `index.js` exposes pure domain functions.
- `test/` and `e2e/`: source data characterization, service/localization contracts and mounted workflows; the migration inventory owns assertion provenance.

## Non-Obvious Patterns

- One unfinished game, including while paused; saved pause intervals stop its shared clock without resetting scores.
- The editor offers highest/lowest score after rounds; lowest stores the existing rounds mode with `higherScoreWins: false` and displays labels from the saved direction.
- Reopening preserves historical timing for explicit correction. Unused records delete; referenced records archive.
- Bound reads propagate errors before the legacy fallback. Internal revision symbols never enter exports.
- JSON import replaces Games after preview/recovery confirmation; it never merges or changes shared language.
- Nested round IDs/numbers, result player IDs and winner IDs must be unique, including imports through the combined backup screen.
- Authored copy uses explicit EN/ES lookups; game/player names, snapshots, notes and numeric scoring rules stay verbatim. Notifications translate on render without restarting expiry.
