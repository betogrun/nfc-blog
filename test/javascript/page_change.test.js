// When the header stays in place between pages (#236). Run with `npm test`; the page is a stand-in.
import { test } from "node:test"
import assert from "node:assert/strict"

import { setupPageChange } from "../../frontend/javascript/page_change.js"

test("the header keeps its name at the top of the page and loses it on one scrolled down", () => {
  const listeners = {}
  let top = 0
  const header = { style: {}, getBoundingClientRect: () => ({ top }) }
  setupPageChange({
    document: { querySelector: () => header },
    window: { addEventListener: (type, listener) => { listeners[type] = listener } }
  })

  listeners.pageswap()
  assert.equal(header.style.viewTransitionName, "")
  top = -400
  listeners.pageswap()
  assert.equal(header.style.viewTransitionName, "none")
  top = 0
  listeners.pagereveal()
  assert.equal(header.style.viewTransitionName, "", "back at the top, it stays again")
})
