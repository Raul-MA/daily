# Daily Compass

## Start Here

- [Working rules](AGENTS.md), then [progress / resume](docs/progress.md). Work locally; remote publication, cloud setup, device acceptance and API token checks remain deferred.
- [Implementation plan](docs/pwa-consolidation-plan.md) defines the gates. Historical all-scope local runs passed; see progress for newer scoped results and remaining release, physical-device, API and coexistence checks.

## Commands

- `npm run lint`, `npm run check:js`, `npm run build`.
- `npm run test:general`, `npm run test:<module>`, `npm run test:all`: sequential scopes.
- `npm run verify`: full gate; unfinished feature suites fail.
- `npm run prepare:legacy-workers`: generate checked patches from the retained sibling repos.

## Key Files

- [Dashboard design](apps/daily/DESIGN.md): approved Home-only Periwinkle composition, priority and light/dark boundary; existing module designs stay independent.
- `apps/daily/src/shell/sidebar*.js`, `sidebar.css`, `settings-hub.js`, `footer.js`: shared themed navigation and app settings directory, drawer/collapse behavior and compact footer; [platform](docs/platform.md) explains ownership.
- [Reports index](reports/README.md): selected evidence and source mappings; [checkpoint archives](docs/progress-history.md) retain superseded progress. Current instructions remain in progress.
- [Source test mapping](reports/migration-test-inventory.md) and [provenance](reports/source-tests.json).
- `scripts/test.mjs`: sequential orchestration; `scripts/discovery.mjs`: required test counts.
- `packages/eslint-config/index.mjs`: one shared blocking policy.
- `modules/<module>/COMPASS.md`: module entry points.

- [Independent review fixes](reports/review-fixes.md): twelve findings, regression mapping and retained evidence.
- [Visual review tasks](reports/visual-review/tasks.md): per-app screen inventories, screenshot evidence and current review completion.

## Deep Dives

- [Supabase, app sharing and push proposal](docs/supabase-sharing-push-plan.md): future app-specific memberships, offline sync and Edge Function reminders; planning only, no implementation authorized.
- [Platform and native modules](docs/platform.md): route/state boundaries, local scripts and offline assets.
- [Testing](docs/testing.md): baseline versus new-app runs and red-stage interpretation.
- [Constraints](docs/constraints.md): Pages origin and Readwise capabilities.
- [Physical device checklist](docs/device-validation.md): pending iPhone evidence and dependencies.
- [Storage and migrations](docs/storage-and-migrations.md): combined backups, schema/activity validation, atomic replacement, unreadable-root export/restore and the one-editing-tab policy.
- [Legacy workers](docs/legacy-workers.md): tested cleanup patches and release requirements.
- [Legacy exporters](docs/legacy-exporters.md): prepared Time Budget, Plants, Reader and WhatsApp migration patches; originals/releases untouched.
- [Local development](README.md#local-use) and [Pages deployment](README.md#github-pages): copy-only build, preview commands and verified `dist/` publication.
- [Lint policy](docs/pwa-eslint-policy.md): exact required rules.

## Non-Obvious Patterns

- New scoring views must start with [existing score components and save logic](modules/games/docs/behavior.md#reuse-for-new-scoring-views). Reuse before creating another input/parser/persistence path.

- The test-only absent-module loader permits discovery and throws when missing behavior is exercised; it never supplies fake successful behavior.
- Baseline runs target original code in isolated contexts. They do not prove the new PWA works.
- Source mappings preserve characterization and intentional adaptations. Use [progress](docs/progress.md) for current verification; physical/release acceptance remains deferred.

## Documentation Rules

- Update progress, suite mapping and relevant deep dives with changes.
- Preserve one authoritative document per concept.
