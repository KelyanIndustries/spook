---
status: Accepted
date: 2026-11-30
deciders: KelyanIndustries
---

# Internationalisation: French, Dutch, English

## Context and Problem Statement

Belgium has three official languages and the network crosses language borders
(De Lijn in Flanders, TEC in Wallonia, STIB in bilingual Brussels, SNCB
everywhere). Visitors and expats need English.

## Decision Drivers

* French, Dutch and English from the first release.
* Stop names stay as published by the operators.
* Translators shouldn't have to touch code.
* Code, commits and technical docs stay in English.

## Considered Options

* i18next (react-i18next) with JSON files
* Lingui
* FormatJS (react-intl)

## Decision Outcome

Chosen option: i18next with JSON message files, stored in `packages/shared` so
the API can return messages with the same keys.

* The default language follows the device, with English as fallback. Users
  can change it.
* Keys describe the meaning (`plan.exclude.line`) rather than containing
  English sentences.
* Dates and times use the `Intl` APIs, in the `Europe/Brussels` time zone.
* Stop and line names are not translated. If the GTFS feed provides
  translations (`translations.txt`), the matching one is used.
* Weblate could be added later so non-developers can translate.

### Consequences

* Good, because i18next is widely used and works on web and native.
* Bad, because every UI change needs three languages. The PR template has a
  checkbox for it.

### Confirmation

From M1, CI checks that every key exists in the three languages.

## More Information

* i18next: <https://www.i18next.com/>
* Weblate: <https://weblate.org/>
