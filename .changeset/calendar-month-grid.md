---
"menhir": patch
---

Add Calendar (`menhir/calendar`): a month of days shown as a grid to pick a date from, by pointer or with the WAI-ARIA date picker's keys. The value is an ISO date string, such as `"2026-12-04"`; the month shown is state of its own; month and weekday names come from `Intl.DateTimeFormat` in the locale you pass; and a hidden date input gives the form the date, with `required`, `min` and `max`.
