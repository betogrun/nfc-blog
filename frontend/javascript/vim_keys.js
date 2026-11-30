// When j, k, gg and G act (#199), kept apart from the DOM so test/javascript/vim_keys.test.js
// can run it under `node --test`. h and l are in arrow_link.js, with the arrows they copy.
//
// `event` is the keydown event (or an object with its fields, `timeStamp` included). `focus`
// describes where focus is, as key_guards.js reads it. `pending` is the time of a first g still
// waiting for its second, or null; pass back what the last press returned.
//
// Returns `{ move, pending }`: `move` is "next" or "previous" (j and k, the posts of a list),
// "top" (gg) or "end" (G), or null; `pending` is what to pass with the next press.
import { handledElsewhere, typing } from "./key_guards.js"

// The longest wait between the two presses of gg, as Vim's default 'timeoutlen'.
export const GG_TIMEOUT = 1000

// Each key with the Shift it is typed with.
const MOVES = { j: ["next", false], k: ["previous", false], G: ["end", true] }

export function vimMove(event, focus, pending) {
  if (ignored(event, focus)) return { move: null, pending: null }

  if (event.key === "g" && !event.shiftKey) {
    if (pending !== null && event.timeStamp - pending <= GG_TIMEOUT) return { move: "top", pending: null }
    return { move: null, pending: event.timeStamp }
  }

  const [move, shift] = MOVES[event.key] || []
  return { move: move && shift === event.shiftKey ? move : null, pending: null }
}

// Which post of a list j or k moves to, by its index among `count`, from the one in focus
// (`current`, -1 when focus is on none of them). j from none goes to the first; neither wraps
// around. Returns null when there is nowhere to go.
export function linkIndex(move, current, count) {
  if (count === 0) return null
  if (current < 0) return move === "next" ? 0 : null

  return move === "next" ? Math.min(current + 1, count - 1) : Math.max(current - 1, 0)
}

function ignored(event, focus) {
  if (event.ctrlKey || event.altKey || event.metaKey) return true
  return handledElsewhere(event, focus) || typing(focus) || focus.inScrollableCode
}
