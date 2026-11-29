import { GISCUS_ORIGIN, giscusTheme, scriptAttributes, themeMessage } from "./giscus_config.js"

// Loads the comments (#169) when their box comes near the viewport, so a reader who never
// scrolls that far fetches nothing from giscus. Then keeps giscus in the page's theme.
// The page comes in as an argument so that `npm test` can hand it stand-ins.
export function setupComments({ document, window } = globalThis) {
  const box = document.getElementById("comments")
  if (!box) return

  const root = document.documentElement
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)")
  const currentTheme = () => giscusTheme(root.dataset.theme, prefersDark.matches)

  const load = () => {
    const script = document.createElement("script")
    const attributes = scriptAttributes([...box.attributes].map(({ name, value }) => [name, value]), currentTheme())
    Object.entries(attributes).forEach(([name, value]) => script.setAttribute(name, value))
    script.async = true
    box.appendChild(script)
  }

  if (window.IntersectionObserver) {
    const observer = new window.IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      observer.disconnect()
      load()
    }, { rootMargin: "800px 0px" })
    observer.observe(box)
  } else {
    load()
  }

  const sync = () => {
    const frame = box.querySelector("iframe.giscus-frame")
    frame?.contentWindow?.postMessage(themeMessage(currentTheme()), GISCUS_ORIGIN)
  }
  new window.MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["data-theme"] })
  prefersDark.addEventListener("change", sync)
  // A toggle while the frame was still loading: send the theme once giscus first speaks.
  const onFirstMessage = (event) => {
    if (event.origin !== GISCUS_ORIGIN) return
    window.removeEventListener("message", onFirstMessage)
    sync()
  }
  window.addEventListener("message", onFirstMessage)
}
