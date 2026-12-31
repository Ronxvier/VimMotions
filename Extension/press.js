// The only file that knows how to act on the page. Commands are written as
// "virtual key presses", so a new kind of editor (such as Google Docs) only
// needs support here, not a second set of commands.

function press(key, { shift = false, word = false, line = false, doc = false, text = "" } = {}) {
  const go = (direction, unit) =>
    window.getSelection().modify(shift ? "extend" : "move", direction, unit);
  switch (key) {
    case "Left":      return go("backward", word ? "word" : "character");
    case "Right":     return go("forward", "character");
    case "Up":        return go("backward", "line");
    case "Down":      return go("forward", "line");
    // "line" means the displayed line; otherwise a wrapped line counts as one.
    case "Home":      return go("backward", doc ? "documentboundary" : line ? "lineboundary" : "paragraphboundary");
    case "End":       return go("forward", doc ? "documentboundary" : line ? "lineboundary" : "paragraphboundary");
    // execCommand is deprecated, but it is the only way to edit that keeps
    // native undo and fires the input events that sites listen for.
    case "Delete":    return document.execCommand("forwardDelete");
    case "Backspace": return document.execCommand("delete");
    case "Type":      return document.execCommand("insertText", false, text);
    case "Undo":      return document.execCommand("undo");
  }
}

function selectedText() {
  return window.getSelection().toString();
}

// A selected line break may have no text, so also compare the two ends.
function hasSelection() {
  const { selectionStart, selectionEnd } = document.activeElement;
  return selectedText() !== "" || selectionStart !== selectionEnd ||
    (selectionStart === undefined && !window.getSelection().isCollapsed);
}

// Extends the selection by one character and returns that character,
// "\n" at a line break, or "" if there is nothing further that way.
function extendChar(key) {
  const sel = window.getSelection();
  const before = selectedText();
  const { focusNode, focusOffset } = sel;
  press(key, { shift: true });
  const after = selectedText();
  if (after.length > before.length) {
    return key === "Right" ? after[before.length] : after[0];
  }
  // Moving between blocks may not add any text to the selection.
  return sel.focusNode !== focusNode || sel.focusOffset !== focusOffset ? "\n" : "";
}

// Reads the character beside the caret, leaving the caret where it was.
function peek(key) {
  const char = extendChar(key);
  // Moving a selection collapses it to the edge on that side.
  if (char) press(key === "Right" ? "Left" : "Right");
  return char;
}
