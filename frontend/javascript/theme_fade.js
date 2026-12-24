// Cross-fades the page when the theme is switched (#228), with a same-document view transition.
// Kept apart from the DOM so test/javascript/theme_fade.test.js can run it under `node --test`
// with stand-ins for the page.
//
// `fade(update)` runs `update`, which changes the theme, once the browser has captured the old
// colors. While the fade runs, <html data-theme-fade> scopes its styles (modules/_theme_fade.scss).
// Without startViewTransition, or under prefers-reduced-motion, `update` simply runs. A switch made
// during a fade starts a new one, and the browser drops the first.
//
// The browser gives <html> every click made during a transition, whatever is under the pointer;
// `clickedDuringFade(event, elements, root)` finds the element it was meant for.
export function clickedDuringFade({ target, clientX: x, clientY: y }, elements, root) {
  if (target !== root || !("themeFade" in root.dataset)) return undefined

  return [...elements].find((element) => {
    const { left, right, top, bottom } = element.getBoundingClientRect()
    return x >= left && x <= right && y >= top && y <= bottom
  })
}

export function createThemeFade({ document, matchMedia }) {
  const root = document.documentElement
  let current = null

  return function fade(update) {
    const fades = typeof document.startViewTransition === "function" &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!fades) return update()

    root.dataset.themeFade = ""
    const transition = document.startViewTransition(update)
    current = transition
    // A dropped transition rejects `ready`; the theme has changed all the same.
    transition.ready.catch(() => {})
    const tidy = () => { if (current === transition) delete root.dataset.themeFade }
    transition.finished.then(tidy, tidy)
  }
}
