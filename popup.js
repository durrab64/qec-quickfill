"use strict";

const MIN_COMMENT_LENGTH = 40;
const commentField = document.getElementById("comment");
const count = document.getElementById("count");
const status = document.getElementById("status");
const patternSelect = document.getElementById("pattern");
const replaceRatings = document.getElementById("replaceRatings");
const replaceComments = document.getElementById("replaceComments");
const fillButton = document.getElementById("fill");

function commentLength(value) {
  return value.trim().length;
}

function setStatus(message, kind = "") {
  status.textContent = message;
  status.dataset.kind = kind;
}

function plural(value, singular, pluralForm = `${singular}s`) {
  return value === 1 ? singular : pluralForm;
}

function formatResult(result) {
  const totalFilled = result.ratings + result.comments;
  if (totalFilled === 0 && result.preservedRatings === 0 && result.preservedComments === 0) {
    let message = "No eligible rating groups or comment fields were found on this page.";
    if (result.skippedGroups || result.skippedComments) {
      message += ` Skipped ${result.skippedGroups} non-standard rating ${plural(result.skippedGroups, "group")} and ${result.skippedComments} comment ${plural(result.skippedComments, "field")}.`;
    }
    return `${message} Nothing was submitted.`;
  }

  let message = `Filled ${result.ratings} rating ${plural(result.ratings, "group")} and ${result.comments} comment ${plural(result.comments, "field")}.`;
  if (result.preservedRatings || result.preservedComments) {
    message += ` Preserved ${result.preservedRatings} existing rating ${plural(result.preservedRatings, "group")} and ${result.preservedComments} existing comment ${plural(result.preservedComments, "field")}.`;
  }
  if (result.skippedGroups) {
    message += ` Skipped ${result.skippedGroups} non-standard rating ${plural(result.skippedGroups, "group")}.`;
  }
  if (result.skippedComments) {
    message += ` Skipped ${result.skippedComments} comment ${plural(result.skippedComments, "field")} that cannot hold ${MIN_COMMENT_LENGTH} characters.`;
  }
  return `${message} Nothing was submitted.`;
}

function updateCommentCount() {
  const length = commentLength(commentField.value);
  count.textContent = `${length} / ${MIN_COMMENT_LENGTH} characters minimum`;
  count.classList.toggle("met", length >= MIN_COMMENT_LENGTH);
  commentField.setAttribute("aria-invalid", length > 0 && length < MIN_COMMENT_LENGTH ? "true" : "false");
}

commentField.addEventListener("input", updateCommentCount);
updateCommentCount();

fillButton.addEventListener("click", async () => {
  const pattern = patternSelect.value;
  const text = commentField.value.trim();

  if (!pattern) {
    setStatus("Choose a rating pattern first.", "error");
    patternSelect.focus();
    return;
  }
  if (text.length < MIN_COMMENT_LENGTH) {
    setStatus(`Write a comment of at least ${MIN_COMMENT_LENGTH} characters (currently ${text.length}).`, "error");
    commentField.focus();
    return;
  }

  fillButton.disabled = true;
  setStatus("Checking the current page…");
  try {
    const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
    if (!tab?.id) throw new Error("No active tab found.");
    const results = await chrome.scripting.executeScript({
      target: {tabId: tab.id},
      func: fillQecFields,
      args: [pattern, text, replaceRatings.checked, replaceComments.checked]
    });
    const result = results?.[0]?.result;
    if (!result) {
      setStatus("Could not read the page. Refresh it and try again.", "error");
      return;
    }
    setStatus(formatResult(result), "success");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    setStatus(`Could not fill this page: ${message}`, "error");
  } finally {
    fillButton.disabled = false;
  }
});

