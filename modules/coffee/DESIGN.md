# Coffee Gallery

## Direction

The user selected Gallery: white space, strong sans-serif headings, thin dividers and open form sections. Logging is the main page; History defaults to compact rows. Reference: `reports/coffee-redesign-mockups/01-gallery.png`, adjusted using `gallery-critique.md` and the request to fit Daily's buttons and menus.

## Shared shell

Use Daily's existing Apps drawer, desktop sidebar, language controls and footer. Do not add a second app menu or bottom navigation. Match Daily's system font, 44px touch targets, 9px control corners and blue focus outline. The shell inherits the active module's background, ink, muted and rule colors. Gallery's primary save button follows the dark button in the approved reference.

## Tokens

`src/gallery.css` owns overrides under `[data-module="coffee"][data-design="gallery"]`. White ground, `#1c1c1e` ink, `#64646b` muted text and `#d9d9de` dividers; dark/system-dark use `#171719` ground with light ink. Fonts stay consistent with Daily. No external fonts, photographic assets, decorative gradients, specimen rails, serif display faces or caption eyebrows in Gallery.

## Logging

Compact heading and direct History link. Coffee/Brew/Taste buttons scroll and focus sections; they are not exclusive tabs. Coffee shows bean selection, drink type and brewed date. Brew shows dose, yield/unit, grinder setting, extraction time and type-specific composition. Derived ratios reuse existing calculations. Taste keeps notes and the optional 1–10 score visible. Expandable preparation/roast date, appearance and detailed tasting sections retain every existing control. Save remains sticky below drawer/dialog layers.

Wide screens place coffee and brew on the left, taste and advanced fields on the right. Phones use one continuous form with paired measurements. Inputs stay at 16px to avoid iOS focus zoom; long Spanish labels and 320px layouts must remain usable.

## History

Search bean names, drink names and both note fields with case/diacritic-insensitive matching. Existing bean, drink, minimum-score and date filters combine with search. Sorting stays outside the expanded filter panel. Date-sort modes group by local calendar date; score sorts avoid misleading date groups. Compact rows show bean, time, drink, score, dose, yield and extraction time; Detailed retains the full existing metrics. Empty results offer Clear search and filters.

## Equipment

Individual equipment selectors live in a disclosure after Coffee; its summary reflects the current portafilter. Settings owns editable categories, items, defaults and archive controls. Use the same standard controls as Gallery/Daily, one column on phones so model names remain readable. Saved details show historical names even after gear is renamed or archived. [Equipment behavior](docs/equipment.md) owns storage and compatibility rules.

## French Press

Choosing French Press in Drink type swaps Brew to dose, coffee out (ml), grind setting, water and steep time (m:ss), hides shot time, Preparation controls and Appearance, and limits Equipment to Grinder and French press. Other sections, History and Detail stay shared.

## States

Retain shared drafts, conflicts, validation, translated errors and toasts. Inline beans use the existing domain API, select only after successful persistence and preserve the coffee form on failure. Disclosures and quick-bean visibility survive language remounts in route UI state. Search/filter values and expansion survive detail/back navigation in the Coffee context; they do not enter exported records. Keyboard focus, selection, caret, range and segmented controls follow the theme. Reduced-motion users get immediate section jumps.

## Classic flag

Coffee settings expose Gallery/Classic through Coffee appearance. The local key `daily:coffee-design` selects Classic only for `classic`; Gallery is the default. This presentation preference is separate from records, recovery data and exports. Classic retains the original templates/appearance. Source workflow fixtures explicitly select Classic; Gallery acceptance tests use the same underlying fields and save pipeline.
