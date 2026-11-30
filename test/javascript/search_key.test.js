// When / opens search (#159). Run with `npm test`.
import { test } from "node:test"
import assert from "node:assert/strict"

import { opensSearch } from "../../frontend/javascript/search_key.js"

const BODY = { tagName: "BODY", isContentEditable: false, inDialog: false }

const press = (key, extra = {}) => ({ key, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false,
  defaultPrevented: false, isComposing: false, ...extra })

test("/ opens search from anywhere on the page", () => {
  assert.equal(opensSearch(press("/"), BODY), true)
  assert.equal(opensSearch(press("/"), { ...BODY, tagName: "A" }), true)
  assert.equal(opensSearch(press("/"), { ...BODY, tagName: "BUTTON" }), true)
})

test("other keys do nothing", () => {
  for (const key of ["?", "s", "k", "Enter", "ArrowLeft", "Escape"]) {
    assert.equal(opensSearch(press(key), BODY), false, key)
  }
})

// Some layouts type / with Shift (German: Shift+7) or AltGr, which browsers report as Ctrl+Alt.
test("/ still works when the keyboard layout needs Shift or AltGr to type it", () => {
  assert.equal(opensSearch(press("/", { shiftKey: true }), BODY), true)
  assert.equal(opensSearch(press("/", { ctrlKey: true, altKey: true }), BODY), true)
})

test("nothing happens with Ctrl, Alt or Cmd alone, which the browser and system use", () => {
  for (const modifier of ["ctrlKey", "altKey", "metaKey"]) {
    assert.equal(opensSearch(press("/", { [modifier]: true }), BODY), false, modifier)
  }
})

test("nothing happens while typing: / is a character in a field", () => {
  for (const tagName of ["INPUT", "TEXTAREA", "SELECT"]) {
    assert.equal(opensSearch(press("/"), { ...BODY, tagName }), false, tagName)
  }
  assert.equal(opensSearch(press("/"), { ...BODY, tagName: "DIV", isContentEditable: true }), false)
})

test("nothing happens when something else already handled the key, or while composing text", () => {
  assert.equal(opensSearch(press("/", { defaultPrevented: true }), BODY), false)
  assert.equal(opensSearch(press("/", { isComposing: true }), BODY), false)
})

test("nothing happens while an image is open in its dialog (#164)", () => {
  assert.equal(opensSearch(press("/"), { ...BODY, inDialog: true }), false)
})

// Ctrl+K and Cmd+K (#208), the docs sites' convention. They carry a modifier, so they type no
// character and stay on with the single-key shortcuts off (#203).
test("Ctrl+K and Cmd+K open search too", () => {
  assert.equal(opensSearch(press("k", { ctrlKey: true }), BODY), true)
  assert.equal(opensSearch(press("k", { metaKey: true }), BODY), true)
  assert.equal(opensSearch(press("K", { ctrlKey: true }), BODY), true, "Caps Lock")
  assert.equal(opensSearch(press("k", { ctrlKey: true }), { ...BODY, tagName: "A" }), true)
})

test("K alone, or with Shift or Alt, does nothing: Ctrl+Shift+K is Firefox's console", () => {
  assert.equal(opensSearch(press("k"), BODY), false)
  assert.equal(opensSearch(press("K", { shiftKey: true }), BODY), false)
  assert.equal(opensSearch(press("K", { ctrlKey: true, shiftKey: true }), BODY), false)
  assert.equal(opensSearch(press("k", { ctrlKey: true, altKey: true }), BODY), false, "AltGr")
  assert.equal(opensSearch(press("k", { metaKey: true, altKey: true }), BODY), false)
  assert.equal(opensSearch(press("k", { ctrlKey: true, metaKey: true }), BODY), false)
})

test("Ctrl+K works with the single-key shortcuts off, and / doesn't", () => {
  const off = { ...BODY, singleKeysOff: true }

  assert.equal(opensSearch(press("k", { ctrlKey: true }), off), true)
  assert.equal(opensSearch(press("k", { metaKey: true }), off), true)
  assert.equal(opensSearch(press("/"), off), false)
})

test("Ctrl+K leaves a field alone, and does nothing while a dialog is open or the key was taken", () => {
  assert.equal(opensSearch(press("k", { ctrlKey: true }), { ...BODY, tagName: "INPUT" }), false)
  assert.equal(opensSearch(press("k", { ctrlKey: true }), { ...BODY, inDialog: true }), false)
  assert.equal(opensSearch(press("k", { ctrlKey: true, defaultPrevented: true }), BODY), false)
})
