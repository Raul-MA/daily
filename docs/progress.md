# Implementation progress

Updated: 2026-12-22. Work locally; remote publication, hosting and deployment require renewed authorization.

## Latest checkpoint

- **Documentation:** Reorganized this page and indexed selected reports on 2026-12-20. The prior progress text, including the uncommitted Games checkpoint, is preserved in the archive; current local links and whitespace were checked. No reports or application code were removed.
- **Games comparison:** Implemented locally; [Games behavior](../modules/games/docs/behavior.md) and [Wingspan reports](../modules/games/docs/wingspan-plan.md) own the contract. Games passes 37 unit / 49 browser tests and General passes 85 unit / 51 browser tests. The final focused report tests, Games-scoped lint, JavaScript syntax, static build and whitespace checks pass. Phone/desktop synthetic renders were inspected. Tests used Chromium libraries unpacked into session-local storage.
- **Plants dashboard archiving:** Archived plants are filtered from pending-care tasks; the dashboard regression and source mapping are current. Plants passes 33 unit / 27 browser tests, and General passes 85 unit / 51 browser tests. Targeted ESLint and JavaScript syntax checks pass. Phone/desktop archive/restore visual review remains unverified.
- **Repository lint:** `npm run lint` fails on pre-existing untracked skill-tooling files under `.agents/` and `.codex/`; no exclusions or weakened rules. The latest scoped lint passes, not the repository-wide release gate.

- **Coffee French Press:** Implemented locally as a drink type with dose, grind setting, grinder, press model, water, steep time (m:ss) and coffee out; equipment limited to Grinder and French press. Coffee passes 33 unit / 48 browser tests; scoped lint passes. Phone/desktop visual review of the French Press form is unverified.

## Remaining gates

- Full release verification must be rerun on the intended release state; previous full and scoped results are checkpoint evidence, not proof for later changes.
- Physical iPhone installation, background/restart, Things handoffs, authenticated Readwise/Reader access, legacy-worker coexistence and release acceptance remain deferred. Follow the [device checklist](device-validation.md) when authorized; browser mocks do not establish device or live-API behavior.
- Preserve original installations and personal data. Keep API requests available for the user's later private token test; do not track tokens or authenticated responses.

## Exact next step

Inspect plant archive/restore and the Coffee French Press form at phone and desktop widths. Record the results here before treating that work as visually verified.

For this session, the unpacked libraries are under `/home/codespace/.copilot/session-state/095cdf3a-33cb-44e6-9e8a-679d30856e6b/files/chromium-libs/root/usr/lib/x86_64-linux-gnu`; set `LD_LIBRARY_PATH` to that directory for the command. This path is temporary and may not exist in another session.

## Where to look

- [Reports index](../reports/README.md): selected evidence and source mappings; dated reports retain their original scope.
- [Progress checkpoint archive](progress-history.md): complete prior progress text, including superseded next steps.
- [Earlier implementation history](implementation-history.md): migration checkpoints and historical evidence.
- [Authoritative plan](pwa-consolidation-plan.md), [testing](testing.md), [module Compass files](../COMPASS.md#key-files) and [source test inventory](../reports/migration-test-inventory.md): current rules and subsystem details.
