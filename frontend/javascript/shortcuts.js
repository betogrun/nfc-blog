// The keyboard shortcuts' help (#203): a modal <dialog> listing the keys, rendered on every page
// by the KeyboardShortcuts component from src/_data/shortcuts.json. ? opens it (keyboard.js, as
// help_key.js decides), and so does the keyboard icon in the header, which this script shows:
// without JavaScript there are no shortcuts to list. Esc, the close button or a click outside the
// list closes it, and focus goes back to what had it, the icon or a link in the page (modal.js).
//
// Its first control switches the single-key shortcuts (h, l, j, k, gg, G, / and ?) off and on
// (WCAG 2.1.4); keyboard.js asks singleKeysOff() on each press, and key_guards.js leaves those
// keys alone while they are off. While they are, <html data-single-keys="off"> keeps the header's
// icon in view on any device, since ? no longer opens the list to turn them back on.
import { setupModal, showModal } from "./modal"
import { saveSingleKeys, singleKeysOn } from "./single_keys"

const DIALOG = "dialog#shortcuts"

let singleKeys = singleKeysOn(storage())

export const singleKeysOff = () => !singleKeys

export function setupShortcuts() {
  const dialog = document.querySelector(DIALOG)
  if (!dialog) return

  const button = document.querySelector(".shortcuts-link")
  if (button) {
    button.hidden = false
    button.addEventListener("click", () => openShortcuts())
  }

  dialog.querySelector(".shortcuts-close").addEventListener("click", () => dialog.close())

  const toggle = dialog.querySelector(".shortcuts-switch")
  const show = () => {
    toggle.setAttribute("aria-pressed", String(singleKeys))
    if (singleKeys) delete document.documentElement.dataset.singleKeys
    else document.documentElement.dataset.singleKeys = "off"
  }
  toggle.addEventListener("click", () => {
    singleKeys = !singleKeys
    saveSingleKeys(storage(), singleKeys)
    show()
  })
  show()

  setupModal(dialog)
}

// Opens the list, unless it is already open or the page has none; returns whether it opened.
export function openShortcuts() {
  const dialog = document.querySelector(DIALOG)
  if (!dialog || dialog.open) return false

  showModal(dialog)
  dialog.scrollTop = 0
  dialog.focus({ preventScroll: true })
  return true
}

// localStorage, or null where the browser refuses it.
function storage() {
  try {
    return window.localStorage
  } catch {
    return null
  }
}
