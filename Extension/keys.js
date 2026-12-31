// Shared by the content script and the popup.

const DEFAULT_NORMAL_KEYS = ["Escape", "`"];

// Names a key press, such as "Escape", "`" or "Ctrl+[".
// Returns "" for presses that can't be a shortcut on their own.
function keyName(event) {
  if (["Shift", "Control", "Alt", "Meta", "CapsLock", "Dead", "Process", "Unidentified"].includes(event.key)) return "";
  const parts = [];
  if (event.ctrlKey) parts.push("Ctrl");
  if (event.altKey) parts.push("Alt");
  if (event.metaKey) parts.push("Meta");
  // For printable keys, Shift already shows in the character itself.
  if (event.shiftKey && event.key.length > 1) parts.push("Shift");
  parts.push(event.key === " " ? "Space" : event.key);
  return parts.join("+");
}
