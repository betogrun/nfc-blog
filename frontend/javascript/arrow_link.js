// Which link ← or → follows (#154), and h or l with them (#199), kept apart from the DOM so
// test/javascript/arrow_link.test.js can run it under `node --test`.
//
// `event` is the keydown event (or an object with its fields). `focus` describes where focus
// is: the focused element's `tagName` and `isContentEditable`, and `inScrollableCode`, set when
// it sits in a code block that scrolls sideways, and `inDialog`, set while a modal dialog (an
// enlarged image, #164) covers the page. `links` holds the page's `older` and `newer`
// hrefs, null where the page has none. Returns the href to follow, or null. The guards it
// shares with the other keys are in key_guards.js.
import { handledElsewhere, typing } from "./key_guards.js"

// ← goes back in time and → forward, matching the arrows printed next to the links; h and l
// are Vim's left and right.
const DIRECTIONS = { ArrowLeft: "older", ArrowRight: "newer", h: "older", l: "newer" }

export function linkToFollow(event, focus, links) {
  const direction = DIRECTIONS[event.key]
  if (!direction) return null
  if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return null
  if (handledElsewhere(event, focus) || typing(focus)) return null
  if (focus.tagName === "BUTTON" || focus.inScrollableCode) return null // the arrows act on them

  return links[direction] || null
}
