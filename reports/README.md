# Reports index

Start with [current progress](../docs/progress.md) for recent results and unfinished work. These are selected, dated evidence snapshots, not a claim that every report reflects the current tree. Failed, red and intermediate runs remain distinct from passing results; no reports were removed in this reorganization.

## Cross-app and provenance

- [Source test inventory](migration-test-inventory.md) and [source test manifest](source-tests.json): original assertions, adaptations and coverage mapping.
- [Dashboard / all-scope verification](dashboard-periwinkle-verification.json): December 2026 per-scope results and the later settings-theme follow-up; its repository lint and release limitations are explicit.
- [Independent review fixes](review-fixes.md) and [verification summary](review-fixes-verification.json): remediation findings and October 2026 evidence.
- [Visual review tasks](visual-review/tasks.md): screen inventories and visual evidence.
- [Documentation audit and retention](documentation-audit.md): earlier report-retention decisions and archived links.

## Feature evidence

| Area | Evidence | Scope |
| --- | --- | --- |
| Games | [Scoring reuse summary](games-wingspan-scoring-reuse-verification.json), [source map](games-source-map.json) | November 2026 Wingspan arithmetic; the December comparison results are in [progress](../docs/progress.md). |
| Plants | [Things prompt verification](plants-things-prompt-verification.txt), [source map](plants-source-map.json) | November 2026 prompt; the later archive feature has outstanding browser verification. |
| Coffee | [Equipment verification](coffee-equipment-verification.json), [source map](coffee-source-map.json) | December 2026 equipment and compatibility checks. |
| Dashboard | [Settings-theme General suite](dashboard-theme-settings-general.txt), [design](../apps/daily/DESIGN.md) | December 2026 theme relocation and visual contract. |
| Reader | [Review layout verification](reading-review-layout-verification.txt), [source map](reading-source-map.json) | October 2026 review UI and migration provenance. |
| Piano | [Player verification](piano-player-verification.json), [source map](piano-source-map.json) | Imported exercise player and migration provenance. |
| Time Budget | [Menu verification](time-menu-general.txt), [source map](time-budget-source-map.json) | Menu-related General regression and migration provenance. |
| WhatsApp | [Source map](whatsapp-source-map.json), [test inventory](migration-test-inventory.md) | Migration provenance and retained assertions. |

For older checkpoints and detailed links, use the [progress archive](../docs/progress-history.md) or [implementation history](../docs/implementation-history.md). File names such as `*-red.txt` and `baseline-*` identify test stages, not current passing gates.
