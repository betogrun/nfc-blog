// What a copy button says once it is used (#234). Run with `npm test`; the button and the window
// are stand-ins.
import { test } from "node:test"
import assert from "node:assert/strict"

import { buttonMessage } from "../../frontend/javascript/button_message.js"

function setup({ reducedMotion = false } = {}) {
  const text = {
    done: false,
    fades: 0,
    toggleAttribute(name, on) { if (name === "data-done") this.done = on },
    animate() { this.fades += 1 }
  }
  const button = {
    textContent: "\n  Copy ",
    ownerDocument: { createElement: () => text },
    replaceChildren() {}
  }
  const timers = new Map()
  let id = 0
  const window = {
    matchMedia: () => ({ matches: reducedMotion }),
    setTimeout: (run) => { timers.set(++id, run); return id },
    clearTimeout: (timer) => timers.delete(timer)
  }
  const elapse = () => { const due = [...timers.values()]; timers.clear(); due.forEach((run) => run()) }
  return { say: buttonMessage(button, window), text, timers, elapse }
}

test("a copy that worked shows its message with a check, then the label again", () => {
  const { say, text, elapse } = setup()
  assert.equal(text.textContent, "Copy")
  say("Copied", { done: true })
  assert.deepEqual([text.textContent, text.done, text.fades], ["Copied", true, 1])
  elapse()
  assert.deepEqual([text.textContent, text.done, text.fades], ["Copy", false, 2])
})

test("a failure has no check, even right after a copy that worked", () => {
  const { say, text, timers } = setup()
  say("Copied", { done: true })
  say("Copy failed")
  assert.deepEqual([text.textContent, text.done], ["Copy failed", false])
  assert.equal(timers.size, 1, "the label comes back once")
})

test("under reduced motion the words change without a fade", () => {
  const { say, text, elapse } = setup({ reducedMotion: true })
  say("Copied", { done: true })
  elapse()
  assert.deepEqual([text.textContent, text.fades], ["Copy", 0])
})
