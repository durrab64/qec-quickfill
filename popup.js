const comment = document.getElementById("comment");
const count = document.getElementById("count");
const status = document.getElementById("status");
comment.addEventListener("input", () => count.textContent = comment.value.length);

document.getElementById("fill").addEventListener("click", async () => {
  const text = comment.value.trim();
  if (text.length < 40) {
    status.textContent = "Please enter a comment of at least 40 characters.";
    return;
  }
  const pattern = document.getElementById("pattern").value;
  status.textContent = "Checking the current page…";
  try {
    const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
    if (!tab?.id) throw new Error("No active tab found.");
    const results = await chrome.scripting.executeScript({
      target: {tabId: tab.id},
      func: fillQecFields,
      args: [pattern, text]
    });
    const result = results?.[0]?.result;
    status.textContent = result
      ? `Done. Ratings filled: ${result.ratings}. Comment fields filled: ${result.comments}. Skipped groups: ${result.skipped}. Nothing submitted.`
      : "Could not read the page. Refresh it and try again.";
  } catch (e) {
    status.textContent = `Could not fill this page: ${e.message}`;
  }
});

function fillQecFields(pattern, commentText) {
  const visible = el => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  const radios = [...document.querySelectorAll('input[type="radio"]')].filter(visible);
  const groups = new Map();
  for (const r of radios) {
    if (!r.name) continue;
    if (!groups.has(r.name)) groups.set(r.name, []);
    groups.get(r.name).push(r);
  }

  let ratings = 0, skipped = 0, alternatingIndex = 0;
  for (const group of groups.values()) {
    const values = new Set(group.map(r => String(r.value).trim()));
    if (!["1","2","3","4","5"].every(v => values.has(v))) { skipped++; continue; }

    const container = group[0].closest("tr") || group[0].closest("fieldset") || group[0].parentElement;
    const question = (container?.innerText || "").toLowerCase();

    // Avoid personal-contribution, attendance, and percentage questions.
    if (/contribution|percentage|approximate level|attendance|your own/i.test(question)) {
      skipped++; continue;
    }

    const value = pattern === "alternate"
      ? (alternatingIndex++ % 2 === 0 ? "5" : "4")
      : pattern;
    const target = group.find(r => String(r.value).trim() === value);
    if (!target || target.disabled) { skipped++; continue; }

    target.click();
    ratings++;
  }

  let comments = 0;
  const fields = [...document.querySelectorAll("textarea, input[type='text']")].filter(visible);
  for (const field of fields) {
    const parentText = [
      field.getAttribute("aria-label") || "",
      field.getAttribute("placeholder") || "",
      [...(field.labels || [])].map(l => l.innerText).join(" "),
      field.closest("tr")?.innerText || "",
      field.parentElement?.innerText || ""
    ].join(" ").toLowerCase();

    if (!/comment|remarks|feedback/i.test(parentText)) continue;
    const setter = Object.getOwnPropertyDescriptor(
      Object.getPrototypeOf(field), "value"
    )?.set;
    if (setter) setter.call(field, commentText);
    else field.value = commentText;
    field.dispatchEvent(new Event("input", {bubbles:true}));
    field.dispatchEvent(new Event("change", {bubbles:true}));
    comments++;
  }

  return {ratings, comments, skipped};
}