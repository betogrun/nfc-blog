// Which link ← or → follows (#154), kept apart from the DOM so
// test/javascript/arrow_link.test.js can run it under `node --test`.
//
// `event` is the keydown event (or an object with its fields). `focus` describes where focus
// is: the focused element's `tagName` and `isContentEditable`, and `inScrollableCode`, set when
// it sits in a code block that scrolls sideways, and `inDialog`, set while a modal dialog (an
// enlarged image, #164) covers the page. `links` holds the page's `older` and `newer`
// hrefs, null where the page has none. Returns the href to follow, or null.

// ← goes back in time and → forward, matching the arrows printed next to the links.
const DIRECTIONS = { ArrowLeft: "older", ArrowRight: "newer" }

// Where the arrows move a text cursor or a choice, or would act on the focused control.
const OWN_ARROWS = new Set(["INPUT", "TEXTAREA", "SELECT", "BUTTON"])

export function linkToFollow(event, focus, links) {
  const direction = DIRECTIONS[event.key]
  if (!direction) return null
  if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return null
  if (event.defaultPrevented || event.isComposing || focus.inDialog) return null
  if (OWN_ARROWS.has(focus.tagName) || focus.isContentEditable || focus.inScrollableCode) return null

  return links[direction] || null
}
