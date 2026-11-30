// The keyboard (#154, #159, #199, #203, #208). ← and → (or h and l) move between posts and between
// list pages, following the page's own "older" and "newer" links; a page without one of them
// ignores that key. / and Ctrl+K (or Cmd+K) open search: they focus the field on the search page,
// open the search dialog on a larger screen (search_dialog.js) and follow the header's magnifier
// to the search page elsewhere. In a list of posts (the home and its pages, a tag page, the search
// results), j and k focus the next and previous post's link, and Enter opens it; gg and G go to
// the top and the end of any page. ? opens the list of these keys (shortcuts.js). When a key
// should be left alone is decided in arrow_link.js, search_key.js, vim_keys.js and help_key.js,
// with the guards they share in key_guards.js; none of them acts while a dialog (an enlarged
// image, #164, or the list of keys) is open. A Vim extension (Vimium and the like) cancels the
// keys it uses before they get here, so its keys win while it is on. The list has a switch that
// turns the keys typing a character off (WCAG 2.1.4); ← → keep working.
import { linkToFollow } from "./arrow_link"
import { opensSearch } from "./search_key"
import { opensHelp } from "./help_key"
import { openShortcuts, singleKeysOff } from "./shortcuts"
import { openSearchDialog } from "./search_dialog"
import { linkIndex, vimMove } from "./vim_keys"

const OLDER = "a.article-nav-older[href], a.article-pagination-older[href]"
const NEWER = "a.article-nav-newer[href], a.article-pagination-newer[href]"
const SEARCH_FIELD = "[data-search='page'] input[type='search']"
const SEARCH_LINK = "a.search-link[href]"
// Read on each press: the search results come and go. The dialog's have keys of their own.
const LIST_LINKS = ".article-list-item > a[href], [data-search='page'] .search-result > a[href]"

export function setupKeyboard() {
  const older = document.querySelector(OLDER)
  const newer = document.querySelector(NEWER)
  const links = { older: older?.href, newer: newer?.href }
  let pendingG = null

  document.addEventListener("keydown", (event) => {
    const focus = focusOf(event.target)
    const vim = vimMove(event, focus, pendingG)
    pendingG = vim.pending

    if (opensHelp(event, focus)) {
      if (openShortcuts()) event.preventDefault()
      return
    }

    if (opensSearch(event, focus)) {
      event.preventDefault() // Firefox's quick find also listens for /, browsers for Ctrl+K
      openSearch()
      return
    }

    if (vim.move) {
      if (moveTo(vim.move)) event.preventDefault()
      return
    }

    const href = linkToFollow(event, focus, links)
    if (!href) return

    event.preventDefault()
    window.location.assign(href)
  })
}

// Returns whether the page moved, so a key that does nothing is left to the browser.
function moveTo(move) {
  const behavior = reducedMotion() ? "instant" : "smooth"

  if (move === "top" || move === "end") {
    const top = move === "top" ? 0 : document.documentElement.scrollHeight
    window.scrollTo({ top, behavior })
    return true
  }

  const posts = [...document.querySelectorAll(LIST_LINKS)]
  const index = linkIndex(move, posts.indexOf(document.activeElement), posts.length)
  if (index === null) return false

  const link = posts[index]
  link.focus({ preventScroll: true, focusVisible: true })
  link.parentElement.scrollIntoView({ block: "nearest", behavior })
  return true
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function openSearch() {
  const field = document.querySelector(SEARCH_FIELD)
  if (field) {
    field.focus()
    field.select()
  } else if (!openSearchDialog()) {
    const link = document.querySelector(SEARCH_LINK)
    if (link) window.location.assign(link.href)
  }
}

function focusOf(element) {
  return {
    tagName: element.tagName,
    isContentEditable: element.isContentEditable,
    inScrollableCode: inScrollableCode(element),
    inDialog: Boolean(document.querySelector("dialog[open]")),
    singleKeysOff: singleKeysOff()
  }
}

// Rouge's div.highlight scrolls a long line sideways; browsers let Tab focus it when it does.
function inScrollableCode(element) {
  const block = element.closest?.("div.highlight")
  return Boolean(block && block.scrollWidth > block.clientWidth)
}
