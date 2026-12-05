# Coffee

<!-- impeccable:product-schema 1 -->

## Platform

web

## Product Purpose

Log a coffee as the main page. Make records easy to find and new coffees easy to add.

## Operating Context

Coffee is a local module of Daily, primarily used on iPhone. History, bean presets, tools, insights and settings remain reachable.

## Capabilities and Constraints

- Retain existing entry fields, validation, calculations, editing, history, imports and exports.
- Preserve English/Spanish, offline behavior and personal records.
- Plain HTML, CSS and JavaScript modules; local work only.
- Preserve the existing appearance behind a feature flag when the redesign is implemented.
- Equipment categories and items are user-editable. Settings choose defaults; each coffee has individual selectors. Confirmed legacy defaults: Gaggia Classic, Regular Gaggia, Gaggia Classic basket and Gaggia tamper; retain the old DF54 grinder assumption. Bottomless portafilter is an available alternative. Fill missing historical equipment from the frozen old setup without changing recorded values or explicit not-used choices.

## Brand Commitments

The supplied Planestate reference sets a minimal, spacious direction. The user requested four mockups with different styles before implementation, with logging as the main page.

## Evidence on Hand

Existing Coffee forms and domain logic live in `src/`. Mockups use illustrative values, never personal records.
