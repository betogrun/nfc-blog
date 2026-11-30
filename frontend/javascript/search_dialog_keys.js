// The keys inside the search dialog (#208), and which clicks on the magnifier open it, kept apart
// from the DOM so test/javascript/search_dialog_keys.test.js can run them under `node --test`.
//
// Where focus is in the dialog is an index: -1 for the field, 0 and up for the results' links.
import { characterKey, systemShortcut } from "./key_guards.js"

const FIELD = -1

// ↓ and ↑ move focus from the field through the results and back, without wrapping. Returns the
// index to focus, or null to leave the key to the browser.
export function resultStep(event, index, count) {
  if (event.isComposing || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return null

  if (event.key === "ArrowDown") return index + 1 < count ? index + 1 : null
  if (event.key === "ArrowUp") return index > FIELD ? index - 1 : null
  return null
}

// A key that types or deletes text, pressed on a result, belongs to the field: focus goes back
// there and the browser types the key into it.
export function backToField(event, index) {
  if (index === FIELD || event.isComposing) return false

  return event.key === "Backspace" || (characterKey(event) && !systemShortcut(event))
}

// A plain click on the magnifier opens the dialog. A click that asks for a new tab or window
// (Ctrl, Cmd, Shift, Alt, or a button but the main one) is the link's, and goes to the page.
export function opensDialog({ button, ctrlKey, metaKey, shiftKey, altKey }) {
  return button === 0 && !ctrlKey && !metaKey && !shiftKey && !altKey
}
