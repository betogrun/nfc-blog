// How the comments load giscus and follow the theme (#169). Run with `npm test`.
import { test } from "node:test"
import assert from "node:assert/strict"

import { GISCUS_ORIGIN, giscusTheme, scriptAttributes, themeMessage } from "../../frontend/javascript/giscus_config.js"

const BOX = [
  ["id", "comments"], ["class", "article-comments"], ["aria-label", "Comments"],
  ["data-repo", "betogrun/nfc-blog"], ["data-mapping", "specific"], ["data-term", "posts/some-post"],
  ["data-lang", "pt"], ["data-loading", "lazy"]
]

test("a theme picked with the toggle wins; otherwise giscus follows the OS setting, as the page does", () => {
  assert.equal(giscusTheme("dark", false), "dark")
  assert.equal(giscusTheme("light", true), "light")
  assert.equal(giscusTheme(undefined, true), "dark")
  assert.equal(giscusTheme(undefined, false), "light")
})

test("the script loads giscus's client with the box's data attributes and the page's theme", () => {
  assert.deepEqual(scriptAttributes(BOX, "dark"), {
    src: `${GISCUS_ORIGIN}/client.js`,
    crossorigin: "anonymous",
    "data-repo": "betogrun/nfc-blog",
    "data-mapping": "specific",
    "data-term": "posts/some-post",
    "data-lang": "pt",
    "data-loading": "lazy",
    "data-theme": "dark"
  })
})

test("the box's own id, class and label stay on the box", () => {
  const names = Object.keys(scriptAttributes(BOX, "light"))

  for (const name of ["id", "class", "aria-label"]) assert.ok(!names.includes(name), name)
})

test("a theme change reaches giscus as a setConfig message", () => {
  assert.deepEqual(themeMessage("light"), { giscus: { setConfig: { theme: "light" } } })
})
