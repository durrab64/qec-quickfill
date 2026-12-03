# Changelog

## 1.0.0 — 2026-12-03

Initial public release.

- Manifest V3 extension for desktop Chrome.
- Explicit rating pattern selection: alternating 5/4, all 4, or all 5.
- Preserves previously selected ratings and existing comment text by default.
- Optional replacement controls for ratings and comments.
- Editable comment with a 40-character minimum after trimming whitespace.
- Radio groups keyed by form owner and name; supports `1`–`5` groups with non-numeric options such as `N/A`.
- Skips personal-contribution, attendance, percentage, and approximate-level questions.
- Conservative comment-field detection using labels, ARIA attributes, names/IDs, and nearby row/question text.
- Skips comment fields whose `maxlength` cannot hold 40 characters.
- Local-only processing; no analytics, network requests, remote code, or form submission.
