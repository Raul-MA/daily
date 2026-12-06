# Daily dashboard — Periwinkle

Approved 2026-12-06 from `reports/dashboard-redesign/periwinkle.html`. This identity belongs only to Home and its surrounding shell while Home is mounted. App pages, settings pages and their theme controls keep their own design.

## Composition

Use cool periwinkle ground, joined rectangular panels, one-pixel structural rules, assertive sans-serif headings and quiet line icons. Retain the shared sidebar/drawer, language controls and localized Today title. Appearance controls belong in Daily settings; Home has no theme selector. The primary Running panel gets a coral semicircle as its one decorative mark, placed clear of live data and links. Avoid gradients, rounded floating dashboard cards and independent rainbow icon backgrounds.

Keep three/two/one columns at the existing 1100/720px grid breakpoints. At desktop widths the first populated priority panel spans two rows; the quiet-day shortcut panel spans the row. At phone sizes everything follows semantic DOM order. No fixed-height content panels or clipped titles. Real timers, paused/overdue labels, care groups, reading cards and explicit Reader/review controls remain visible and usable.

## Priority

`dashboard-order.js` projects the saved enabled-widget list without changing preferences: unfinished Running first, due/overdue Plants next, then other widgets in saved relative order. If both have no visible content, enabled Quick actions leads. Removed widgets stay removed. Quick actions remains reachable in its secondary position on busy days. Empty states are compact; errors remain visible. Pending care uses the existing rendered care groups; no parallel care arithmetic or reminder storage exists.

## Tokens

`dashboard-theme.js` owns the exact palette. Light: outer `#cfd4e3`, panel `#e3e6ef`, text `#282b38`, secondary `#535b6b`, line `#aab3c8`, link `#5034ad`, active wash `#d8dce9`, coral `#d75663`. Dark: outer `#171b29`, panel `#22283a`, text `#edf0fa`, secondary `#b1bbd3`, line `#505c78`, link `#c3b2ff`, active wash `#2c344c`, coral `#ee8993`.

Typography follows the approved code proposal: Arial/Helvetica sans-serif; Today scales 48–76px, widget titles 21px, body 14px, metadata/links 12–13px. Timestamp numerals remain tabular; multiple Running entries use 24px time labels and compact rows, while one session retains the larger time display. Focus uses a visible three-pixel link-color outline. Buttons, selects and links retain 44px targets. Reduced-motion preferences suppress optional transitions.

## Theme boundary

Daily settings offers System, Light and Dark in an explicitly labeled Dashboard theme select. System follows the OS; an explicit choice is remembered separately under `daily:dashboard-theme`, matching the existing pattern for local presentation preferences. It never changes `daily:v1`, module settings or data. If storage fails, a localized live status reports that it was not remembered; a session-only selection still applies when navigating back Home and resets on reload.

`theme.js` applies these shell tokens only when `.dashboard-view` is mounted and adds `data-dashboard-theme` to the shell. Dashboard visuals are scoped to that marker. The appearance control is scoped to Daily settings and uses the existing settings appearance. Leaving Home removes the marker and dashboard-only tokens, then resumes the existing mounted-module theme derivation. Re-entering Home restores its own preference. Settings retain the existing shell appearance.

## Verification

`tests/e2e/dashboard-periwinkle.spec.js` owns priority, removal, paused sessions, navigation without mutation, system/explicit theme persistence, quota feedback and EN/ES responsive checks. Existing navigation, layout, reading, timer, backups and offline suites remain mandatory. `scripts/dashboard-review.mjs` generates synthetic populated/quiet, phone/desktop, Spanish and menu captures; screenshots are not accessibility certification or physical-iPhone acceptance.
