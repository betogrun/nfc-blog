// Images marked {: .zooming} in a post open larger in a modal <dialog> (#164). Each one gets a
// button around it, so the keyboard reaches it, and the page gets one dialog that shows whichever
// image was picked. Esc or a click anywhere in the dialog (the image, the backdrop, the close
// button) closes it, and focus goes back to the image. The buttons' names come from the post
// body's data-zoom attributes; the size the image opens at is decided in zoom_size.js.
import { zoomedSize } from "./zoom_size"

// The space left around the image: little at the sides, so an image as wide as a phone still
// fills it, and room above and below for the close button.
const MARGIN = { x: 16, y: 64 }

export function setupZoom() {
  const content = document.querySelector("[data-zoom]")
  const images = content ? [...content.querySelectorAll("img.zooming")] : []
  if (images.length === 0) return

  const { zoom: openLabel, zoomClose: closeLabel } = content.dataset
  const dialog = buildDialog(closeLabel)
  const enlarged = dialog.querySelector("img")
  let opener = null

  const fit = () => {
    const natural = { width: enlarged.naturalWidth, height: enlarged.naturalHeight }
    const room = { width: dialog.clientWidth - 2 * MARGIN.x, height: dialog.clientHeight - 2 * MARGIN.y }
    const size = zoomedSize(natural, room)

    enlarged.style.width = size ? `${size.width}px` : ""
    enlarged.style.height = size ? `${size.height}px` : ""
  }

  images.forEach((image) => {
    const button = document.createElement("button")
    button.type = "button"
    button.className = "zoom-open"
    button.setAttribute("aria-haspopup", "dialog")
    button.setAttribute("aria-label", image.alt ? `${openLabel}: ${image.alt}` : openLabel)
    image.replaceWith(button)
    button.append(image)

    button.addEventListener("click", () => {
      opener = button
      enlarged.src = image.currentSrc || image.src
      enlarged.alt = image.alt
      dialog.setAttribute("aria-label", image.alt || openLabel)
      dialog.showModal()
      dialog.focus()
      fit() // after showModal, once the dialog has its size, and before the browser paints
    })
  })

  // A picture already on the page has its size at once; one opened before it loaded gets it here.
  enlarged.addEventListener("load", () => { if (dialog.open) fit() })
  dialog.addEventListener("click", () => dialog.close())
  dialog.addEventListener("close", () => opener?.focus({ preventScroll: true }))
  window.addEventListener("resize", () => { if (dialog.open) fit() })
}

// The dialog takes the focus itself when it opens, named after the image; Tab reaches the close
// button.
function buildDialog(closeLabel) {
  const dialog = document.createElement("dialog")
  dialog.className = "zoom"
  dialog.tabIndex = -1

  const close = document.createElement("button")
  close.type = "button"
  close.className = "zoom-close"
  close.setAttribute("aria-label", closeLabel)
  close.innerHTML = '<span aria-hidden="true">×</span>'

  dialog.append(close, document.createElement("img"))
  document.body.append(dialog)
  return dialog
}
