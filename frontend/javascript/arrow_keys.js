// ← and → move between posts and between list pages (#154), following the page's own
// "older" and "newer" links; a page without one of them ignores that key. When a key
// should be left alone is decided in arrow_link.js.
import { linkToFollow } from "./arrow_link"

const OLDER = "a.article-nav-older[href], a.article-pagination-older[href]"
const NEWER = "a.article-nav-newer[href], a.article-pagination-newer[href]"

export function setupArrowKeys() {
  const older = document.querySelector(OLDER)
  const newer = document.querySelector(NEWER)
  if (!older && !newer) return

  const links = { older: older?.href, newer: newer?.href }

  document.addEventListener("keydown", (event) => {
    const href = linkToFollow(event, focusOf(event.target), links)
    if (!href) return

    event.preventDefault()
    window.location.assign(href)
  })
}

function focusOf(element) {
  return {
    tagName: element.tagName,
    isContentEditable: element.isContentEditable,
    inScrollableCode: inScrollableCode(element)
  }
}

// Rouge's div.highlight scrolls a long line sideways; browsers let Tab focus it when it does.
function inScrollableCode(element) {
  const block = element.closest?.("div.highlight")
  return Boolean(block && block.scrollWidth > block.clientWidth)
}
