# Gallery concept critique

⚠️ DEGRADED: single-context (repository explicitly prohibits delegation).

Target: `reports/coffee-redesign-mockups/01-gallery.png`. Mode: Operate. This is a static visual concept; behavior is unverified. History companion: `05-gallery-history.png`, generated using the logging screen as style reference, with synthetic records. Search is proposed; existing filters and list modes must remain available.

## Verdict

Gallery is the strongest match for the requested direction. The typography, white ground, thin rules and open layout give coffee fields a clear hierarchy. It remains a generic form aesthetically: the dose/yield relationship is its best opportunity for useful product character. Preserve the restraint while improving task efficiency.

## Scores

These assess visible affordances only, not working software. Status, user control, error prevention and recovery are unscored because an image cannot demonstrate those behaviors.

| Heuristic | Score | Next point |
| --- | --- | --- |
| System status | n/a | Verify save and draft states in implementation |
| Real-world match | 3/4 | F5: clarify grind setting |
| Control and freedom | n/a | Verify draft-preserving navigation and cancel |
| Consistency | 2/4 | F1, F2: unify navigation |
| Error prevention | n/a | Verify valid inputs and bean selection |
| Recognition | 2/4 | F4: retain access to all existing fields |
| Efficiency | 2/4 | F3: reduce header cost and retain Save reachability |
| Minimalism | 3/4 | F1, F3: remove duplicate navigation and excess header space |
| Error recovery | n/a | Verify inline errors and preservation of entered values |
| Help | 1/4 | F5: add concise optional measurement help |
| Total | 13/24 | Visible concept needs refinement; no production-readiness score |

## Findings

| ID | Priority | Heuristic | Location | Problem | Fix |
| --- | --- | --- | --- | --- | --- |
| F1 | P2 | Consistency, minimalism | Header and bottom bar | History appears twice; menu purpose is unclear | Keep History in bottom navigation and use a labeled Settings utility |
| F2 | P1 | Consistency | Coffee / Brew / Taste strip | Selected Coffee tab suggests hidden panels, but Brew and Taste are already shown | Use section jump links that scroll and focus headings; do not style them as exclusive tabs |
| F3 | P2 | Efficiency, minimalism | Heading, form footer | Large heading/date/section strip consumes phone space; no persistent Save behavior is demonstrated | Reduce header height; keep Save visible in a footer that respects safe areas and does not obscure focused fields or the keyboard |
| F4 | P1 | Recognition | Taste and omitted sections | Score, roast date, tools, composition, appearance and detailed taste inputs have no visible route | Add optional score and clearly named disclosures for all retained fields; preserve existing calculations and validation |
| F5 | P2 | Real-world match, help | Grind and Ratio | Grind 15 has no machine context; ratio omits explanatory context | Use Grind setting with configured grinder context and brief help; label Brew ratio as calculated from dose and yield |

## Cognitive load and personas

The main task is immediately clear, related fields are grouped and the four-item bottom navigation is readable. Progressive disclosure is missing for omitted advanced fields; interaction hierarchy is weakened by exclusive-looking section tabs. The screenshot cannot establish whether selections or drafts survive navigation.

- First-time user: may treat the section strip as a wizard and cannot discover the omitted score/preparation fields.
- Distracted phone user: must scroll past a generous header; Save behavior with the keyboard is unknown.
- Accessibility-dependent user: strong black-on-white text is promising; focus, screen-reader order, zoom, announcements and actual hit areas require implementation checks.

## History companion

Use date groups and open rows, a visible Log coffee action, search, existing filters and Compact/Detailed modes. In the generated concept, five measurements on one line are too dense at real phone width: show dose, yield and time in Compact, with all current values retained in Detailed or the entry detail. Search and filter state must survive opening a record and returning. Remove the generated extra hamburger when Settings is already visible. Display unrated values explicitly as Not rated where space permits.

## Run evidence and next step

Slug resolved as `reports-coffee-redesign-mockups-01-gallery-png`. No ignore list was found. A real detector attempt failed because the PNG is not UTF-8 markup; no clean detector result is claimed. No live web implementation exists for this concept, so browser behavior, overlay and accessibility automation are not claimed. No server was started, and no temporary files require cleanup. No prior critique snapshot exists. Original source assertions and application code remain unchanged.

Next step: user review of the Gallery logging critique and History companion; then revise the mockups or implement the selected direction behind the requested feature flag with acceptance coverage.
