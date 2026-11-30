// When / opens search (#159), kept apart from the DOM so test/javascript/search_key.test.js can
// run it under `node --test`.
//
// `event` is the keydown event (or an object with its fields). `focus` describes the focused
// element: its `tagName` and `isContentEditable`, and `inDialog`, set while a modal dialog (an
// enlarged image, #164) covers the page. Returns true when / should open search. The guards it
// shares with the other keys are in key_guards.js.
import { handledElsewhere, typing } from "./key_guards.js"

export function opensSearch(event, focus) {
  if (event.key !== "/") return false
  if (handledElsewhere(event, focus) || typing(focus)) return false

  return !shortcut(event)
}

// Cmd, Ctrl or Alt on its own makes a browser or system shortcut. Shift and AltGr (reported as
// Ctrl+Alt) are how some keyboard layouts type the / itself.
function shortcut({ metaKey, ctrlKey, altKey }) {
  return metaKey || ctrlKey !== altKey
}
