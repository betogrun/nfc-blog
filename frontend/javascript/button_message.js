// What a copy button says once it is used (#234): a message takes the place of its label for a
// moment, then the label comes back, each fading in unless motion is reduced. A message for a
// copy that worked is marked data-done on the button's text, and the styles put a ✓ before it
// (_base.scss), which screen readers skip. The window comes in as an argument so that
// `npm test` can hand it a stand-in.
const MESSAGE_FOR = 2000
const FADE = 150

export function buttonMessage(button, window = globalThis) {
  const text = button.ownerDocument.createElement("span")
  const label = button.textContent.trim()
  let timer
  text.className = "button-message"
  text.textContent = label
  button.replaceChildren(text)

  const show = (words, done) => {
    text.textContent = words
    text.toggleAttribute("data-done", done)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    text.animate({ opacity: [0, 1] }, { duration: FADE, easing: "ease" })
  }

  return function say(message, { done = false } = {}) {
    show(message, done)
    window.clearTimeout(timer)
    timer = window.setTimeout(() => show(label, false), MESSAGE_FOR)
  }
}
