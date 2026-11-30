// Search in a dialog over the page (#208), on a larger screen with a fine pointer: the magnifier,
// / and Ctrl+K (keyboard.js) open it, and the reader keeps their place. A phone (a touch-only
// pointer or a narrow window) goes to the search page instead, the native pattern there, and so
// does a click on the magnifier asking for a new tab: the magnifier stays a link. The dialog holds
// the same SearchBox as the page and runs the same class (search.js); Pagefind loads when it
// first opens, and the query and results wait for the next opening while the page stays.
//
// ↓ and ↑ move from the field through the results and back, Enter opens one (or, in the field,
// the first), typing on a result goes back to the field (search_dialog_keys.js decides). Esc, the
// Esc button or a click outside closes it, and focus goes back to what had it (modal.js). The
// page's other keys wait while it is open (key_guards.js).
import { SearchBox } from "./search"
import { commandK } from "./search_key"
import { backToField, opensDialog, resultStep } from "./search_dialog_keys"
import { setupModal, showModal } from "./modal"

const LARGER_SCREEN = "(any-pointer: fine) and (min-width: 768px)"
const RESULTS = ".search-result > a[href]"

let dialog = null
let box = null

export function setupSearchDialog() {
  dialog = document.querySelector("dialog#search")
  if (!dialog) return

  box = new SearchBox(dialog.querySelector("[data-search='dialog']"), { dialog: true })
  const larger = window.matchMedia(LARGER_SCREEN)

  // A screen reader hears that the magnifier opens a dialog, where it does.
  const link = document.querySelector("a.search-link[href]")
  if (link) {
    const announce = () => {
      if (larger.matches) link.setAttribute("aria-haspopup", "dialog")
      else link.removeAttribute("aria-haspopup")
    }
    announce()
    larger.addEventListener("change", announce)
    link.addEventListener("click", (event) => {
      if (opensDialog(event) && openSearchDialog()) event.preventDefault()
    })
  }

  setupModal(dialog)
  dialog.querySelector(".search-close").addEventListener("click", () => dialog.close())
  dialog.addEventListener("keydown", onKey)
}

// Opens the dialog where the screen suits it; returns whether it did, so the caller can go to the
// search page instead.
export function openSearchDialog() {
  if (!dialog || !window.matchMedia(LARGER_SCREEN).matches) return false
  if (dialog.open) return true

  showModal(dialog)
  box.input.focus()
  box.input.select() // the last query, kept: typing replaces it
  box.start()
  return true
}

function onKey(event) {
  // The dialog's, not the field's: a search field clears itself on Esc, and the query is kept.
  if (event.key === "Escape") {
    event.preventDefault()
    dialog.close()
    return
  }

  // Already open: back to the field, and not the browser's own Ctrl+K.
  if (commandK(event)) {
    event.preventDefault()
    box.input.focus()
    box.input.select()
    return
  }

  const links = [...box.list.querySelectorAll(RESULTS)]
  const focused = document.activeElement
  const index = focused === box.input ? -1 : links.indexOf(focused)
  if (focused !== box.input && index === -1) return // the close or "more results" button

  if (backToField(event, index)) {
    box.input.focus() // the browser types the key there
    return
  }

  const next = resultStep(event, index, links.length)
  if (next === null) return

  event.preventDefault()
  const target = next === -1 ? box.input : links[next]
  target.focus({ preventScroll: true, focusVisible: true })
  ;(next === -1 ? box.input : target.parentElement).scrollIntoView({ block: "nearest" })
}
