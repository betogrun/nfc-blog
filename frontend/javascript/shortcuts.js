// The keyboard shortcuts' help (#203): a modal <dialog> listing the keys, rendered on every page
// by the KeyboardShortcuts component from src/_data/shortcuts.json. ? opens it (keyboard.js, as
// help_key.js decides), and so does the footer's button, which this script shows: without
// JavaScript there are no shortcuts to list. Esc, the close button or a click outside the list
// closes it, and focus goes back to what had it, the footer's button or a link in the page.
//
// Its first control switches the single-key shortcuts (h, l, j, k, gg, G, / and ?) off and on
// (WCAG 2.1.4); keyboard.js asks singleKeysOff() on each press, and key_guards.js leaves those
// keys alone while they are off. While they are, <html data-single-keys="off"> keeps the footer's
// button in view on any device, since ? no longer opens the list to turn them back on.
import { saveSingleKeys, singleKeysOn } from "./single_keys"

const DIALOG = "dialog#shortcuts"

let opener = null
let singleKeys = singleKeysOn(storage())

export const singleKeysOff = () => !singleKeys

export function setupShortcuts() {
  const dialog = document.querySelector(DIALOG)
  if (!dialog) return

  const button = document.querySelector(".site-footer-keys")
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

  // A click lands on the dialog itself only outside the list, on its backdrop. A press that
  // starts inside, selecting text, and lets go outside isn't one.
  let pressedOutside = false
  dialog.addEventListener("pointerdown", (event) => { pressedOutside = event.target === dialog })
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog && pressedOutside) dialog.close()
  })

  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("shortcuts-scrollbar")
    if (opener?.isConnected) opener.focus({ preventScroll: true })
    opener = null
  })
}

// Opens the list, unless it is already open or the page has none; returns whether it opened.
export function openShortcuts() {
  const dialog = document.querySelector(DIALOG)
  if (!dialog || dialog.open) return false

  const root = document.documentElement
  const focused = document.activeElement
  opener = focused && focused !== document.body ? focused : null
  // A page with a scrollbar keeps its room while it can't scroll, so it doesn't shift.
  root.classList.toggle("shortcuts-scrollbar", window.innerWidth > root.clientWidth)
  dialog.showModal()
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
