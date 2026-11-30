// What the site's modal dialogs share (#203, #208): the keyboard shortcuts' list and search. One
// opens over the page, which keeps its scrollbar's room while it can't scroll, so it doesn't
// shift (`modal-scrollbar`, in _base.scss); a click or tap outside it closes it, unless the press
// began inside, selecting text; and on closing, focus goes back to what had it.
const openers = new WeakMap()

export function setupModal(dialog) {
  // A click lands on the dialog itself only outside its contents, on its backdrop.
  let pressedOutside = false
  dialog.addEventListener("pointerdown", (event) => { pressedOutside = event.target === dialog })
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog && pressedOutside) dialog.close()
  })

  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("modal-scrollbar")
    const opener = openers.get(dialog)
    openers.delete(dialog)
    if (opener?.isConnected) opener.focus({ preventScroll: true })
  })
}

export function showModal(dialog) {
  const root = document.documentElement
  const focused = document.activeElement
  openers.set(dialog, focused && focused !== document.body ? focused : null)
  root.classList.toggle("modal-scrollbar", window.innerWidth > root.clientWidth)
  dialog.showModal()
}
