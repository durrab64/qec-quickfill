# QEC QuickFill

A lightweight, local-first Chrome extension for filling visible QEC course-evaluation rating groups and comment fields. It never submits a form.

> **You stay in control.** QEC QuickFill does not choose answers for you. You select a rating pattern and write your own comment; the extension only places those choices into visible fields. Review every answer before submitting.

## Features

- Fills visible `1`–`5` rating groups with an explicitly selected pattern:
  - Alternate 5 / 4
  - All 4 — Very Good
  - All 5 — Excellent
- Preserves rating groups you have already answered unless you enable **Replace ratings I already selected**.
- Fills visible comment / remarks / feedback fields with text you write in the popup.
- Enforces a 40-character minimum after trimming leading and trailing spaces.
- Preserves existing comment text unless you enable **Replace existing comment text**.
- Skips non-standard groups such as personal contribution, attendance, percentage, and approximate-level questions.
- Never clicks Submit or calls form submission APIs.
- No analytics, tracking, backend, remote code, or network requests.
- Runs only after you click the extension button, using `activeTab` and `scripting`.

## Install (desktop Chrome)

1. Download the repository as a ZIP: <https://github.com/durrab64/qec-quickfill/archive/refs/heads/main.zip>
2. Extract the ZIP.
3. Open `chrome://extensions` in desktop Chrome.
4. Turn on **Developer mode**.
5. Click **Load unpacked** and select the extracted `qec-quickfill-main` folder (the folder that contains `manifest.json`).
6. Open the QEC evaluation page.
7. Click the extensions puzzle-piece icon and choose **QEC QuickFill**.
8. Choose a rating pattern, write your own comment (at least 40 characters), and click **Fill visible fields**.
9. Review every answer and submit manually only if it reflects your experience.

You can also clone the repository:

```bash
git clone https://github.com/durrab64/qec-quickfill.git
```

Then load the `qec-quickfill` folder as an unpacked extension.

There is no build step and no dependency installation.

## How it works

The extension uses conservative DOM heuristics:

- Radio inputs are grouped by their form owner and `name`, so identical names in different forms are not merged.
- A group is treated as a rating scale only when it contains values `1` through `5` and no other numeric values. Non-numeric options such as `N/A` do not disqualify a group.
- The nearest question text is read from a fieldset legend, table row, or question container. Groups without readable question text are skipped.
- Groups whose question text mentions personal contribution, attendance, percentage, or approximate level are skipped.
- Comment fields are detected from labels, `aria-label`, `aria-labelledby`, `placeholder`, `title`, `name`, and `id`. An unlabelled `<textarea>` may also use nearby row/question text. Text inputs require an explicit comment/remarks/feedback label or attribute.
- Existing answers and comments are preserved by default. The replacement checkboxes are opt-in.
- Comment fields with a `maxlength` below 40 are skipped.

## Limitations

- This is a desktop Chrome extension. Standard Google Chrome on Android does not support installing desktop Chrome extensions, and this project does not claim Android Chrome compatibility.
- Built for common `1`–`5` radio layouts. Custom widgets, iframes, shadow DOM, and dynamically rendered forms may not be detected.
- Question and comment detection is intentionally conservative. If the extension reports zero fields, the page may use a layout it does not recognize.
- The extension cannot know which answers are appropriate. Rating patterns are a convenience only.

## Safety and privacy

See [PRIVACY.md](PRIVACY.md). All processing happens locally in the active tab. No evaluation content is transmitted.

## Development

There is no build step. Edit the files and reload the extension in `chrome://extensions`.

Before proposing a change:

- Run `node --check popup.js`.
- Validate `manifest.json` with a JSON parser.
- Test with a sample form in desktop Chrome that includes `1`–`5` radios, a personal-contribution group, an attendance group, and comment fields.
- Confirm that a 39-character comment is rejected and a 40-character comment is accepted.
- Confirm that existing answers and comments are preserved by default.
- Confirm that no submit event fires and no network requests are made.

## License

MIT. See [LICENSE](LICENSE).
