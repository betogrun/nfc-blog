// Which link ← and → follow (#154), and h and l with them (#199). Run with `npm test`.
import { test } from "node:test"
import assert from "node:assert/strict"

import { linkToFollow } from "../../frontend/javascript/arrow_link.js"

const LINKS = { older: "/posts/older-one", newer: "/posts/newer-one" }
const BODY = { tagName: "BODY", isContentEditable: false, inScrollableCode: false, inDialog: false }

const press = (key, extra = {}) => ({ key, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false,
  defaultPrevented: false, isComposing: false, ...extra })

test("← follows the older link and → the newer one, as the arrows printed next to them", () => {
  assert.equal(linkToFollow(press("ArrowLeft"), BODY, LINKS), "/posts/older-one")
  assert.equal(linkToFollow(press("ArrowRight"), BODY, LINKS), "/posts/newer-one")
})

test("a missing link does nothing: the newest post has no newer one, the oldest no older one", () => {
  assert.equal(linkToFollow(press("ArrowRight"), BODY, { older: "/posts/older-one", newer: null }), null)
  assert.equal(linkToFollow(press("ArrowLeft"), BODY, { older: null, newer: "/posts/newer-one" }), null)
})

test("h and l do what ← and → do, as in Vim (#199)", () => {
  assert.equal(linkToFollow(press("h"), BODY, LINKS), "/posts/older-one")
  assert.equal(linkToFollow(press("l"), BODY, LINKS), "/posts/newer-one")
  assert.equal(linkToFollow(press("l"), BODY, { older: "/posts/older-one", newer: null }), null)
})

test("h and l keep the arrows' guards", () => {
  for (const modifier of ["ctrlKey", "altKey", "metaKey"]) {
    assert.equal(linkToFollow(press("h", { [modifier]: true }), BODY, LINKS), null, modifier)
  }
  assert.equal(linkToFollow(press("H", { shiftKey: true }), BODY, LINKS), null)
  assert.equal(linkToFollow(press("L", { shiftKey: true }), BODY, LINKS), null)
  assert.equal(linkToFollow(press("l", { defaultPrevented: true }), BODY, LINKS), null)
  assert.equal(linkToFollow(press("l"), { ...BODY, tagName: "INPUT" }, LINKS), null)
  assert.equal(linkToFollow(press("h"), { ...BODY, inScrollableCode: true }, LINKS), null)
  assert.equal(linkToFollow(press("h"), { ...BODY, inDialog: true }, LINKS), null)
})

test("other keys do nothing, and / stays free for search", () => {
  for (const key of ["ArrowUp", "ArrowDown", "/", "j", "k", "g", "G", "Enter", " "]) {
    assert.equal(linkToFollow(press(key), BODY, LINKS), null, key)
  }
})

test("nothing happens with a modifier, which the browser and system use for their own shortcuts", () => {
  for (const modifier of ["ctrlKey", "altKey", "metaKey", "shiftKey"]) {
    assert.equal(linkToFollow(press("ArrowLeft", { [modifier]: true }), BODY, LINKS), null, modifier)
    assert.equal(linkToFollow(press("ArrowRight", { [modifier]: true }), BODY, LINKS), null, modifier)
  }
})

test("nothing happens when something else already handled the key", () => {
  assert.equal(linkToFollow(press("ArrowLeft", { defaultPrevented: true }), BODY, LINKS), null)
})

test("nothing happens while an input method is composing text", () => {
  assert.equal(linkToFollow(press("ArrowRight", { isComposing: true }), BODY, LINKS), null)
})

test("nothing happens while focus is where the arrows move a cursor or a choice", () => {
  for (const tagName of ["INPUT", "TEXTAREA", "SELECT", "BUTTON"]) {
    assert.equal(linkToFollow(press("ArrowLeft"), { ...BODY, tagName }, LINKS), null, tagName)
  }
  assert.equal(linkToFollow(press("ArrowLeft"), { ...BODY, tagName: "DIV", isContentEditable: true }, LINKS), null)
})

test("nothing happens inside a code block that scrolls sideways: the arrows scroll it", () => {
  assert.equal(linkToFollow(press("ArrowRight"), { ...BODY, tagName: "DIV", inScrollableCode: true }, LINKS), null)
})

test("focus on a link or on the main content still lets the arrows act", () => {
  assert.equal(linkToFollow(press("ArrowLeft"), { ...BODY, tagName: "A" }, LINKS), "/posts/older-one")
  assert.equal(linkToFollow(press("ArrowRight"), { ...BODY, tagName: "MAIN" }, LINKS), "/posts/newer-one")
})

test("nothing happens while an image is open in its dialog (#164): the page behind it waits", () => {
  assert.equal(linkToFollow(press("ArrowLeft"), { ...BODY, inDialog: true }, LINKS), null)
  assert.equal(linkToFollow(press("ArrowRight"), { ...BODY, inDialog: true }, LINKS), null)
})
