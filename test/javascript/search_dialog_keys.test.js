// The keys inside the search dialog (#208) and the clicks on the magnifier that open it. Run with
// `npm test`.
import { test } from "node:test"
import assert from "node:assert/strict"

import { backToField, opensDialog, resultStep } from "../../frontend/javascript/search_dialog_keys.js"

const press = (key, extra = {}) => ({ key, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false,
  isComposing: false, ...extra })

const FIELD = -1

test("↓ goes from the field to the first result, then down the list, and stops at the last", () => {
  assert.equal(resultStep(press("ArrowDown"), FIELD, 3), 0)
  assert.equal(resultStep(press("ArrowDown"), 0, 3), 1)
  assert.equal(resultStep(press("ArrowDown"), 1, 3), 2)
  assert.equal(resultStep(press("ArrowDown"), 2, 3), null)
})

test("↑ goes up the list and from the first result back to the field, and stops there", () => {
  assert.equal(resultStep(press("ArrowUp"), 2, 3), 1)
  assert.equal(resultStep(press("ArrowUp"), 0, 3), FIELD)
  assert.equal(resultStep(press("ArrowUp"), FIELD, 3), null)
})

test("with no results the arrows stay in the field", () => {
  assert.equal(resultStep(press("ArrowDown"), FIELD, 0), null)
  assert.equal(resultStep(press("ArrowUp"), FIELD, 0), null)
})

test("other keys, a modifier or text being composed leave the arrows to the browser", () => {
  for (const key of ["ArrowLeft", "ArrowRight", "j", "k", "Tab", "Enter"]) {
    assert.equal(resultStep(press(key), 0, 3), null, key)
  }
  for (const modifier of ["shiftKey", "ctrlKey", "altKey", "metaKey"]) {
    assert.equal(resultStep(press("ArrowDown", { [modifier]: true }), FIELD, 3), null, modifier)
  }
  assert.equal(resultStep(press("ArrowDown", { isComposing: true }), FIELD, 3), null)
})

test("typing on a result goes back to the field, where the character lands", () => {
  for (const key of ["a", "Z", "/", "?", " ", "Backspace"]) {
    assert.equal(backToField(press(key), 1), true, key)
  }
  assert.equal(backToField(press("é", { ctrlKey: true, altKey: true }), 0), true, "AltGr")
})

test("named keys and shortcuts stay on the result, and the field needs nothing", () => {
  for (const key of ["Enter", "Tab", "Escape", "ArrowDown", "Shift"]) {
    assert.equal(backToField(press(key), 1), false, key)
  }
  assert.equal(backToField(press("c", { ctrlKey: true }), 1), false, "copy")
  assert.equal(backToField(press("Enter", { metaKey: true }), 1), false)
  assert.equal(backToField(press("a"), FIELD), false)
})

// The magnifier stays a link (#208): a click that asks for a new tab or window goes to the page.
const click = (extra = {}) => ({ button: 0, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false, ...extra })

test("a plain click on the magnifier opens the dialog", () => {
  assert.equal(opensDialog(click()), true)
})

test("Ctrl, Cmd, Shift or Alt with the click, or another button, leaves the link to the browser", () => {
  for (const modifier of ["ctrlKey", "metaKey", "shiftKey", "altKey"]) {
    assert.equal(opensDialog(click({ [modifier]: true })), false, modifier)
  }
  assert.equal(opensDialog(click({ button: 1 })), false, "middle")
})
