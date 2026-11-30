// The list of keyboard shortcuts the help dialog shows (#203), src/_data/shortcuts.json, against
// the code that handles the keys: every key listed does what the list says, and no key does
// anything the list leaves out. Run with `npm test`.
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

import { linkToFollow } from "../../frontend/javascript/arrow_link.js"
import { opensSearch } from "../../frontend/javascript/search_key.js"
import { opensHelp } from "../../frontend/javascript/help_key.js"
import { vimMove } from "../../frontend/javascript/vim_keys.js"

const GROUPS = JSON.parse(readFileSync(new URL("../../src/_data/shortcuts.json", import.meta.url)))
const SHORTCUTS = GROUPS.flatMap((group) => group.shortcuts)

const BODY = { tagName: "BODY", isContentEditable: false, inScrollableCode: false, inDialog: false, singleKeysOff: false }
const LINKS = { older: "/older", newer: "/newer" }

// A key as a keyboard types it: Shift for a capital and for the symbols above the digits. A key
// held with Ctrl or Cmd is written as the list writes it, "Control+k" or "Meta+k" (#208).
const MODIFIERS = ["Control", "Meta"]

function press(written, timeStamp = 1000) {
  const [, modifier, key] = written.match(/^(?:(Control|Meta)\+)?(.+)$/)
  return { key, ctrlKey: modifier === "Control", altKey: false, metaKey: modifier === "Meta",
    shiftKey: /^[A-Z?!@#$%^&*()_+{}|:"<>~]$/.test(key), defaultPrevented: false, isComposing: false, timeStamp }
}

// What a key does on its own, in the words of the list, or null.
function action(key, focus = BODY) {
  const event = press(key)
  const link = linkToFollow(event, focus, LINKS)
  if (link) return link.slice(1)
  if (opensSearch(event, focus)) return "search"
  if (opensHelp(event, focus)) return "help"
  return vimMove(event, focus, null).move
}

// The keys a sequence (gg) types, one after the other, the last one's action.
function sequence(keys) {
  let pending = null
  let last = null
  keys.forEach((key, index) => {
    const result = vimMove(press(key, 1000 + index * 100), BODY, pending)
    pending = result.pending
    last = result.move
  })
  return last
}

// Esc is the browser's own: it closes whichever dialog is open, an enlarged image included.
const BROWSER = new Set(["Escape"])

test("each group has a name and at least one shortcut", () => {
  assert.deepEqual(GROUPS.map((group) => group.group), ["move", "search", "images", "help"])
  for (const group of GROUPS) assert.ok(group.shortcuts.length > 0, group.group)
})

test("every key listed does what the list says", () => {
  for (const shortcut of SHORTCUTS) {
    if (shortcut.sequence) {
      assert.equal(sequence(shortcut.sequence), shortcut.does, shortcut.sequence.join(""))
      continue
    }
    for (const key of shortcut.keys) {
      if (BROWSER.has(key)) continue
      assert.equal(action(key), shortcut.does, key)
    }
  }
})

test("no key does anything the list leaves out", () => {
  const listed = new Set(SHORTCUTS.flatMap((shortcut) => shortcut.keys || []))
  const printable = Array.from({ length: 0x7f - 0x20 }, (_, index) => String.fromCharCode(0x20 + index))
  const named = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Enter", "Escape", "Tab", "Backspace",
    "Home", "End", "PageUp", "PageDown", "F1"]

  const held = MODIFIERS.flatMap((modifier) => printable.map((key) => `${modifier}+${key}`))

  const acting = [...printable, ...named, ...held].filter((key) => action(key) !== null)

  assert.deepEqual(new Set(acting), new Set([...listed].filter((key) => !BROWSER.has(key))))
})

test("a sequence starts with a key that waits for the next", () => {
  for (const shortcut of SHORTCUTS.filter((shortcut) => shortcut.sequence)) {
    const [first] = shortcut.sequence
    assert.equal(action(first), null, first)
    assert.notEqual(vimMove(press(first), BODY, null).pending, null, first)
  }
})

// The switch in the list (#203, WCAG 2.1.4) turns off the keys that type a character.
test("with the single-key shortcuts off, only the listed keys that aren't characters act", () => {
  const off = { ...BODY, singleKeysOff: true }
  const keys = SHORTCUTS.flatMap((shortcut) => shortcut.keys || []).filter((key) => !BROWSER.has(key))
  const acting = keys.filter((key) => action(key, off) !== null)

  assert.deepEqual(acting, ["ArrowLeft", "ArrowRight", "Control+k", "Meta+k"])
})
