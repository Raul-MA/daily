The Daily dashboard now uses the approved Periwinkle layout with joined panels, fine rules and separate light/dark palettes. Enabled running sessions and due care lead; Quick actions leads on quiet days, while other widgets retain their saved relative order. Existing widgets, timer arithmetic, care links and Reader/review behavior are reused.

Dashboard appearance is configured under **Daily settings → Dashboard theme** (System, Light or Dark). Home has no theme selector. The preference stays separate from domain data, preserves a session-only choice on failed storage writes, and leaves every app’s design and theme controls unchanged.

Validation:

- General: 85 unit / 51 browser tests; focused dashboard/settings checks: 11 passing.
- Full pre-relocation regression: 359 unit / 267 browser tests, plus retained Piano smoke checks. Module implementations remain unchanged.
- Strict application lint, 899-file syntax and static build pass; original assertions are retained with documented appearance/order adaptations.
- Synthetic Playwright review covers phone/desktop, light/dark, Spanish and settings/menu states.
- Repository-wide lint remains blocked by 3,732 pre-existing errors in untracked impeccable tooling; no policy exclusions or weakened rules were added.

This PR targets `feat/coffee-equipment` because the dashboard branch builds on that work. No live API, personal-data migration or deployment is included.
