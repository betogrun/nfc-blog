// The search's timing (#159): typing while the index loads, and the "more results" button; and
// what differs in the dialog (#208), where the same class runs. Run with `npm test`; the page's
// elements are stand-ins, and Pagefind's loader is replaced.
import { describe, test } from "node:test"
import assert from "node:assert/strict"

import { SearchBox } from "../../frontend/javascript/search.js"

globalThis.window ??= { location: { search: "" } }

// Keeps the listeners added to it, so a test can fire them.
const fakeElement = (extra = {}) => ({ value: "", hidden: false, textContent: "", listeners: {}, focus() {},
  addEventListener(type, listener) { this.listeners[type] = listener }, ...extra })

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
  const page = new SearchBox(root, { load: () => loading.promise })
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
  const page = new SearchBox(root, { load: async () => ({}) })
  const searched = []
  page.search = (query) => searched.push(query)

  await page.start()

  assert.deepEqual(searched, [])
})

test("a second click on more results while a page loads is ignored, and the next one works", async () => {
  const { root } = fakeRoot()
  const page = new SearchBox(root)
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
  const page = new SearchBox(root)
  let calls = 0
  page.showMore = async () => {
    calls += 1
    if (calls === 1) throw new Error("fragment failed")
  }

  await assert.rejects(page.showMoreOnce())
  await page.showMoreOnce()

  assert.equal(calls, 2)
})

test("the page starts from the query in its address", async () => {
  window.location.search = "?q=docker"
  const { root, parts } = fakeRoot()
  const page = new SearchBox(root, { load: async () => ({}) })
  const searched = []
  page.search = (query) => searched.push(query)

  await page.start()
  window.location.search = ""

  assert.equal(parts.input.value, "docker")
  assert.deepEqual(searched, ["docker"])
})

test("the dialog leaves the address alone: it isn't the search page's", async () => {
  window.location.search = "?q=docker"
  const { root, parts } = fakeRoot()
  const dialog = new SearchBox(root, { dialog: true, load: async () => ({}) })
  const searched = []
  dialog.search = (query) => searched.push(query)

  await dialog.start()
  window.location.search = ""

  assert.equal(parts.input.value, "")
  assert.deepEqual(searched, [])
})

test("the index loads once, however often the dialog opens", async () => {
  const { root } = fakeRoot()
  let loads = 0
  const dialog = new SearchBox(root, { dialog: true, load: async () => { loads += 1; return {} } })

  await Promise.all([dialog.start(), dialog.start()])
  await dialog.start()

  assert.equal(loads, 1)
})

// Esc closes the dialog (search_dialog.js) and the query waits for the next opening.
test("Esc clears the field on the page, and leaves it to the dialog", async () => {
  const escape = { key: "Escape", preventDefault() {} }

  const page = fakeRoot()
  const box = new SearchBox(page.root, { load: async () => ({}) })
  box.search = () => {}
  await box.start()
  page.parts.input.value = "rubocop"
  page.parts.input.listeners.keydown(escape)
  assert.equal(page.parts.input.value, "")

  const dialog = fakeRoot()
  await new SearchBox(dialog.root, { dialog: true, load: async () => ({}) }).start()
  dialog.parts.input.value = "rubocop"
  dialog.parts.input.listeners.keydown?.(escape)
  assert.equal(dialog.parts.input.value, "rubocop")
})

// Enter in the dialog's field opens the first result, once the results shown are the query's.
describe("Enter in the dialog", () => {
  function started(query, shown) {
    const { root, parts } = fakeRoot()
    const opened = []
    const box = new SearchBox(root, { dialog: true, open: (href) => opened.push(href), load: async () => ({}) })
    const searched = []
    box.search = (text) => searched.push(text)
    parts.input.value = query
    box.shownQuery = shown
    parts.list.querySelector = (selector) => (selector === "a[href]" ? { href: "/posts/first" } : null)
    return { box, parts, opened, searched }
  }

  test("opens the first result", () => {
    const { box, opened, searched } = started("rubocop", "rubocop")

    box.submit()

    assert.deepEqual(opened, ["/posts/first"])
    assert.deepEqual(searched, [])
  })

  test("searches at once while the results are an earlier query's", () => {
    const { box, opened, searched } = started("rubocop", "rubo")

    box.submit()

    assert.deepEqual(opened, [])
    assert.deepEqual(searched, ["rubocop"])
  })

  test("searches on the page, as before", () => {
    const { root, parts } = fakeRoot()
    const box = new SearchBox(root, { open: () => assert.fail("opened"), load: async () => ({}) })
    const searched = []
    box.search = (text) => searched.push(text)
    parts.input.value = "rubocop"
    box.shownQuery = "rubocop"

    box.submit()

    assert.deepEqual(searched, ["rubocop"])
  })
})