// This function is injected into the active page. It must remain self-contained:
// Chrome serializes its source, so it cannot reference anything outside its body.
function fillQecFields(pattern, commentText, replaceRatings, replaceComments) {
  "use strict";

  const MIN = 40;
  const COMMENT_WORDS = /\b(?:comments?|remarks?|feedback)\b/i;
  const NON_STANDARD = /\b(?:personal|own|your|student'?s)\s+contribution\b|\bcontribution\s+(?:to|of)\b|\battendance\b|\bpercentage\b|\bapproximate\s+level\b/i;

  if (!["alternate", "4", "5"].includes(pattern)) {
    throw new Error("Invalid rating pattern.");
  }
  if (typeof commentText !== "string" || commentText.trim().length < MIN) {
    throw new Error(`Comment must be at least ${MIN} characters.`);
  }
  const comment = commentText.trim();

  const normalize = value => String(value ?? "").replace(/\s+/g, " ").trim();
  const visible = element => {
    if (!element || element.hidden) return false;
    const style = window.getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden" || style.visibility === "collapse") {
      return false;
    }
    return !!(element.offsetWidth || element.offsetHeight || element.getClientRects().length);
  };
  const textOf = element => normalize(element?.innerText || element?.textContent || "");
  const meaningful = text => /[a-z]/i.test(text);

  // Radio groups are defined by form owner plus name, not by name alone.
  const groupsByForm = new Map();
  for (const radio of document.querySelectorAll('input[type="radio"]')) {
    if (!radio.name || !visible(radio)) continue;
    const form = radio.form || null;
    let groupsByName = groupsByForm.get(form);
    if (!groupsByName) {
      groupsByName = new Map();
      groupsByForm.set(form, groupsByName);
    }
    if (!groupsByName.has(radio.name)) groupsByName.set(radio.name, []);
    groupsByName.get(radio.name).push(radio);
  }

  const questionFor = group => {
    const first = group[0];
    const fieldset = first.closest("fieldset");
    if (fieldset) {
      const legendText = textOf(fieldset.querySelector(":scope > legend"));
      if (meaningful(legendText)) return legendText;
    }
    const row = first.closest("tr");
    if (row) {
      const rowText = textOf(row);
      if (meaningful(rowText)) return rowText;
    }
    const container = first.closest(".form-group, .question, [role='group'], li, [class*='question']");
    if (container) {
      const containerText = textOf(container);
      if (meaningful(containerText)) return containerText;
    }
    let node = first.parentElement;
    for (let depth = 0; node && depth < 4; depth += 1, node = node.parentElement) {
      const hasOtherControl = [...node.querySelectorAll("input, textarea, select, button")]
        .some(control => !group.includes(control));
      if (hasOtherControl) continue;
      const nodeText = textOf(node);
      if (meaningful(nodeText) && nodeText.length <= 300) return nodeText;
    }
    return "";
  };

  let ratings = 0;
  let preservedRatings = 0;
  let skippedGroups = 0;
  let alternateIndex = 0;

  for (const groupsByName of groupsByForm.values()) {
    for (const group of groupsByName.values()) {
      const values = group.map(radio => normalize(radio.value));
      const hasOneToFive = ["1", "2", "3", "4", "5"].every(value => values.includes(value));
      const hasOtherNumber = values.some(value => /^\d+$/.test(value) && !/^[1-5]$/.test(value));
      if (!hasOneToFive || hasOtherNumber) continue;

      const question = questionFor(group);
      if (!question || NON_STANDARD.test(question)) {
        skippedGroups += 1;
        continue;
      }

      if (!replaceRatings && group.some(radio => radio.checked)) {
        preservedRatings += 1;
        continue;
      }

      const value = pattern === "alternate"
        ? (alternateIndex % 2 === 0 ? "5" : "4")
        : pattern;
      const target = group.find(radio => normalize(radio.value) === value);
      if (!target || target.disabled) {
        skippedGroups += 1;
        continue;
      }

      if (!target.checked) {
        target.click();
        if (!target.checked) {
          target.checked = true;
          target.dispatchEvent(new Event("input", {bubbles: true}));
          target.dispatchEvent(new Event("change", {bubbles: true}));
        }
      }

      if (target.checked) {
        ratings += 1;
        if (pattern === "alternate") alternateIndex += 1;
      } else {
        skippedGroups += 1;
      }
    }
  }

  const labelTextFor = field => {
    const parts = [];
    if (field.labels) {
      for (const label of field.labels) parts.push(textOf(label));
    }
    const ariaLabel = field.getAttribute("aria-label");
    if (ariaLabel) parts.push(normalize(ariaLabel));
    const labelledBy = field.getAttribute("aria-labelledby");
    if (labelledBy) {
      for (const id of labelledBy.split(/\s+/)) {
        if (!id) continue;
        const node = document.getElementById(id);
        if (node) parts.push(textOf(node));
      }
    }
    return normalize(parts.join(" "));
  };

  const nearbyTextFor = field => {
    const container = field.closest("tr, fieldset, li, .form-group, .question, [class*='question']");
    return container ? textOf(container).slice(0, 600) : "";
  };

  const isCommentField = field => {
    const explicitText = normalize([
      field.getAttribute("aria-label") || "",
      field.getAttribute("placeholder") || "",
      field.getAttribute("title") || "",
      field.name || "",
      field.id || "",
      labelTextFor(field)
    ].join(" "));
    if (COMMENT_WORDS.test(explicitText)) return true;
    return field.tagName === "TEXTAREA" && COMMENT_WORDS.test(nearbyTextFor(field));
  };

  let comments = 0;
  let preservedComments = 0;
  let skippedComments = 0;

  for (const field of document.querySelectorAll("textarea, input[type='text'], input:not([type])")) {
    if (!visible(field) || field.disabled || field.readOnly) continue;
    if (!isCommentField(field)) continue;

    const maxLengthAttribute = field.getAttribute("maxlength");
    if (maxLengthAttribute !== null) {
      const maxLength = Number(maxLengthAttribute);
      if (Number.isFinite(maxLength) && maxLength > 0 && maxLength < MIN) {
        skippedComments += 1;
        continue;
      }
    }

    if (field.value === comment) {
      preservedComments += 1;
      continue;
    }
    if (field.value.trim() && !replaceComments) {
      preservedComments += 1;
      continue;
    }

    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value")?.set;
    if (setter) setter.call(field, comment);
    else field.value = comment;
    field.dispatchEvent(new Event("input", {bubbles: true}));
    field.dispatchEvent(new Event("change", {bubbles: true}));
    comments += 1;
  }

  return {ratings, comments, preservedRatings, preservedComments, skippedGroups, skippedComments};
}
