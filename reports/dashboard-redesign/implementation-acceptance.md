# Periwinkle implementation acceptance

Approved by user on 2026-12-06: Periwinkle, including dark mode, dashboard only. Each app retains its own design and theme controls. Existing code-first HTML proposal is the composition reference; no image generation or comp reinterpretation is required. Keep the current user-selected secondary order until the user decides otherwise.

Before implementation, added seven browser contracts in `tests/e2e/dashboard-periwinkle.spec.js`: active/paused and due priority, quiet shortcuts and removal, navigation without care mutations, independent system/explicit dashboard themes and persistence, theme quota recovery, EN/ES and responsive light/dark views, plus a due-only/removal regression added before full verification.

Intentional replacements in prior acceptance (assertion sites retained): the two old Home background expectations in platform and Games offline coverage change from iOS grey `rgb(242, 242, 247)` to approved periwinkle `rgb(207, 212, 227)`. The widget-order assertion after removing Plants changes first widget from Review to Quick actions on a quiet dashboard; remaining widgets retain saved relative order. No original source assertion is deleted and no test is skipped. The six-widget structure and three/two/one-column assertions remain.

Priority is a render-only projection over enabled cards: unfinished Running, due/overdue Plants, then other widgets in saved relative order; when neither has content, Quick actions takes the leading position. Quick actions remains available as a secondary widget on busy days. Empty cards are compact and retained for navigation and setup; widget removal remains respected. No personal-data or schema migration. Reading selection and explicit review/picker behavior are reused unchanged.

Rendered review refinement: multiple Running entries use compact rows and 24px time labels; single sessions retain the large timer. The coral mark has reserved space clear of links. Quiet plant cards compress empty copy without removing navigation.

Final outcome: all eight application scopes pass (359 unit / 267 native browser tests), plus retained Piano smoke checks. The final focused dashboard run passes all seven cases, including keyboard focus after the theme select. Full repository lint remains blocked only by the previously recorded untracked skill-tooling errors.

2026-12-06 theme location revision: user requested the selector in Settings. Before changing implementation, recorded a new browser case requiring no control on Home, a labeled control in Daily settings, persistence/navigation/reload, and no domain-data writes. Existing theme/quota/language/keyboard assertions are retained and adapted to use Settings; failure keeps a session-only choice when returning Home. Settings appearance and app themes remain unchanged. General discovery increases 50 → 51.
