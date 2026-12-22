# Coffee equipment

## Problem

Equipment changes over time. Users can add and rename categories/items, choose defaults in Settings, override each coffee and archive old gear without rewriting earlier coffee records. The confirmed original setup is Gaggia Classic, Regular Gaggia portafilter, Gaggia Classic basket and Gaggia tamper; DF54 retains the old app's grinder assumption. Bottomless portafilter is also available, with Regular Gaggia remaining the default.

## How It Works

- `backend/features/equipment-defaults.js` defines the initial catalog and frozen pre-upgrade defaults. `equipment-model.js` projects compatibility data and resolves per-entry selections. `equipment.js` owns validated atomic catalog writes; `equipment-validation.js` checks structure and references.
- Coffee keeps outer module/schema version 1. The additive `equipmentCatalog` has its own version 1, categories, items and `legacyDefaults`. Categories have stable IDs, editable names, archive state and a nullable default item ID. Items have stable IDs, category IDs, names and archive state. New categories and items use the existing ID generator, with no code change needed.
- Each entry's `equipment` maps category IDs to nullable `{itemId, itemName, categoryName}` snapshots. A saved snapshot retains its wording after catalog renames or archival. Existing overrides survive partial edits. New entries use current defaults; later-added categories are not silently assigned to older records.
- Mounted reads project missing legacy equipment using the frozen pre-upgrade defaults. They do not write storage. The next explicit catalog, coffee or preference save persists the catalog and projected historical fields in one existing Daily commit, retaining the prior root in recovery. Entry IDs, dates, timestamps, scores, notes and preparation values stay unchanged during that fill.
- Missing legacy equipment is different from an explicit null selection. Missing keys receive the original defaults; null means deliberately not used/not specified and remains null. Historical WDT/distributor/puck-screen snapshots follow their recorded usage flags, preserving false. New selector changes and legacy usage toggles stay synchronized; domain writes enforce the same relationship.
- French Press uses only two categories: the shared Grinder and a built-in `frenchPress` category whose items are the user's press models. `upgradeEquipment` adds the category to older catalogs on read (no write until the next save); it is excluded from `legacyDefaults`. `applyEntryEquipment` keeps only categories valid for the entry's method (`methodUsesCategory`): French Press entries store grinder + press snapshots, espresso entries never store the press category, and legacy fill skips unused categories. The form hides unrelated selectors per method.
- Settings has separate catalog/default forms and editable names/archive controls. Each form retains a catalog fingerprint to reject stale changes. Failed writes retain drafts and report translated errors. Other unsaved settings forms survive successful catalog changes. Per-coffee Equipment uses individual selectors in a disclosure next to Coffee, with the current portafilter in its summary; it retains values/expansion across language renders.
- Individual and combined backups preserve catalogs, defaults, archive states and snapshots. Legacy imports remain supported. Merge retains the current catalog when the incoming backup has none, unions stable catalog IDs when present and retains the original `legacyDefaults`. Replacement validates before applying. Future catalog versions, duplicate IDs/names, invalid defaults and dangling snapshot/item/category references are rejected without replacing data.

## Gotchas

- Navigation and compatibility projection must remain read-only. Do not move the fill into a mount-time storage write or recalculate historical equipment from current defaults.
- Archive rather than delete referenced items/categories. Archival clears an active default but never changes saved snapshots; old equipment remains selectable when editing its own record.
- The three original preparation ownership settings remain compatible with Classic and existing backups. Equipment selectors also support specific WDT/distributor/puck-screen items; neither representation may silently contradict recorded usage.
- Machine/grinder/portafilter/basket/tamper are initial categories, not a fixed schema. Do not hardcode a fixed list of form inputs or require a release for a new user category.
- Test fixtures are synthetic. No supplied personal backup is used or rewritten. Original source assertions remain required; legacy browser fixtures explicitly include the compatibility projection before recording comparisons.
