// The keyboard (#154, #159). ← and → move between posts and between list pages, following the
// page's own "older" and "newer" links; a page without one of them ignores that key. / opens
// search: it focuses the field on the search page and follows the header's magnifier elsewhere.
// When a key should be left alone is decided in arrow_link.js and search_key.js; none of them acts
// while an enlarged image's dialog (#164) is open.
import { linkToFollow } from "./arrow_link"
import { opensSearch } from "./search_key"

const OLDER = "a.article-nav-older[href], a.article-pagination-older[href]"
const NEWER = "a.article-nav-newer[href], a.article-pagination-newer[href]"
const SEARCH_FIELD = "[data-search] input[type='search']"
const SEARCH_LINK = "a.search-link[href]"

export function setupKeyboard() {
  const older = document.querySelector(OLDER)
  const newer = document.querySelector(NEWER)
  const links = { older: older?.href, newer: newer?.href }

  document.addEventListener("keydown", (event) => {
    const focus = focusOf(event.target)

    if (opensSearch(event, focus)) {
      event.preventDefault() // Firefox's quick find also listens for /
      openSearch()
      return
    }

    const href = linkToFollow(event, focus, links)
    if (!href) return

    event.preventDefault()
    window.location.assign(href)
  })
}

function openSearch() {
  const field = document.querySelector(SEARCH_FIELD)
  if (field) {
    field.focus()
    field.select()
  } else {
    const link = document.querySelector(SEARCH_LINK)
    if (link) window.location.assign(link.href)
  }
}

function focusOf(element) {
  return {
    tagName: element.tagName,
    isContentEditable: element.isContentEditable,
    inScrollableCode: inScrollableCode(element),
    inDialog: Boolean(document.querySelector("dialog[open]"))
  }
}

// Rouge's div.highlight scrolls a long line sideways; browsers let Tab focus it when it does.
function inScrollableCode(element) {
  const block = element.closest?.("div.highlight")
  return Boolean(block && block.scrollWidth > block.clientWidth)
}
