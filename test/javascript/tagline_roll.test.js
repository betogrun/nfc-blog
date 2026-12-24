// Which tagline the d8 rolls (#239), and how. Run with `npm test`; the page is a stand-in.
import { test } from "node:test"
import assert from "node:assert/strict"

import { nextRoll, setupTaglineRoll } from "../../frontend/javascript/tagline_roll.js"

test("a roll is any face but the one showing", () => {
  for (let current = 1; current <= 8; current += 1) {
    const rolls = Array.from({ length: 7 }, (_, step) => nextRoll(current, 8, () => step / 7 + 0.01))
    assert.deepEqual(rolls, [1, 2, 3, 4, 5, 6, 7, 8].filter((face) => face !== current))
  }
})

function fakePage({ reducedMotion = false } = {}) {
  const shown = []
  const fades = []
  const animate = () => {
    const { promise, resolve } = Promise.withResolvers()
    fades.push(resolve)
    return { finished: promise }
  }
  const slides = []
  const button = {
    addEventListener: (_, listener) => { button.click = listener },
    getBoundingClientRect: () => ({ left: shown.length ? 260 : 300 }),
    firstElementChild: { animate: ({ translate }) => { if (translate) slides.push(translate[0]) } }
  }
  const text = { animate, getAnimations: () => [] }
  const tagline = {
    dataset: { roll: "3", sides: "8" },
    showRoll: (roll) => { shown.push(roll); tagline.dataset.roll = String(roll) },
    querySelector: (selector) => (selector === ".tagline-roll" ? button : text)
  }
  setupTaglineRoll({
    document: { querySelector: () => tagline },
    window: { matchMedia: () => ({ matches: reducedMotion }) }
  })
  return { button, shown, fades, slides }
}

test("a click shows the new tagline once the old one has faded, and one roll runs at a time", async () => {
  const { button, shown, fades, slides } = fakePage()
  const roll = button.click()
  button.click()
  assert.deepEqual([shown.length, fades.length], [0, 1])
  fades[0]()
  await new Promise(setImmediate)
  assert.equal(shown.length, 1)
  assert.notEqual(shown[0], 3)
  assert.deepEqual(slides, ["40px"], "the die slides from where it was")
  fades[1]()
  await roll
  button.click()
  assert.equal(fades.length, 3, "it rolls again after that")
})

test("under reduced motion the tagline changes at once", () => {
  const { button, shown, fades } = fakePage({ reducedMotion: true })
  button.click()
  assert.deepEqual([shown.length, fades.length], [1, 0])
})
