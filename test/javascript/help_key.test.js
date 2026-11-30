// When ? opens the keyboard shortcuts (#203). Run with `npm test`.
import { test } from "node:test"
import assert from "node:assert/strict"

import { opensHelp } from "../../frontend/javascript/help_key.js"

const BODY = { tagName: "BODY", isContentEditable: false, inScrollableCode: false, inDialog: false }

// ? is typed with Shift on most layouts.
const press = (key, extra = {}) => ({ key, ctrlKey: false, altKey: false, metaKey: false, shiftKey: true,
  defaultPrevented: false, isComposing: false, ...extra })

test("? opens the shortcuts from anywhere on the page", () => {
  for (const tagName of ["BODY", "A", "BUTTON", "MAIN"]) {
    assert.equal(opensHelp(press("?"), { ...BODY, tagName }), true, tagName)
  }
  assert.equal(opensHelp(press("?"), { ...BODY, inScrollableCode: true }), true)
})

test("other keys do nothing", () => {
  for (const key of ["/", "h", "Enter", "Escape", "F1"]) {
    assert.equal(opensHelp(press(key), BODY), false, key)
  }
})

// A layout may type ? without Shift, or with AltGr (Brazilian ABNT2: AltGr+W), which browsers
// report as Ctrl+Alt.
test("? works however the keyboard layout types it", () => {
  assert.equal(opensHelp(press("?", { shiftKey: false }), BODY), true)
  assert.equal(opensHelp(press("?", { ctrlKey: true, altKey: true }), BODY), true)
})

test("nothing happens with Ctrl, Alt or Cmd alone, which the browser and system use", () => {
  for (const modifier of ["ctrlKey", "altKey", "metaKey"]) {
    assert.equal(opensHelp(press("?", { [modifier]: true }), BODY), false, modifier)
  }
})

test("nothing happens while typing: ? is a character in a field", () => {
  for (const tagName of ["INPUT", "TEXTAREA", "SELECT"]) {
    assert.equal(opensHelp(press("?"), { ...BODY, tagName }), false, tagName)
  }
  assert.equal(opensHelp(press("?"), { ...BODY, tagName: "DIV", isContentEditable: true }), false)
})

// Vimium's own ? (its help) cancels the key first, so it wins while the extension is on.
test("nothing happens when something else already handled the key, or while composing text", () => {
  assert.equal(opensHelp(press("?", { defaultPrevented: true }), BODY), false)
  assert.equal(opensHelp(press("?", { isComposing: true }), BODY), false)
})

test("nothing happens while a dialog is open: an enlarged image, or the shortcuts themselves", () => {
  assert.equal(opensHelp(press("?"), { ...BODY, inDialog: true }), false)
})
