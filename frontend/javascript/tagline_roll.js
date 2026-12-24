// The d8 after the home's tagline (#239) rolls another one: the die spins while the tagline fades
// out and the new one fades in. The component's inline script (src/_components/tagline.rb) shows
// the roll and keeps it for the visit. The page comes in as an argument so that `npm test` can
// hand it a stand-in.
const LEAVE = 150
const ARRIVE = 250

// Any face but the one showing, each as likely: a click always changes the tagline.
export function nextRoll(current, sides, random = Math.random) {
  const roll = Math.floor(random() * (sides - 1)) + 1
  return roll < current ? roll : roll + 1
}

export function setupTaglineRoll({ document, window } = globalThis) {
  const tagline = document.querySelector(".site-tagline")
  if (!tagline?.showRoll) return

  const button = tagline.querySelector(".tagline-roll")
  const text = tagline.querySelector(".tagline-text")
  let rolling = false

  button.addEventListener("click", async () => {
    if (rolling) return

    const roll = nextRoll(Number(tagline.dataset.roll), Number(tagline.dataset.sides))
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return tagline.showRoll(roll)

    rolling = true
    const die = button.firstElementChild
    die.animate({ rotate: ["0deg", "360deg"] }, { duration: LEAVE + ARRIVE, easing: "ease-out" })
    await text.animate({ opacity: [1, 0] }, { duration: LEAVE, easing: "ease-in", fill: "forwards" }).finished
    text.getAnimations().forEach((fade) => fade.cancel())
    const { left } = button.getBoundingClientRect()
    tagline.showRoll(roll)
    // The line is centered, so another length moves the die; it slides there instead of jumping.
    const shift = left - button.getBoundingClientRect().left
    die.animate({ translate: [`${shift}px`, "0px"] }, { duration: ARRIVE, easing: "ease-out" })
    await text.animate({ opacity: [0, 1] }, { duration: ARRIVE, easing: "ease-out" }).finished
    rolling = false
  })
}
