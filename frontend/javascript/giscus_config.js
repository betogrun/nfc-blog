// What frontend/javascript/giscus.js hands giscus (#169), kept free of the DOM so that
// `npm test` can check it.
export const GISCUS_ORIGIN = "https://giscus.app"

// giscus's built-in themes, chosen as the page's CSS does: an explicit choice from the
// toggle wins, otherwise the OS setting.
export function giscusTheme(chosen, prefersDark) {
  if (chosen === "dark" || chosen === "light") return chosen
  return prefersDark ? "dark" : "light"
}

// The attributes of giscus's <script>: its client, the comment box's data-* attributes
// (repository, category, mapping, language; see src/_components/comments.rb) and the theme.
export function scriptAttributes(boxAttributes, theme) {
  const data = boxAttributes.filter(([name]) => name.startsWith("data-"))
  return {
    src: `${GISCUS_ORIGIN}/client.js`,
    crossorigin: "anonymous",
    ...Object.fromEntries(data),
    "data-theme": theme
  }
}

// The message that changes the theme of a giscus frame already on the page.
export function themeMessage(theme) {
  return { giscus: { setConfig: { theme } } }
}
