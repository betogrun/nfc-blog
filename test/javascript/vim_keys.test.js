// When j, k, gg and G act (#199). Run with `npm test`.
import { test } from "node:test"
import assert from "node:assert/strict"

import { GG_TIMEOUT, linkIndex, vimMove } from "../../frontend/javascript/vim_keys.js"

const BODY = { tagName: "BODY", isContentEditable: false, inScrollableCode: false, inDialog: false }

const press = (key, extra = {}) => ({ key, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false,
  defaultPrevented: false, isComposing: false, timeStamp: 1000, ...extra })

// Presses keys one after another, `gap` milliseconds apart, carrying the pending g along as
// keyboard.js does, and returns each press's move.
function type(keys, { gap = 100, focus = BODY } = {}) {
  let pending = null
  return keys.map((key, index) => {
    const result = vimMove(press(key, { shiftKey: key === "G", timeStamp: 1000 + index * gap }), focus, pending)
    pending = result.pending
    return result.move
  })
}

test("j and k move to the next and previous post in a list", () => {
  assert.equal(vimMove(press("j"), BODY, null).move, "next")
  assert.equal(vimMove(press("k"), BODY, null).move, "previous")
})

test("G, with Shift, goes to the end of the page", () => {
  assert.equal(vimMove(press("G", { shiftKey: true }), BODY, null).move, "end")
})

test("gg goes to the top of the page; one g waits for the second", () => {
  assert.deepEqual(type(["g", "g"]), [null, "top"])
})

test("gg needs both presses within a short time", () => {
  assert.deepEqual(type(["g", "g"], { gap: GG_TIMEOUT + 1 }), [null, null])
  assert.deepEqual(type(["g", "g", "g"], { gap: GG_TIMEOUT + 1 }), [null, null, null])
  assert.deepEqual(type(["g", "g"], { gap: GG_TIMEOUT }), [null, "top"])
})

test("gg needs no other key between the two presses", () => {
  assert.deepEqual(type(["g", "j", "g"]), [null, "next", null])
  assert.deepEqual(type(["g", "Shift", "g"]), [null, null, null])
  assert.deepEqual(type(["g", "x", "g", "g"]), [null, null, null, "top"])
})

test("a third g starts over rather than going to the top again", () => {
  assert.deepEqual(type(["g", "g", "g"]), [null, "top", null])
  assert.deepEqual(type(["g", "g", "g", "g"]), [null, "top", null, "top"])
})

test("other keys do nothing, and the arrows, h, l and / are left to their own modules", () => {
  for (const key of ["ArrowLeft", "ArrowRight", "ArrowDown", "h", "l", "/", "J", "K", "Enter", " "]) {
    assert.equal(vimMove(press(key), BODY, null).move, null, key)
  }
})

test("G needs Shift, and j, k and g must not have it", () => {
  assert.equal(vimMove(press("G"), BODY, null).move, null) // Caps Lock
  assert.equal(vimMove(press("j", { shiftKey: true }), BODY, null).move, null)
  assert.deepEqual(vimMove(press("g", { shiftKey: true }), BODY, null), { move: null, pending: null })
})

test("nothing happens with Ctrl, Alt or Meta, which the browser and system use", () => {
  for (const modifier of ["ctrlKey", "altKey", "metaKey"]) {
    assert.equal(vimMove(press("j", { [modifier]: true }), BODY, null).move, null, modifier)
    assert.equal(vimMove(press("G", { shiftKey: true, [modifier]: true }), BODY, null).move, null, modifier)
    assert.deepEqual(vimMove(press("g", { [modifier]: true }), BODY, 950), { move: null, pending: null }, modifier)
  }
})

// Vimium, Tridactyl and Surfingkeys listen first and cancel the keys they use.
test("nothing happens when something else already handled the key, or while composing text", () => {
  assert.equal(vimMove(press("j", { defaultPrevented: true }), BODY, null).move, null)
  assert.equal(vimMove(press("g", { defaultPrevented: true }), BODY, 950).move, null)
  assert.equal(vimMove(press("k", { isComposing: true }), BODY, null).move, null)
})

test("nothing happens while typing in a form control", () => {
  for (const tagName of ["INPUT", "TEXTAREA", "SELECT"]) {
    assert.equal(vimMove(press("j"), { ...BODY, tagName }, null).move, null, tagName)
    assert.deepEqual(type(["g", "g"], { focus: { ...BODY, tagName } }), [null, null], tagName)
  }
  assert.equal(vimMove(press("G", { shiftKey: true }), { ...BODY, isContentEditable: true }, null).move, null)
})

test("nothing happens inside a code block that scrolls sideways, or while an image is open (#164)", () => {
  assert.equal(vimMove(press("j"), { ...BODY, inScrollableCode: true }, null).move, null)
  assert.equal(vimMove(press("G", { shiftKey: true }), { ...BODY, inDialog: true }, null).move, null)
  assert.deepEqual(type(["g", "g"], { focus: { ...BODY, inDialog: true } }), [null, null])
})

test("focus on a link, a button or the main content still lets the keys act", () => {
  for (const tagName of ["A", "BUTTON", "MAIN"]) {
    assert.equal(vimMove(press("j"), { ...BODY, tagName }, null).move, "next", tagName)
  }
})

test("from no post in focus, j goes to the first post and k does nothing", () => {
  assert.equal(linkIndex("next", -1, 8), 0)
  assert.equal(linkIndex("previous", -1, 8), null)
})

test("j and k step through the posts and stop at either end", () => {
  assert.equal(linkIndex("next", 0, 8), 1)
  assert.equal(linkIndex("previous", 3, 8), 2)
  assert.equal(linkIndex("next", 7, 8), 7)
  assert.equal(linkIndex("previous", 0, 8), 0)
})

test("a page without a list leaves j and k alone", () => {
  assert.equal(linkIndex("next", -1, 0), null)
  assert.equal(linkIndex("previous", -1, 0), null)
})
