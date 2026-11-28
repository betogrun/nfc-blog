// The search page's timing (#159): typing while the index loads, and the "more results" button.
// Run with `npm test`; the page's elements are stand-ins, and Pagefind's loader is replaced.
import { test } from "node:test"
import assert from "node:assert/strict"

import { SearchPage } from "../../frontend/javascript/search.js"

globalThis.window ??= { location: { search: "" } }

const fakeElement = (extra = {}) => ({ value: "", hidden: false, textContent: "", focus() {}, addEventListener() {}, ...extra })

function fakeRoot() {
  const parts = { form: fakeElement(), input: fakeElement(), status: fakeElement(), list: fakeElement(), more: fakeElement() }
  const selectors = { "form": parts.form, "input[type='search']": parts.input, ".search-status": parts.status,
    ".search-results": parts.list, ".search-more": parts.more }

  return { parts, root: { dataset: {}, querySelector: (selector) => selectors[selector] } }
}

// A promise the test settles itself.
function deferred() {
  let resolve
  const promise = new Promise((r) => { resolve = r })
  return { promise, resolve }
}

test("what the reader types while the index loads is searched once it has loaded", async () => {
  const { root, parts } = fakeRoot()
  const loading = deferred()
  const page = new SearchPage(root, { load: () => loading.promise })
  const searched = []
  page.search = (query) => searched.push(query)

  const started = page.start()
  parts.input.value = "rubocop"
  loading.resolve({})
  await started

  assert.deepEqual(searched, ["rubocop"])
})

test("an empty field starts no search", async () => {
  const { root } = fakeRoot()
  const page = new SearchPage(root, { load: async () => ({}) })
  const searched = []
  page.search = (query) => searched.push(query)

  await page.start()

  assert.deepEqual(searched, [])
})

test("a second click on more results while a page loads is ignored, and the next one works", async () => {
  const { root } = fakeRoot()
  const page = new SearchPage(root)
  const pages = [deferred(), deferred()]
  let calls = 0
  page.showMore = () => pages[calls++].promise

  const first = page.showMoreOnce()
  page.showMoreOnce()
  assert.equal(calls, 1)

  pages[0].resolve()
  await first
  const next = page.showMoreOnce()
  assert.equal(calls, 2)

  pages[1].resolve()
  await next
})

test("a page that fails to load releases the button", async () => {
  const { root } = fakeRoot()
  const page = new SearchPage(root)
  let calls = 0
  page.showMore = async () => {
    calls += 1
    if (calls === 1) throw new Error("fragment failed")
  }

  await assert.rejects(page.showMoreOnce())
  await page.showMoreOnce()

  assert.equal(calls, 2)
})
