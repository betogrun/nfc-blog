// Images marked {: .zooming} in a post open larger in a modal <dialog> (#164). Each one gets a
// button around it, so the keyboard reaches it, and the page gets one dialog that shows whichever
// image was picked. Esc or a click anywhere in the dialog (the image, the backdrop, the close
// button) closes it, and focus goes back to the image. The buttons' names come from the post
// body's data-zoom attributes; the size the image opens at is decided in zoom_size.js.
//
// Where the browser has view transitions, the image grows from its place in the post and shrinks
// back to it (#198): zoom_motion.js moves the transition name between the two pictures, and the
// dialog, which then draws the backdrop itself, fades in and out under the morphing image.
import { zoomedSize } from "./zoom_size"
import { createZoomMotion } from "./zoom_motion"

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
  const root = document.documentElement
  const motion = createZoomMotion({ document, matchMedia: (query) => window.matchMedia(query) })
  let opener = null

  // The picture on the page has its size before the enlarged copy has loaded, so it is measured
  // first: the transition then captures the enlarged image at its final size.
  const fit = () => {
    const source = opener?.querySelector("img")
    const picture = source?.naturalWidth ? source : enlarged
    const natural = { width: picture.naturalWidth, height: picture.naturalHeight }
    const room = { width: dialog.clientWidth - 2 * MARGIN.x, height: dialog.clientHeight - 2 * MARGIN.y }
    const size = zoomedSize(natural, room)

    enlarged.style.width = size ? `${size.width}px` : ""
    enlarged.style.height = size ? `${size.height}px` : ""
  }

  // `morphing` marks a view transition: the dialog drops its own fade, and the picture on the page
  // hides while it is open, so it doesn't show twice.
  const open = (button, image) => motion.run(() => {
    if (dialog.open) return null

    return {
      kind: "open",
      from: image,
      to: enlarged,
      update(morphing) {
        opener = button
        dialog.classList.toggle("zoom-morph", morphing)
        button.classList.toggle("zoom-source", morphing)
        enlarged.src = image.currentSrc || image.src
        enlarged.alt = image.alt
        dialog.setAttribute("aria-label", image.alt || openLabel)
        // A page with a scrollbar keeps its room while it can't scroll, so the post doesn't shift.
        root.classList.toggle("zoom-scrollbar", window.innerWidth > root.clientWidth)
        dialog.showModal()
        dialog.focus()
        fit() // after showModal, once the dialog has its size, and before the browser paints
        return morphing ? enlarged.decode().catch(() => {}) : undefined
      }
    }
  })

  const close = () => motion.run(() => {
    if (!dialog.open) return null

    const button = opener
    return {
      kind: "close",
      from: enlarged,
      to: button.querySelector("img"),
      update(morphing) {
        dialog.classList.toggle("zoom-morph", morphing)
        button.classList.remove("zoom-source")
        dialog.close()
      }
    }
  })

  images.forEach((image) => {
    const button = document.createElement("button")
    button.type = "button"
    button.className = "zoom-open"
    button.setAttribute("aria-haspopup", "dialog")
    button.setAttribute("aria-label", image.alt ? `${openLabel}: ${image.alt}` : openLabel)
    image.replaceWith(button)
    button.append(image)

    // A click during the transition lands on the page behind and takes the focus with it; it
    // goes back to the dialog once the image is open.
    button.addEventListener("click", async () => {
      await open(button, image)
      if (dialog.open && !dialog.contains(document.activeElement)) dialog.focus()
    })
  })

  // A picture opened before it loaded gets its size here.
  enlarged.addEventListener("load", () => { if (dialog.open) fit() })
  dialog.addEventListener("click", close)
  // Esc closes the same way, unless the browser won't let the page hold it back; then the dialog
  // closes at once, and the close listener tidies up.
  dialog.addEventListener("cancel", (event) => {
    if (!event.cancelable) return
    event.preventDefault()
    close()
  })
  dialog.addEventListener("close", () => {
    opener?.classList.remove("zoom-source")
    opener?.focus({ preventScroll: true })
  })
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
