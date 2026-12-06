# Daily dashboard design review

⚠️ DEGRADED: single-context (repository instructions prohibit delegation and parallel app work).

Target: `apps/daily/src/shell/dashboard.js` and its shared shell. Reviewed fresh Playwright captures at 390 × 900 and 1440 × 900 after rebuilding the current source on 2026-12-06. Fresh isolated storage, light theme, blocked external requests and service workers: disconnected/empty states are representative of that setup, not the user's personal dashboard. The offline-setup warning in these captures is affected by this isolation; no production offline defect is inferred.

Assessment A recorded before detector output. Scope is the dashboard and visible navigation; hidden settings, recovery and module workflows are not scored from a screenshot.

## Assessment A

Specificity: the dashboard is recognizable as a small iOS-inspired utility, but its equal visual treatment obscures Daily's distinguishing combination of care, reading and active sessions. Strengths: familiar labels, direct labeled links, consistent surface treatment and navigation-only plant links.

| Finding | Priority | Heuristic | Evidence and proposed fix |
| --- | --- | --- | --- |
| F1 | P2 | Minimalism | Empty Running and disconnected reading blocks consume substantial phone height. Compress empty states, retaining a clear setup route. |
| F2 | P2 | Flexibility | Quick actions follows four widgets in default phone order. User confirmed that Today/running lead, with shortcuts as the fallback when nothing is active; retain user ordering controls. |
| F3 | P2 | Recognition | Desktop repeats the Daily wordmark and exposes a hamburger alongside a permanent rail. Retain a single brand anchor and an unambiguous collapse control. |
| F4 | P2 | Minimalism | Desktop card heights and internal whitespace differ without expressing priority. Use aligned divisions and a deliberate primary/secondary hierarchy. |
| F5 | P2 | Consistency | Bright independent icon colors compete despite equal states. Use restrained module identity and reserve strong accents for actionable status. |
| F6 | P2 | Match to real world | “Readwise” and “Reader” plus repeated connection copy require interpretation. Keep the distinct review/picks jobs and label their destinations clearly. |

Heuristics (0–4): status 3 (F1 → 4); real-world match 3 (F6 → 4); control/freedom 3 (F2 → 4); consistency 3 (F3/F5 → 4); error prevention n/a (no editing on this surface); recognition 3 (F3/F6 → 4); flexibility 2 (F2 → 3); minimalism 2 (F1/F4/F5 → 3); error recovery n/a (recovery flows untested); help 2 (F6 → 3). These are qualitative review judgments, not measured usability scores or accessibility certification.

Cognitive load: moderate. Grouping, working-memory support and familiar labels pass. Single focus, chunking and minimal choices are weak: five quick links and the seven-app rail are ungrouped decision sets. Progressive disclosure exists through the drawer/settings. Returning phone users spend attention scanning quiet states before reaching their shortcut. The emotional journey starts calm and ends in repeated setup instructions; a compact setup affordance would keep the calm without the scrolling cost.

Personas: Alex (frequent user) reaches the common shortcut too late on phone (F2). Sam (keyboard/low vision) needs contrast and visible focus retained when borders become subtle; no assistive-technology certification claimed. Casey (distracted phone user) benefits from one obvious action and compressed empty states (F1/F2).

## Reference critique

Keep the cool periwinkle ground, structural hairlines, assertive headings, sparse accent and joined asymmetric panels. Adapt the tiny text, faint contrast, rotated labels, icon-only affordances and large unused margins for a working phone dashboard. The reference's country imagery and concert dates are not Daily content. No decorative Japanese/Chinese lettering is proposed.

## Four proposals

All are review-only HTML/CSS studies with explicitly synthetic examples. No dashboard behavior has been replaced. Actual app links open the local Daily routes; they do not complete plant care, start timers or save entries. The featured focus session and care/reading values are demonstration content, not derived from personal storage. A shared specimen keeps comparison fair; each proposal changes hierarchy and composition, not just color.

| Direction | Main organization | Reference fidelity | Phone scan | Main risk |
| --- | --- | --- | --- | --- |
| Periwinkle / recommended | Joined focus and status panels; shortcuts on quiet days | Highest | Strong | Hairlines must remain visible in dark mode and glare. |
| Daybook | Compact status rows with adjacent shortcut column on desktop | Medium | Best | Dense long labels need wrapping and larger text checks. |
| Sunday | Warm editorial heading, active session first and prominent reading | Medium | Calm | Tall reading content adds scrolling after active work. |
| Studio | Dark masthead, focus panel plus compact app list | Lower | Strong | Dark contrast is heavier than the supplied reference. |

Recommendation: Periwinkle best matches the requested reference while retaining useful Daily status. Daybook is the strongest alternative for fast everyday use. Sunday offers warmth; Studio offers the clearest contrast for active sessions. No variant is approved for implementation. Implementation must reuse existing widgets/services, preserve widget order/removal, EN/ES, dark mode, disconnected/error states, explicit Reader controls and the once-per-local-day picks exception. Today is the primary heading; running/reader/plant data remain independent. A focused acceptance contract must precede deliberate behavior changes.

## Confirmed priority and updated evaluation

The user confirmed Today/running as the priority, Quick actions as the fallback when neither has content, and secondary widget ordering to be chosen later. All four proposals now have active-day and quiet-day views. Active examples lead with Running and omit the shortcut block. Quiet examples replace the feature session with a concise empty status and lead with Quick actions. Secondary widget order is illustrative, not approved. The proposed Today content comes from existing due work/status widgets; no new combined Today feed is implemented or approved.

Assessment B: the current-source detector returned zero findings for one JavaScript target; this cannot establish visual or accessibility quality. The initial proposal scan reported padding, conventional fonts, warm-palette warnings and two Sunday contrast advisories. Sunday secondary text was darkened in response. Remaining style findings are reviewed against the reference and deliberate variant choices; none imply a clean accessibility audit. Rendered proposals were inspected at phone and desktop sizes. Synthetic session time is a static specimen, not a working countdown. Concepts do not implement EN/ES, theme preferences, widget sorting or persisted state; those remain mandatory implementation work after selection.

The catalog seed ran in degraded mode because the remote catalog was unavailable. These are the four locally authored alternatives explicitly requested by the user; no full catalog evaluation or independent-agent assessment is claimed. No remote publication occurred.

Questions skipped: the user supplied the priority during work; the remaining decision is which visual direction to develop.

Final verification: 24 captures (four concepts × two states × three widths), zero page errors, invalid Daily routes or horizontal overflow. The final static detector retains 22 padding, eight font and two palette advisories; no contrast advisories remain. Padding warnings include open ruled sections and static cascade interpretation; implementation still needs a rendered accessibility audit. Review server was started for proposal comparison at port 5174 by the temporary `/tmp/daily-dashboard-concept-review.mjs` process; terminate that process to stop it.
