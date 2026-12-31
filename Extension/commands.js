// Vim commands, written once for every kind of field.
// Add a command by adding its key sequence here.

let mode = "insert";
let goalColumn = null; // the column j and k aim for, kept across shorter lines

const commands = {
  h: () => { if (!isLineEdge(peek("Left"))) press("Left"); },
  l: () => { if (!isLineEdge(peek("Right"))) press("Right"); },
  j: () => moveLine("Down"),
  k: () => moveLine("Up"),
  w: () => { if (selectWord()) press("Right"); },
  b: () => press("Left", { word: true }),
  e: () => { if (selectToWordEnd()) { press("Right"); press("Left"); } },
  0: () => press("Home"),
  $: () => press("End"),
  gg: () => press("Home", { doc: true }),
  G: () => press("End", { doc: true }),

  i: () => { mode = "insert"; },
  a: () => { commands.l(); mode = "insert"; },
  A: () => { press("End"); mode = "insert"; },

  x: () => { if (!isLineEdge(peek("Right"))) deleteForward(); },
  dw: () => { if (selectWord({ stopAtLineEnd: true })) deleteForward(); },
  de: () => { if (selectToWordEnd()) deleteForward(); },
  d$: () => {
    press("End", { shift: true });
    if (selectedText()) deleteForward();
  },
  dd: deleteLine,
  u: () => {
    press("Undo");
    clearHighlight(); // undo leaves the restored text selected
  },
};

// Commands that take the next character typed, such as "rx".
const charCommands = {
  r: replaceChar,
};

function isCommand(keys) {
  return Object.hasOwn(commands, keys) ||
    ([...keys].length === 2 && Object.hasOwn(charCommands, keys[0]));
}

function isPartialCommand(keys) {
  return Object.hasOwn(charCommands, keys) ||
    Object.keys(commands).some((command) => command.startsWith(keys));
}

function enterNormalMode() {
  mode = "normal";
  goalColumn = null;
  if (hasSelection()) clearHighlight();
  else if (!isLineEdge(peek("Left"))) press("Left"); // as in Vim, step back onto the last character
  highlight();
}

// Commands always start from a plain caret. The highlight is only for show.
function runCommand(keys) {
  if (keys !== "j" && keys !== "k") goalColumn = null;
  clearHighlight();
  if (Object.hasOwn(commands, keys)) commands[keys]();
  else charCommands[keys[0]](keys.slice(1));
  if (mode === "normal") highlight();
}

// Selects the character under the cursor, like Vim's block cursor.
// On a blank line that is the line break. At the end of the text there may be
// nothing to select, and content.css shows a block caret instead.
function highlight() {
  if (hasSelection()) return;
  if (isLineEdge(peek("Right")) && !isLineEdge(peek("Left"))) press("Left");
  press("Right", { shift: true });
}

function clearHighlight() {
  if (hasSelection()) press("Left");
}

function moveLine(key) {
  if (goalColumn === null) {
    press("Home", { shift: true, line: true });
    goalColumn = selectedText().length;
    if (goalColumn) press("Right");
  }
  press(key);
  press("Home", { line: true });
  press("End", { shift: true, line: true });
  const length = selectedText().length;
  clearHighlight();
  const column = Math.min(goalColumn, length - 1);
  while (selectedText().length < column) press("Right", { shift: true });
  if (selectedText()) press("Right");
}

function isLineEdge(char) {
  return char === "" || char === "\n";
}

function charType(char) {
  if (/\s/.test(char)) return "space";
  return /[\p{L}\p{N}\p{M}_]/u.test(char) ? "word" : "punctuation";
}

// Selects from the caret to the start of the next word.
// Returns whether anything was selected.
function selectWord({ stopAtLineEnd = false } = {}) {
  let count = 0;
  let type = null;
  for (;;) {
    const char = extendChar("Right");
    if (!char) break;
    const next = charType(char);
    type ??= next;
    if ((next !== type && next !== "space") || (stopAtLineEnd && char === "\n")) {
      press("Left", { shift: true }); // went one too far
      break;
    }
    type = next;
    count++;
  }
  return count > 0;
}

// Selects through the last character of the current word, or of the next word
// if the cursor is already there. Returns whether anything was selected.
function selectToWordEnd() {
  if (!extendChar("Right")) return false;
  let type = "space";
  for (;;) {
    const char = extendChar("Right");
    if (!char) break;
    const next = charType(char);
    if (type !== "space" && next !== type) {
      press("Left", { shift: true }); // went one too far
      break;
    }
    type = next;
  }
  return true;
}

function replaceChar(char) {
  const old = extendChar("Right");
  if (isLineEdge(old)) {
    if (old) press("Left");
    return;
  }
  press("Type", { text: char });
  press("Left");
}

// Deletes, then makes sure the cursor lands on something visible: if only spaces
// are left before the end of the line, it moves to the last character before them.
function deleteForward() {
  press("Delete");
  const isSpace = (char) => !isLineEdge(char) && charType(char) === "space";
  let moved = 0; // characters right of where the cursor started
  while (isSpace(peek("Right"))) { press("Right"); moved++; }
  if (isLineEdge(peek("Right"))) {
    const end = moved;
    while (isSpace(peek("Left"))) { press("Left"); moved--; }
    if (!isLineEdge(peek("Left"))) {
      press("Left");
      return;
    }
    // Nothing but spaces on this line, so go back.
    while (moved < end) { press("Right"); moved++; }
  }
  for (; moved > 0; moved--) press("Left");
  for (; moved < 0; moved++) press("Right");
}

function deleteLine() {
  press("Home");
  press("End", { shift: true });
  if (selectedText()) press("Delete");
  if (peek("Right")) {
    press("Delete"); // the line break after this line
  } else if (peek("Left")) {
    press("Backspace"); // last line: remove the break before it instead
    press("Home");
  }
}
