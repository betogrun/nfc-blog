// When the keyboard's keys (#154, #159, #199, #203) leave a key alone, shared by arrow_link.js,
// search_key.js, vim_keys.js and help_key.js and kept apart from the DOM so they run under
// `node --test`.
//
// `event` is the keydown event (or an object with its fields). `focus` describes where focus
// is: the focused element's `tagName` and `isContentEditable`, `inScrollableCode`, set when it
// sits in a code block that scrolls sideways, `inDialog`, set while a modal dialog (an
// enlarged image, #164, or the keyboard shortcuts, #203) covers the page, and `singleKeysOff`,
// set when the reader turned the single-key shortcuts off in that list (#203, single_keys.js).

// Where a key types a character or moves a text cursor or a choice.
const TYPING = new Set(["INPUT", "TEXTAREA", "SELECT"])

// The key belongs to someone else: it was already handled (a Vim extension such as Vimium
// cancels the keys it uses), it is part of text an input method is composing, a dialog covers
// the page and the page behind it waits, or it types a character and the reader turned those
// keys off (WCAG 2.1.4: speech input and stray presses type them by accident). Ctrl+K (#208)
// types none, so it stays on.
export function handledElsewhere(event, focus) {
  return event.defaultPrevented || event.isComposing || focus.inDialog ||
    Boolean(focus.singleKeysOff && characterKey(event) && !systemShortcut(event))
}

// A key that types a character (h, G, /, ?), as against a named key such as ArrowLeft or Escape.
// With Ctrl, Alt or Cmd alone (systemShortcut) it makes a shortcut instead.
export function characterKey(event) {
  return [...event.key].length === 1
}

export function typing(focus) {
  return TYPING.has(focus.tagName) || focus.isContentEditable
}

// Cmd, Ctrl or Alt on its own makes a browser or system shortcut. Shift and AltGr (reported as
// Ctrl+Alt) are how some keyboard layouts type a character such as / or ?, so they don't count.
export function systemShortcut({ metaKey, ctrlKey, altKey }) {
  return metaKey || ctrlKey !== altKey
}
