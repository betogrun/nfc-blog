// The switch in the keyboard shortcuts' list that turns the single-key shortcuts off (#203), for
// WCAG 2.1.4: h, l, j, k, gg, G, / and ? then do nothing (key_guards.js), while ← → and Esc,
// which aren't character keys, still work. On until the reader turns them off; the choice is kept
// in localStorage, as the theme is. Kept apart from the DOM so test/javascript/single_keys.test.js
// can run it under `node --test`, with a stand-in for `storage`.

export const SINGLE_KEYS = "single-key-shortcuts"

export function singleKeysOn(storage) {
  try {
    return storage?.getItem(SINGLE_KEYS) !== "off"
  } catch {
    return true // storage refused (a privacy setting): the default
  }
}

export function saveSingleKeys(storage, on) {
  try {
    storage?.setItem(SINGLE_KEYS, on ? "on" : "off")
  } catch {
    // Not kept past this page; the switch still holds for it.
  }
}
