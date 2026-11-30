// When ? opens the keyboard shortcuts (#203), kept apart from the DOM so
// test/javascript/help_key.test.js can run it under `node --test`.
//
// `event` is the keydown event (or an object with its fields). `focus` describes the focused
// element, as key_guards.js reads it. Returns true when ? should open the list of shortcuts: as
// / does, anywhere but in a field, typed however the keyboard layout types it, and not while a
// dialog (the list itself included) is open or something else, such as Vimium, took the key.
import { handledElsewhere, systemShortcut, typing } from "./key_guards.js"

export function opensHelp(event, focus) {
  if (event.key !== "?") return false
  if (handledElsewhere(event, focus) || typing(focus)) return false

  return !systemShortcut(event)
}
