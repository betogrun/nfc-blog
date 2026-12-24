// How a link in the table of contents goes to its section (#230). Run with `npm test`; the page
// is a stand-in without view transitions, so each jump happens at once.
import { test } from "node:test"
import assert from "node:assert/strict"

import { setupSectionJumps } from "../../frontend/javascript/section_jump.js"

function fakePage(address = "") {
  const visits = []
  const heading = { style: {}, getBoundingClientRect: () => visits.push("restart highlight") }
  const link = { hash: "#se%C3%A7%C3%A3o", addEventListener: (_, listener) => { link.click = listener } }
  const location = {
    get hash() { return address },
    set hash(hash) { visits.push(`push ${hash}`) },
    replace: (hash) => visits.push(`replace ${hash}`)
  }
  setupSectionJumps({
    document: {
      documentElement: { dataset: {} },
      querySelectorAll: () => [link],
      getElementById: (id) => (id === "seção" ? heading : null)
    },
    window: { location, matchMedia: () => ({ matches: false }) }
  })

  const click = (options = {}) => {
    const event = { button: 0, defaultPrevented: false, preventDefault() { this.defaultPrevented = true }, ...options }
    link.click(event)
    return event
  }
  return { click, visits }
}

test("a click goes to the section, as a new entry in the history", () => {
  const page = fakePage()
  assert.equal(page.click().defaultPrevented, true)
  assert.deepEqual(page.visits, ["push #se%C3%A7%C3%A3o"])
})

test("the section already in the address is gone to again, with no second entry", () => {
  const page = fakePage("#se%C3%A7%C3%A3o")
  page.click()
  assert.deepEqual(page.visits, ["replace #se%C3%A7%C3%A3o", "restart highlight"])
})

test("clicks meant for a new tab or window are the browser's", () => {
  for (const options of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }]) {
    const page = fakePage()
    assert.equal(page.click(options).defaultPrevented, false)
    assert.deepEqual(page.visits, [])
  }
})
