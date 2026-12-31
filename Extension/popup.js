const current = document.getElementById("current");
const change = document.getElementById("change");
const reset = document.getElementById("reset");
const note = document.getElementById("note");
let listening = false;

function show(keys) {
  current.replaceChildren(...keys.flatMap((key, i) => {
    const kbd = document.createElement("kbd");
    kbd.textContent = key;
    return i ? [" or ", kbd] : [kbd];
  }));
}

function setListening(on) {
  listening = on;
  change.textContent = on ? "Press a key…" : "Change key";
}

async function save(keys, message) {
  setListening(false);
  try {
    await chrome.storage.sync.set({ normalKeys: keys });
    show(keys);
    note.textContent = message;
  } catch (error) {
    note.textContent = `Couldn't save: ${error.message}`;
  }
}

change.addEventListener("click", () => {
  note.textContent = "";
  setListening(!listening);
});

reset.addEventListener("click", () => save(DEFAULT_NORMAL_KEYS, "Reset to the default keys."));

document.addEventListener("keydown", (event) => {
  if (!listening) return;
  event.preventDefault();
  event.stopPropagation();
  const key = keyName(event);
  if (!key) return; // a modifier on its own: keep waiting
  const typesText = key.length === 1 || key === "Space";
  save([key], typesText ? `Saved. You won't be able to type "${key}" in insert mode.` : "Saved.");
}, true);

chrome.storage.sync.get({ normalKeys: DEFAULT_NORMAL_KEYS }).then(({ normalKeys }) => show(normalKeys));
