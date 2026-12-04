---
"menhir": patch
---

Add Date Picker (`menhir/date-picker`): a field to type a date in, read in your locale's numeric order or as an ISO date, beside a popup that holds a Calendar from `menhir/calendar`, which takes the Date Picker's date, `min`, `max`, `isDateUnavailable` and locale. A hidden date input gives the form the ISO date, with `required`, `min` and `max`. Calendar now reads these from a Date Picker around it, and renders no hidden input there.
