// The size an image opens at in its dialog (#164). Run with `npm test`.
import { test } from "node:test"
import assert from "node:assert/strict"

import { zoomedSize } from "../../frontend/javascript/zoom_size.js"

const WINDOW = { width: 1200, height: 800 }

test("a wide image grows until it fills the width of the room", () => {
  assert.deepEqual(zoomedSize({ width: 1000, height: 400 }, WINDOW), { width: 1200, height: 480 })
})

test("a tall image grows until it fills the height of the room", () => {
  assert.deepEqual(zoomedSize({ width: 600, height: 700 }, WINDOW), { width: 686, height: 800 })
})

test("an image larger than the room shrinks to fit it, keeping its proportions", () => {
  assert.deepEqual(zoomedSize({ width: 2400, height: 800 }, WINDOW), { width: 1200, height: 400 })
  assert.deepEqual(zoomedSize({ width: 1000, height: 2000 }, WINDOW), { width: 400, height: 800 })
})

test("a small image grows to twice its size at most, so a screenshot doesn't blur", () => {
  assert.deepEqual(zoomedSize({ width: 251, height: 70 }, WINDOW), { width: 502, height: 140 })
})

test("an image as wide as a phone screen still opens at the full width", () => {
  assert.deepEqual(zoomedSize({ width: 1334, height: 488 }, { width: 366, height: 700 }), { width: 366, height: 134 })
})

test("an image not loaded yet has no size: the stylesheet limits it instead", () => {
  assert.equal(zoomedSize({ width: 0, height: 0 }, WINDOW), null)
})
