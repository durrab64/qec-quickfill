# Contributing

Thanks for helping improve QEC QuickFill.

## Ground rules

- Keep all processing local to the user's browser.
- Do not add analytics, tracking, telemetry, remote code, external APIs, or a backend.
- Never add automatic form submission or code that clicks a Submit control.
- Do not hard-code, fabricate, or silently assign answers to subjective questions.
- Rating and comment choices must remain user-controlled.
- Do not include real student data, personal information, credentials, or screenshots with personal details in issues or pull requests.
- Keep permissions minimal. Document any new permission and why it is required.
- Preserve the existing QEC QuickFill branding and the lightweight, dependency-free structure.

## Development

There is no build step or dependency installation.

1. Open `chrome://extensions` in desktop Chrome.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select this folder.
4. After editing, click the reload button for the extension.

## Testing

Use a sample form that includes:

- At least two `1`–`5` radio groups, including groups with the same `name` in different forms.
- A personal-contribution group and an attendance group.
- A comment textarea, an unlabelled textarea near a "Comments" label, and a non-comment text input.
- A submit button and a submit event listener.

Check that:

- `node --check popup.js` passes.
- `manifest.json` is valid JSON and still requests only `activeTab` and `scripting`.
- A 39-character comment is rejected and a 40-character comment is accepted.
- Existing answers and comment text are preserved unless the replacement checkbox is enabled.
- The submit event count remains zero.
- No network requests are made.

## Pull requests

Keep changes focused, explain the behavior change, and describe how you tested it. By contributing, you agree that your contributions are licensed under the MIT License.
