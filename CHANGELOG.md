# Changelog

## 2.0.0

First full release. All field types now share one set of commands.

### Added
- `e`, `$`, `d$`, `de`, `r` and `u`.
- `gg` and `G` in rich text fields.
- `Escape` enters normal mode, alongside the backtick.
- A toolbar popup for choosing a different normal mode key.
- A `NORMAL` badge while a text field is in normal mode.
- Blank lines and empty fields show a block cursor in normal mode.
- Arrow keys, Home and End work as motions in normal mode.

### Changed
- `x`, `h` and `l` stop at the ends of a line.
- `dw` also deletes the space after the word.
- After a delete at the end of a line, the cursor lands on the last visible character.
- `j` and `k` move by displayed line and remember their column.
- Tab and browser shortcuts using Ctrl or Cmd work in normal mode.
- Uses Chrome's `storage` permission to save the normal mode key.

### Fixed
- Moving across blank lines and mixed `<div>` and `<br>` content in rich text fields.
- Edits in text boxes keep the browser's undo history and notify the page.
- The highlight comes back if a site clears it after an edit.
- Checkboxes, buttons and other non-text inputs are no longer affected.

## 1.022

- Added `x`, `dw` and `dd`.

## 1.02

- Added highlighting to show the current mode.

## 1.01

- Added `b`, `0` and `A`.
