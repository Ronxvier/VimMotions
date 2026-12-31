# VimMotions

Vim keybindings for text fields in Chrome. **Version 2.0.0**

VimMotions lets you move and edit with Vim commands in ordinary text boxes and rich text fields on the web, with the same commands in both.

https://github.com/user-attachments/assets/20addd85-0549-4404-918f-7b27b7d433fe

*The demo video was recorded with an earlier version.*

## Getting Started

1. Install VimMotions from the [Chrome Web Store](https://chromewebstore.google.com/detail/ejggdgkfjmoggjddkbbmgpkhakgbghmg?utm_source=item-share-cb).
2. Refresh any tabs that were already open.
3. Click into a text field. You start in **insert mode**, where typing works as usual.
4. Press `Escape` or the backtick (`` ` ``) to enter **normal mode**, where keys are Vim commands. The character under the cursor is highlighted (blank lines and empty fields show a block), and a `NORMAL` badge appears in the corner.
5. Press `i`, `a` or `A` to go back to typing.

## Commands

### Modes

| Key | Action |
|---|---|
| `Escape` or `` ` `` | Enter normal mode |
| `i` | Insert before the cursor |
| `a` | Insert after the cursor |
| `A` | Insert at the end of the line |

### Movement

| Key | Action |
|---|---|
| `h` `j` `k` `l` | Left, down, up, right |
| `w` | Start of the next word |
| `e` | End of the word |
| `b` | Back to the start of a word |
| `0` / `$` | Start / end of the line |
| `gg` / `G` | Start / end of the text |

In normal mode, the arrow keys, Home and End work as `h` `j` `k` `l`, `0` and `$`.

### Editing

| Key | Action |
|---|---|
| `x` | Delete the character under the cursor |
| `r` + character | Replace the character under the cursor |
| `dw` | Delete to the start of the next word |
| `de` | Delete to the end of the word |
| `d$` | Delete to the end of the line |
| `dd` | Delete the line |
| `u` | Undo |

Press `Escape` to cancel a half-typed command. Other character keys do nothing in normal mode, while browser shortcuts using Ctrl or Cmd still work.

## Changing the Normal Mode Key

Click the VimMotions icon in the toolbar, choose **Change key**, then press a key or a combination such as `Ctrl+[`. Your choice replaces both `Escape` and the backtick. **Reset** restores them.

If you pick a key that types a character, you won't be able to type that character in insert mode. This includes the backtick by default.

## Supported Fields

- Single-line inputs: text, search, URL, telephone, email, password and number
- Multi-line text boxes (`<textarea>`)
- Rich text fields (`contenteditable`)

Google Docs, code editors such as VS Code for the web, and fields inside embedded frames are not supported.

## Known Limitations

- `j` and `k` move by displayed line, so a long wrapped line takes several presses to cross.
- `b` follows the browser's word rules, which can differ from Vim around punctuation.
- After a delete leaves only spaces at the end of a line, the cursor moves to the last visible character, not onto the space as in Vim.
- The highlight is a real text selection, so pasting in normal mode replaces the highlighted character, and some sites may show their text selection toolbar.
- In rich text, using `de` on the first word of a line can hide the remaining space if the next word is formatted, such as bold.

## Permissions and Privacy

VimMotions runs on all sites so that it can work in any text field. It uses Chrome's `storage` permission only to save your normal mode key, which Chrome may sync between your devices. It does not collect or send what you type.

## Development

1. Clone or download this repository.
2. Open `chrome://extensions/` and turn on **Developer mode**.
3. Click **Load unpacked** and select the `Extension` folder.
4. After changing the code, reload the extension and refresh your tabs.

| File | Purpose |
|---|---|
| `content.js` | Listens for keys, tracks the focused field and shows the mode |
| `commands.js` | Defines every Vim command once, for all field types |
| `press.js` | Performs the virtual key presses that commands are built from |
| `content.css` | Shows a block caret where there is no character to highlight |
| `keys.js` | Names key presses, for the content script and the popup |
| `popup.html`, `popup.js` | The normal mode key setting |

See [CHANGELOG.md](CHANGELOG.md) for release history.


<img src="assets/img1.png" alt="VimMotions screenshot" style="width:75%;"/>

<img src="assets/img2.png" alt="VimMotions screenshot" style="width:75%;"/>

## License

Available under the [MIT License](LICENSE).
