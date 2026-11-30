// How an image opens and closes (#198): the picture on the page and the enlarged one take turns
// carrying the view-transition-name, so a same-document view transition morphs one into the
// other. Kept apart from the DOM so test/javascript/zoom_motion.test.js can run it under
// `node --test` with stand-ins for the page.
//
// `run(plan)` takes a function that returns { from, to, update } (or null, when there is nothing
// to do any more): `from` carries the name in the state the browser captures first, `update`
// changes the page and is told whether it morphs, and `to` carries the name in the new state.
// Without startViewTransition, or under prefers-reduced-motion, `update` simply runs. A request
// made while a transition runs waits for it to finish, and its plan is read only then.

export const MORPH_NAME = "zoom"

export function createZoomMotion({ document, matchMedia }) {
  let queue = null

  const canMorph = () =>
    typeof document.startViewTransition === "function" &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches

  const perform = (step) => {
    if (!step) return undefined

    const { from, to, update } = step
    if (!canMorph()) return update(false)

    from.style.viewTransitionName = MORPH_NAME
    const transition = document.startViewTransition(async () => {
      from.style.viewTransitionName = ""
      await update(true)
      to.style.viewTransitionName = MORPH_NAME
    })
    return transition.finished.finally(() => { to.style.viewTransitionName = "" })
  }

  return {
    canMorph,
    run(plan) {
      const result = queue ? queue.then(() => perform(plan())) : perform(plan())
      const settled = Promise.resolve(result).catch(() => {})
      queue = settled
      settled.then(() => { if (queue === settled) queue = null })
      return result
    }
  }
}
