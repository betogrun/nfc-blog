// When the comments load giscus, and how a theme change reaches it (#169). Run with `npm test`;
// the page, its observers and giscus's frame are stand-ins.
import { test } from "node:test"
import assert from "node:assert/strict"

import { setupComments } from "../../frontend/javascript/giscus.js"
import { GISCUS_ORIGIN } from "../../frontend/javascript/giscus_config.js"

function fakePage({ theme, prefersDark = false, intersection = true, box = true } = {}) {
  const sent = []
  const frame = { contentWindow: { postMessage: (message, origin) => sent.push({ message, origin }) } }
  const listeners = { message: [], scheme: [] }
  let visible, themeChanged, frameShown = false

  const comments = {
    attributes: [{ name: "id", value: "comments" }, { name: "data-term", value: "posts/some-post" }],
    scripts: [],
    appendChild(script) { this.scripts.push(script) },
    querySelector: (selector) => (selector === "iframe.giscus-frame" && frameShown ? frame : null)
  }
  const root = { dataset: theme ? { theme } : {} }

  const document = {
    documentElement: root,
    getElementById: (id) => (id === "comments" && box ? comments : null),
    createElement: () => ({ attributes: {}, setAttribute(name, value) { this.attributes[name] = value } })
  }
  const window = {
    matchMedia: () => ({ get matches() { return prefersDark }, addEventListener: (_, f) => listeners.scheme.push(f) }),
    MutationObserver: class { constructor(f) { themeChanged = f } observe() {} },
    addEventListener: (type, f) => listeners[type].push(f),
    removeEventListener: (type, f) => { listeners[type] = listeners[type].filter((g) => g !== f) }
  }
  if (intersection) {
    window.IntersectionObserver = class {
      constructor(f) { this.connected = true; visible = () => this.connected && f([{ isIntersecting: true }]) }
      observe() {}
      disconnect() { this.connected = false }
    }
  }

  return {
    document, window, comments, root, sent,
    scrollNear: () => visible(),
    toggle(next) { root.dataset.theme = next; themeChanged() },
    switchOs(dark) { prefersDark = dark; listeners.scheme.forEach((f) => f()) },
    showFrame() { frameShown = true },
    giscusSays(origin = GISCUS_ORIGIN) { [...listeners.message].forEach((f) => f({ origin })) }
  }
}

test("nothing loads until the comments come near, then giscus loads once", () => {
  const page = fakePage()
  setupComments(page)

  assert.equal(page.comments.scripts.length, 0)
  page.scrollNear()
  page.scrollNear()
  assert.equal(page.comments.scripts.length, 1)
  assert.equal(page.comments.scripts[0].attributes.src, `${GISCUS_ORIGIN}/client.js`)
  assert.equal(page.comments.scripts[0].attributes["data-term"], "posts/some-post")
})

test("giscus loads in the page's theme: the toggle's choice, otherwise the OS setting", () => {
  const chosen = fakePage({ theme: "dark" })
  setupComments(chosen)
  chosen.scrollNear()
  assert.equal(chosen.comments.scripts[0].attributes["data-theme"], "dark")

  const os = fakePage({ prefersDark: true })
  setupComments(os)
  os.scrollNear()
  assert.equal(os.comments.scripts[0].attributes["data-theme"], "dark")
})

test("without IntersectionObserver, giscus loads at once", () => {
  const page = fakePage({ intersection: false })
  setupComments(page)

  assert.equal(page.comments.scripts.length, 1)
})

test("a page without comments sets nothing up", () => {
  const page = fakePage({ box: false })

  assert.doesNotThrow(() => setupComments(page))
})

test("the theme toggle sends giscus's frame the new theme, to giscus's origin only", () => {
  const page = fakePage({ theme: "light" })
  setupComments(page)
  page.scrollNear()
  page.showFrame()

  page.toggle("dark")

  assert.deepEqual(page.sent, [{ message: { giscus: { setConfig: { theme: "dark" } } }, origin: GISCUS_ORIGIN }])
})

test("a change of the OS setting reaches giscus when no theme was picked", () => {
  const page = fakePage()
  setupComments(page)
  page.scrollNear()
  page.showFrame()

  page.switchOs(true)

  assert.deepEqual(page.sent.map(({ message }) => message.giscus.setConfig.theme), ["dark"])
})

test("a toggle while giscus loads reaches it once giscus first speaks, and only from its origin", () => {
  const page = fakePage({ theme: "light" })
  setupComments(page)
  page.scrollNear()

  page.toggle("dark")
  assert.deepEqual(page.sent, [])

  page.showFrame()
  page.giscusSays("https://example.com")
  assert.deepEqual(page.sent, [])

  page.giscusSays()
  page.giscusSays()
  assert.deepEqual(page.sent.map(({ message }) => message.giscus.setConfig.theme), ["dark"])
})
