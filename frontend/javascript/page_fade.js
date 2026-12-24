// Changes the page inside a same-document view transition of the whole window: the theme switch
// (#228) and the jump from the table of contents (#230).
// Kept apart from the DOM so test/javascript/page_fade.test.js can run it under `node --test`
// with stand-ins for the page.
//
// `fade(update)` runs `update` once the browser has captured the page as it was. While the fade
// runs, <html> carries the data attribute named by `mark` ("themeFade" is data-theme-fade), which
// scopes its styles (modules/_theme_fade.scss, modules/_section_jump.scss). Without
// startViewTransition, or under prefers-reduced-motion, `update` simply runs. A change made during
// a fade starts a new one, and the browser drops the first.
//
// The browser gives <html> every click made during a transition, whatever is under the pointer;
// `clickedDuringFade(event, elements, root)` finds the toggle it was meant for.
export function clickedDuringFade({ target, clientX: x, clientY: y }, elements, root) {
  if (target !== root || !("themeFade" in root.dataset)) return undefined

  return [...elements].find((element) => {
    const { left, right, top, bottom } = element.getBoundingClientRect()
    return x >= left && x <= right && y >= top && y <= bottom
  })
}

export function createPageFade({ document, matchMedia, mark }) {
  const root = document.documentElement
  let current = null

  return function fade(update) {
    const fades = typeof document.startViewTransition === "function" &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!fades) return update()

    root.dataset[mark] = ""
    const transition = document.startViewTransition(update)
    current = transition
    // A dropped transition rejects `ready`; the page has changed all the same.
    transition.ready.catch(() => {})
    const tidy = () => { if (current === transition) delete root.dataset[mark] }
    transition.finished.then(tidy, tidy)
  }
}
