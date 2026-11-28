// What the search page shows for Pagefind's results (#159). Run with `npm test`.
import { test } from "node:test"
import assert from "node:assert/strict"

import { countText, formatDate, resultEntry } from "../../frontend/javascript/search_view.js"

const WORDS = {
  zero: "No posts for “%{query}”.",
  one: "1 post for “%{query}”",
  other: "%{count} posts for “%{query}”"
}

test("the count line names the query, in the singular for one post", () => {
  assert.equal(countText(WORDS, 0, "bundle"), "No posts for “bundle”.")
  assert.equal(countText(WORDS, 1, "bundle"), "1 post for “bundle”")
  assert.equal(countText(WORDS, 12, "bundle"), "12 posts for “bundle”")
})

test("the query is trimmed in the count line", () => {
  assert.equal(countText(WORDS, 2, "  git hooks "), "2 posts for “git hooks”")
})

test("dates follow the page's format, as the post lists write them", () => {
  assert.equal(formatDate("2024-09-01", "%Y-%m-%d"), "2024-09-01")
  assert.equal(formatDate("2024-09-01", "%d/%m/%Y"), "01/09/2024")
})

test("a missing date stays empty", () => {
  assert.equal(formatDate(undefined, "%d/%m/%Y"), "")
})

const data = (extra = {}) => ({
  url: "/posts/publishing-ruby-gems-with-github-actions.html",
  meta: { title: "Publishing Ruby Gems with GitHub Actions", date: "2024-09-01" },
  excerpt: "use the <mark>bundle</mark> gem command",
  filters: { tag: ["ruby"], listed: ["en", "pt"] },
  ...extra
})

test("a result links to the post's clean URL, as the site serves it", () => {
  assert.equal(resultEntry(data(), { dateFormat: "%Y-%m-%d" }).href, "/posts/publishing-ruby-gems-with-github-actions")
  assert.equal(resultEntry(data({ url: "/pt/posts/hello.html" }), { dateFormat: "%d/%m/%Y" }).href, "/pt/posts/hello")
})

// The merged index is loaded from a full URL, and Pagefind gives its results that origin.
test("a result's link stays on the path, whichever index it came from", () => {
  const url = "https://blog.example.test/posts/hello.html"

  assert.equal(resultEntry(data({ url }), { dateFormat: "%Y-%m-%d" }).href, "/posts/hello")
})

test("a result has the post's title, excerpt and date in the page's format", () => {
  const entry = resultEntry(data(), { dateFormat: "%d/%m/%Y" })

  assert.equal(entry.title, "Publishing Ruby Gems with GitHub Actions")
  assert.equal(entry.excerpt, "use the <mark>bundle</mark> gem command")
  assert.equal(entry.datetime, "2024-09-01")
  assert.equal(entry.date, "01/09/2024")
})

// Under /pt/ the English index is merged in (mergeLanguage "en"); an English post is listed in
// English, a translation only in Portuguese.
test("an English post is marked as in the other language only on the Portuguese page", () => {
  const translation = data({ url: "/pt/posts/hello.html", filters: { listed: ["pt"] } })

  assert.equal(resultEntry(data(), { dateFormat: "%d/%m/%Y", mergeLanguage: "en" }).otherLanguage, true)
  assert.equal(resultEntry(translation, { dateFormat: "%d/%m/%Y", mergeLanguage: "en" }).otherLanguage, false)
  assert.equal(resultEntry(data(), { dateFormat: "%Y-%m-%d" }).otherLanguage, false)
})
