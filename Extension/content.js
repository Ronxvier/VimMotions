const TEXT_INPUTS = ["text", "search", "url", "tel", "email", "password", "number"];
// Keys that keep their normal behaviour in normal mode.
const PASS_THROUGH = /^(Escape|Tab|Arrow\w+|Home|End|Page\w+|F\d+|Shift|Control|Alt|Meta|CapsLock)$/;
const ALIASES = { ArrowLeft: "h", ArrowDown: "j", ArrowUp: "k", ArrowRight: "l", Home: "0", End: "$" };

let normalKeys = DEFAULT_NORMAL_KEYS; // set in the popup
chrome.storage.sync.get({ normalKeys }).then((saved) => { normalKeys = saved.normalKeys; });
chrome.storage.onChanged.addListener((changes) => {
  if (changes.normalKeys) normalKeys = changes.normalKeys.newValue ?? DEFAULT_NORMAL_KEYS;
});

let pending = ""; // the start of a multi-key command, such as the "d" in "dw"

function isTextField(el) {
  if (!el) return false;
  if (el.tagName === "INPUT") return TEXT_INPUTS.includes(el.type);
  return el.tagName === "TEXTAREA" || el.isContentEditable;
}

document.addEventListener("keydown", (event) => {
  restores = 0;
  if (!isTextField(document.activeElement) || event.isComposing) return;

  if (mode === "insert") {
    if (!normalKeys.includes(keyName(event))) return;
    enterNormalMode();
    pending = "";
  } else {
    if (event.ctrlKey || event.metaKey) return;
    if (/^(Shift|Alt|CapsLock)$/.test(event.key)) return;
    if (pending && event.key.length > 1) {
      // Escape, arrows and so on cancel a half-typed command.
      pending = "";
      event.preventDefault();
      event.stopImmediatePropagation();
      updateBadge();
      return;
    }
    const key = (!event.shiftKey && !event.altKey && ALIASES[event.key]) || event.key;
    if (PASS_THROUGH.test(key)) return;
    pending += key;
    if (isCommand(pending)) {
      const keys = pending;
      pending = "";
      runCommand(keys);
    } else if (!isPartialCommand(pending)) {
      pending = "";
    }
  }
  event.preventDefault();
  event.stopImmediatePropagation();
  updateBadge();
}, true);

// Clicks, Tab and the site itself can move the cursor or clear the highlight,
// often just after an edit, so put it back whenever it goes missing.
const MAX_RESTORES = 10; // per user action, in case a site keeps clearing it
let restores = 0;
let mouseDown = false; // don't interfere while text is being dragged over

function restoreHighlight() {
  if (mode !== "normal" || mouseDown || !isTextField(document.activeElement)) return;
  if (hasSelection() || restores >= MAX_RESTORES) return;
  restores++;
  highlight();
}
document.addEventListener("selectionchange", restoreHighlight, true);
window.addEventListener("mousedown", () => { mouseDown = true; restores = 0; goalColumn = null; }, true);
window.addEventListener("mouseup", () => { mouseDown = false; setTimeout(restoreHighlight); }, true);
window.addEventListener("blur", () => { mouseDown = false; });

// Mode indicator, shown only while a text field is in normal mode.
const badge = document.createElement("div");
badge.style.cssText =
  "all:initial;position:fixed;right:16px;bottom:16px;padding:4px 10px;border-radius:4px;" +
  "background:#1a73e8;color:#fff;font:600 12px system-ui;z-index:2147483647;pointer-events:none";

function updateBadge() {
  document.documentElement.toggleAttribute("data-vimmotions-normal", mode === "normal");
  if (mode === "normal" && isTextField(document.activeElement)) {
    badge.textContent = pending ? `NORMAL  ${pending}` : "NORMAL";
    document.documentElement.append(badge);
  } else {
    badge.remove();
  }
}

document.addEventListener("focusin", () => {
  pending = "";
  goalColumn = null;
  restores = 0;
  updateBadge();
  setTimeout(restoreHighlight);
}, true);
document.addEventListener("focusout", () => setTimeout(updateBadge), true);
