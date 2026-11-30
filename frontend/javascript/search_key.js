// When a key opens search (#159, #208), kept apart from the DOM so test/javascript/search_key.test.js
// can run it under `node --test`.
//
// `event` is the keydown event (or an object with its fields). `focus` describes the focused
// element: its `tagName` and `isContentEditable`, and `inDialog`, set while a modal dialog (an
// enlarged image, #164) covers the page. Returns true when the key should open search: / typed
// however the layout types it, or Ctrl+K or Cmd+K, the docs sites' convention, which carries a
// modifier and so stays on with the single-key shortcuts off. The guards it shares with the
// other keys are in key_guards.js.
import { handledElsewhere, systemShortcut, typing } from "./key_guards.js"

export function opensSearch(event, focus) {
  if (event.key !== "/" && !commandK(event)) return false
  if (handledElsewhere(event, focus) || typing(focus)) return false

  return event.key === "/" ? !systemShortcut(event) : true
}

// Ctrl+K or Cmd+K, one of them alone: Ctrl+Alt is AltGr, typing a character, and Ctrl+Shift+K
// opens Firefox's console. K is "K" with Caps Lock on.
export function commandK({ key, ctrlKey, metaKey, altKey, shiftKey }) {
  return key.toLowerCase() === "k" && ctrlKey !== metaKey && !altKey && !shiftKey
}
