// How a post's title is laid out on its Open Graph card (#161). Run with `npm test`.
import { test } from "node:test"
import assert from "node:assert/strict"

import { balance, fit, metaLine, wrap } from "../../frontend/og_card/layout.js"

// One unit per character, so widths are lengths.
const length = (text) => text.length

test("wrap puts as many words on a line as fit", () => {
  assert.deepEqual(wrap("Syncing a fork", length, 20), ["Syncing a fork"])
  assert.deepEqual(wrap("Running docker commands without sudo", length, 16),
    ["Running docker", "commands without", "sudo"])
})

test("wrap gives a word wider than the line a line of its own", () => {
  assert.deepEqual(wrap("a supercalifragilistic word", length, 10), ["a", "supercalifragilistic", "word"])
})

test("wrap ignores extra spaces", () => {
  assert.deepEqual(wrap("  Syncing   a fork ", length, 20), ["Syncing a fork"])
})

test("balance keeps the line count and evens out the lines", () => {
  assert.deepEqual(wrap("Renaming the default Git branch to main", length, 32),
    ["Renaming the default Git branch", "to main"])
  assert.deepEqual(balance("Renaming the default Git branch to main", length, 32),
    ["Renaming the default", "Git branch to main"])
})

test("balance leaves a single line alone", () => {
  assert.deepEqual(balance("Syncing a fork", length, 40), ["Syncing a fork"])
})

test("fit takes the largest size at which the title fits in the line limit", () => {
  // At size s a character is s/10 wide, so the line holds 2000/s characters.
  const measureAt = (size) => (text) => (text.length * size) / 10
  const title = "Publicando gems Ruby com GitHub Actions" // 39 characters

  assert.deepEqual(fit(title, measureAt, 200, { sizes: [80, 60, 40], maxLines: 3 }),
    { size: 80, lines: ["Publicando gems Ruby", "com GitHub Actions"] })
  assert.equal(fit(title, measureAt, 200, { sizes: [200, 60, 40], maxLines: 3 }).size, 60)
  assert.equal(fit(title, measureAt, 200, { sizes: [80, 60, 40], maxLines: 1 }).size, 40)
})

test("fit falls back to the smallest size when nothing fits", () => {
  const measureAt = (size) => (text) => text.length * size
  const { size, lines } = fit("Why our deploy pipeline took forty minutes", measureAt, 100, { sizes: [9, 8], maxLines: 2 })

  assert.equal(size, 8)
  assert.ok(lines.length > 2)
})

test("metaLine shows the date and the topics", () => {
  assert.equal(metaLine("2018-02-02", ["Git", "GitHub"], length, 80), "2018-02-02 · Git, GitHub")
  assert.equal(metaLine("2018-02-02", [], length, 80), "2018-02-02")
})

test("metaLine leaves out the topics that don't fit, from the last", () => {
  const topics = ["Rails", "Pagy", "Tailwind CSS", "Daisy UI"]

  assert.equal(metaLine("2024-07-11", topics, length, 40), "2024-07-11 · Rails, Pagy, Tailwind CSS")
  assert.equal(metaLine("2024-07-11", topics, length, 12), "2024-07-11")
})
