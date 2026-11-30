// How an image morphs in and out of its dialog (#198). Run with `npm test`; the page and its view
// transitions are stand-ins.
import { test } from "node:test"
import assert from "node:assert/strict"

import { createZoomMotion, MORPH_NAME } from "../../frontend/javascript/zoom_motion.js"

const element = (name) => ({ name, style: { viewTransitionName: "" } })

// A document whose view transitions record which elements carry the name when the browser would
// capture the old state and the new one, and finish when the test says so.
function fakePage({ transitions = true, reducedMotion = false } = {}) {
  const elements = [element("picture"), element("enlarged")]
  const named = () => elements.filter((e) => e.style.viewTransitionName === MORPH_NAME).map((e) => e.name)
  const captures = []
  const running = []

  const document = { documentElement: { dataset: {} } }
  const direction = () => document.documentElement.dataset.zoomMorph
  if (transitions) {
    document.startViewTransition = (update) => {
      const capture = { old: named(), direction: direction() }
      captures.push(capture)
      let finish
      const finished = new Promise((resolve) => { finish = resolve })
      const done = Promise.resolve().then(update).then(() => {
        capture.new = named()
        if (direction() !== capture.direction) capture.direction = "changed"
      })
      running.push(() => done.then(finish))
      return { finished }
    }
  }

  return {
    document,
    matchMedia: (query) => ({ matches: reducedMotion && query === "(prefers-reduced-motion: reduce)" }),
    picture: elements[0],
    enlarged: elements[1],
    named,
    direction,
    captures,
    finishAll: async () => { while (running.length) await running.shift()() }
  }
}

test("without view transitions the page changes at once, with no names", () => {
  const page = fakePage({ transitions: false })
  const motion = createZoomMotion(page)
  const calls = []

  motion.run(() => ({ from: page.picture, to: page.enlarged, update: (morphing) => calls.push(morphing) }))

  assert.deepEqual(calls, [false])
  assert.deepEqual(page.named(), [])
  assert.equal(motion.canMorph(), false)
})

test("under reduced motion the page changes at once, with no transition", () => {
  const page = fakePage({ reducedMotion: true })
  const motion = createZoomMotion(page)
  const calls = []

  motion.run(() => ({ from: page.picture, to: page.enlarged, update: (morphing) => calls.push(morphing) }))

  assert.deepEqual(calls, [false])
  assert.equal(page.captures.length, 0)
})

test("the name moves from the picture to the enlarged image, one element at a time", async () => {
  const page = fakePage()
  const motion = createZoomMotion(page)
  const calls = []

  const done = motion.run(() => ({ kind: "open", from: page.picture, to: page.enlarged, update: (morphing) => calls.push(morphing) }))
  await page.finishAll()
  await done

  assert.deepEqual(calls, [true])
  assert.deepEqual(page.captures, [{ old: ["picture"], new: ["enlarged"], direction: "open" }])
  assert.deepEqual(page.named(), [])
})

test("and back for the close", async () => {
  const page = fakePage()
  const motion = createZoomMotion(page)

  const done = motion.run(() => ({ kind: "close", from: page.enlarged, to: page.picture, update: () => {} }))
  await page.finishAll()
  await done

  assert.deepEqual(page.captures, [{ old: ["enlarged"], new: ["picture"], direction: "close" }])
  assert.deepEqual(page.named(), [])
})

test("the page says which way the image is going only while it morphs", async () => {
  const page = fakePage()
  const motion = createZoomMotion(page)

  const done = motion.run(() => ({ kind: "open", from: page.picture, to: page.enlarged, update: () => {} }))
  assert.equal(page.direction(), "open")
  await page.finishAll()
  await done

  assert.equal(page.direction(), undefined)
})

test("without a transition the page doesn't say which way", () => {
  const page = fakePage({ reducedMotion: true })
  const motion = createZoomMotion(page)
  let seen

  motion.run(() => ({ kind: "open", from: page.picture, to: page.enlarged, update: () => { seen = page.direction() } }))

  assert.equal(seen, undefined)
  assert.equal(page.direction(), undefined)
})

test("the new state waits for an update that takes time, like an image decoding", async () => {
  const page = fakePage()
  const motion = createZoomMotion(page)
  let sized = false

  const done = motion.run(() => ({
    kind: "open",
    from: page.picture,
    to: page.enlarged,
    update: async () => { await new Promise((resolve) => setTimeout(resolve, 5)); sized = true }
  }))
  await page.finishAll()
  await done

  assert.equal(sized, true)
  assert.deepEqual(page.captures[0].new, ["enlarged"])
})

test("a request made while a transition runs waits for it, and is read only then", async () => {
  const page = fakePage()
  const motion = createZoomMotion(page)
  const order = []
  let open = false

  const opening = motion.run(() => ({ kind: "open", from: page.picture, to: page.enlarged, update: () => { open = true; order.push("open") } }))
  const closing = motion.run(() => {
    order.push(`close planned, open: ${open}`)
    return { kind: "close", from: page.enlarged, to: page.picture, update: () => { open = false; order.push("close") } }
  })
  const again = motion.run(() => {
    if (!open) order.push("nothing to close")
    return null
  })

  assert.equal(page.captures.length, 1)
  await page.finishAll()
  await opening
  await new Promise((resolve) => setTimeout(resolve, 0))
  await page.finishAll()
  await closing
  await again

  assert.deepEqual(order, ["open", "close planned, open: true", "close", "nothing to close"])
  assert.deepEqual(page.captures, [
    { old: ["picture"], new: ["enlarged"], direction: "open" },
    { old: ["enlarged"], new: ["picture"], direction: "close" }
  ])
  assert.deepEqual(page.named(), [])
})

test("once a transition is over, the next request runs at once", async () => {
  const page = fakePage({ transitions: false })
  const motion = createZoomMotion(page)
  const calls = []

  await motion.run(() => ({ from: page.picture, to: page.enlarged, update: () => calls.push("open") }))
  await new Promise((resolve) => setTimeout(resolve, 0))
  motion.run(() => ({ from: page.enlarged, to: page.picture, update: () => calls.push("close") }))

  assert.deepEqual(calls, ["open", "close"])
})
