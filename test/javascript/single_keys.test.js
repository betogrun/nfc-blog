// The switch that turns the single-key shortcuts off (#203, WCAG 2.1.4). Run with `npm test`.
import { test } from "node:test"
import assert from "node:assert/strict"

import { characterKey, handledElsewhere } from "../../frontend/javascript/key_guards.js"
import { linkToFollow } from "../../frontend/javascript/arrow_link.js"
import { opensSearch } from "../../frontend/javascript/search_key.js"
import { opensHelp } from "../../frontend/javascript/help_key.js"
import { vimMove } from "../../frontend/javascript/vim_keys.js"
import { SINGLE_KEYS, saveSingleKeys, singleKeysOn } from "../../frontend/javascript/single_keys.js"

const ON = { tagName: "BODY", isContentEditable: false, inScrollableCode: false, inDialog: false, singleKeysOff: false }
const OFF = { ...ON, singleKeysOff: true }
const LINKS = { older: "/older", newer: "/newer" }

const press = (key, extra = {}) => ({ key, ctrlKey: false, altKey: false, metaKey: false,
  shiftKey: key === "G" || key === "?", defaultPrevented: false, isComposing: false, timeStamp: 1000, ...extra })

// A stand-in for localStorage.
function storage(entries = {}) {
  const map = new Map(Object.entries(entries))
  return { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => map.set(key, String(value)), map }
}

test("a character key is one that types a character; arrows and Esc aren't", () => {
  for (const key of ["h", "l", "j", "k", "g", "G", "/", "?"]) assert.equal(characterKey(press(key)), true, key)
  for (const key of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Escape", "Enter", "Tab"]) {
    assert.equal(characterKey(press(key)), false, key)
  }
})

test("with the switch off, every character key is left alone", () => {
  for (const key of ["h", "l", "j", "k", "g", "G", "/", "?"]) {
    assert.equal(handledElsewhere(press(key), OFF), true, key)
    assert.equal(handledElsewhere(press(key), ON), false, key)
  }
})

test("with the switch off, h, l, j, k, gg, G, / and ? do nothing", () => {
  assert.equal(linkToFollow(press("h"), OFF, LINKS), null)
  assert.equal(linkToFollow(press("l"), OFF, LINKS), null)
  for (const key of ["j", "k", "G"]) assert.equal(vimMove(press(key), OFF, null).move, null, key)
  assert.equal(vimMove(press("g", { timeStamp: 1100 }), OFF, 1000).move, null)
  assert.equal(vimMove(press("g"), OFF, null).pending, null)
  assert.equal(opensSearch(press("/"), OFF), false)
  assert.equal(opensHelp(press("?"), OFF), false)
})

test("with the switch off, ← and → still follow the older and newer links", () => {
  assert.equal(linkToFollow(press("ArrowLeft"), OFF, LINKS), "/older")
  assert.equal(linkToFollow(press("ArrowRight"), OFF, LINKS), "/newer")
})

test("the shortcuts are on until the reader turns them off", () => {
  assert.equal(singleKeysOn(storage()), true)
  assert.equal(singleKeysOn(storage({ [SINGLE_KEYS]: "on" })), true)
  assert.equal(singleKeysOn(storage({ [SINGLE_KEYS]: "off" })), false)
})

test("the choice is saved, and read back the same", () => {
  const saved = storage()
  saveSingleKeys(saved, false)
  assert.equal(saved.map.get(SINGLE_KEYS), "off")
  assert.equal(singleKeysOn(saved), false)
  saveSingleKeys(saved, true)
  assert.equal(saved.map.get(SINGLE_KEYS), "on")
  assert.equal(singleKeysOn(saved), true)
})

// Storage can be missing or refuse access (a privacy setting); the keys then stay on, and turning
// them off still works for the page.
test("storage that throws leaves them on, and saving doesn't throw", () => {
  const broken = { getItem() { throw new Error("denied") }, setItem() { throw new Error("denied") } }
  assert.equal(singleKeysOn(broken), true)
  assert.equal(singleKeysOn(null), true)
  assert.doesNotThrow(() => saveSingleKeys(broken, false))
})
