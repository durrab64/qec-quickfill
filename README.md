# QEC QuickFill 1.0

## Desktop Chrome installation
1. Extract `QEC-QuickFill.zip`.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode**.
4. Choose **Load unpacked**.
5. Select the extracted `qec_quickfill` folder.
6. Open the NUML QEC evaluation page.
7. Click the puzzle-piece Extensions icon, then **QEC QuickFill**.
8. Choose the rating pattern and comment, then click **Fill visible fields**.
9. Review every answer and submit manually if appropriate.

## Mobile Chrome (Android)
Google Chrome for Android does not currently support installing desktop Chrome extensions.
The extension ZIP will not install in Android Chrome.

For Android Chrome, the practical alternatives are:
- Use a browser that supports extensions (for example, Kiwi, subject to its current compatibility), then install/load the extension if that browser supports unpacked extensions; or
- Use desktop Chrome for the autofill step.

A bookmarklet can sometimes run in mobile Chrome, but bookmarklet execution is fragile, can be blocked by portal scripts, and is not a dependable extension replacement. This package intentionally does not pretend that desktop extension files work in Android Chrome.

## Safety and limitations
- Uses `activeTab` and `scripting`; it runs only after you click the extension on the active tab.
- No host permissions, analytics, network requests, storage, or external services.
- Never clicks Submit or any form submission control.
- Only detects visible radio groups with values 1–5 and fields whose nearby labels mention comment/remarks/feedback.
- Alternating 5/4 is a convenience pattern, not an assessment of teaching quality. Review and change answers so they reflect your actual experience.
- Some portal layouts may need selector adjustments. If the extension reports zero fields, share a screenshot of the actual form section (hide personal information).
