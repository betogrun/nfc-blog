// How the page fades when the theme changes (#228) or a section is picked (#230). Run with `npm test`; the page and its view transitions
// are stand-ins.
import { test } from "node:test"
import assert from "node:assert/strict"

import { clickedDuringFade, createPageFade } from "../../frontend/javascript/page_fade.js"

function fakePage({ transitions = true, reducedMotion = false } = {}) {
  const started = []
  const document = { documentElement: { dataset: {} } }
  if (transitions) {
    document.startViewTransition = (update) => {
      const transition = { ready: Promise.withResolvers(), finished: Promise.withResolvers(), update }
      started.push(transition)
      return { ready: transition.ready.promise, finished: transition.finished.promise }
    }
  }
  return {
    document,
    started,
    mark: "themeFade",
    matchMedia: (query) => ({ matches: reducedMotion && query === "(prefers-reduced-motion: reduce)" }),
    fading: () => "themeFade" in document.documentElement.dataset
  }
}

const settle = () => new Promise((resolve) => setImmediate(resolve))

for (const [name, options] of [["without view transitions", { transitions: false }], ["under reduced motion", { reducedMotion: true }]]) {
  test(`${name} the theme changes at once`, () => {
    const page = fakePage(options)
    let updates = 0
    createPageFade(page)(() => { updates += 1 })

    assert.equal(updates, 1)
    assert.equal(page.started.length, 0)
    assert.equal(page.fading(), false)
  })
}

test("the theme changes inside the transition, and the mark goes when it ends", async () => {
  const page = fakePage()
  let updates = 0
  createPageFade(page)(() => { updates += 1 })

  assert.equal(updates, 0, "the old colors are captured first")
  assert.equal(page.fading(), true)
  page.started[0].update()
  assert.equal(updates, 1)
  page.started[0].finished.resolve()
  await settle()
  assert.equal(page.fading(), false)
})

test("a switch during a fade keeps the mark until the second one ends", async () => {
  const page = fakePage()
  const fade = createPageFade(page)
  fade(() => {})
  fade(() => {})

  page.started[0].ready.reject(new Error("skipped")) // must not surface as an unhandled rejection
  page.started[0].finished.resolve()
  await settle()
  assert.equal(page.fading(), true)
  page.started[1].finished.resolve()
  await settle()
  assert.equal(page.fading(), false)
})

test("a click the browser gives <html> during a fade goes to the toggle under it", () => {
  const root = { dataset: { themeFade: "" } }
  const toggle = { getBoundingClientRect: () => ({ left: 10, right: 30, top: 10, bottom: 30 }) }
  const at = (clientX, clientY, target = root) => ({ target, clientX, clientY })

  assert.equal(clickedDuringFade(at(20, 20), [toggle], root), toggle)
  assert.equal(clickedDuringFade(at(50, 20), [toggle], root), undefined, "elsewhere on the page")
  assert.equal(clickedDuringFade(at(20, 20, toggle), [toggle], root), undefined, "the toggle got it itself")
  assert.equal(clickedDuringFade(at(20, 20), [toggle], { dataset: {} }), undefined, "no fade running")
})
