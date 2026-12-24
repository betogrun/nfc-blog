// A link in the table of contents fades and slides into its section (#230), instead of jumping or
// scrolling past screens of text. The styles are in modules/_section_jump.scss, which also
// highlights the heading. The page comes in as an argument so that `npm test` can hand it stand-ins.
import { createPageFade } from "./page_fade.js"

// A plain click only: with a modifier or another button, the browser opens a tab or a window.
const plainClick = (event) =>
  !event.defaultPrevented && event.button === 0 &&
  !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey

export function setupSectionJumps({ document, window } = globalThis) {
  const fade = createPageFade({
    document,
    matchMedia: (query) => window.matchMedia(query),
    mark: "sectionJump"
  })

  document.querySelectorAll(".article-toc a").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (!plainClick(event)) return

      event.preventDefault()
      fade(() => jump(link.hash))
    })
  })

  // Setting the address scrolls, moves the focus and adds to the history as the link would. The
  // section already in the address is gone to again without a second entry in the history.
  function jump(hash) {
    const { location } = window
    if (location.hash !== hash) {
      location.hash = hash
      return
    }

    location.replace(hash)
    highlightAgain(document.getElementById(decodeURIComponent(hash.slice(1))))
  }
}

// The heading is still the :target, so its animation has to be started over.
function highlightAgain(heading) {
  if (!heading) return

  heading.style.animation = "none"
  heading.getBoundingClientRect() // the browser applies it before it is taken away
  heading.style.animation = ""
}
