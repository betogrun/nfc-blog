// The saved choice is applied before first paint by an inline script in the
// <head> (see src/_partials/_head.erb). Without one, CSS follows the OS setting.
import { clickedDuringFade, createPageFade } from "./page_fade"

const root = document.documentElement
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)")

const currentTheme = () => root.dataset.theme || (prefersDark.matches ? "dark" : "light")

// A <picture> source marked data-theme-source holds the dark theme's image and follows
// the OS setting; point it at an explicit choice instead (see src/_partials/_about_photo.erb).
const syncThemeSources = () => {
  if (!root.dataset.theme) return
  document.querySelectorAll("[data-theme-source]").forEach((source) => {
    source.media = root.dataset.theme === "dark" ? "all" : "not all"
  })
}

export function setupThemeToggle() {
  const fade = createPageFade({
    document,
    matchMedia: (query) => window.matchMedia(query),
    mark: "themeFade"
  })
  const toggles = document.querySelectorAll("[data-theme-toggle]")
  const label = () => {
    const next = currentTheme() === "dark" ? "light" : "dark"
    // The labels come translated from the page (data-label-dark, data-label-light).
    toggles.forEach((toggle) => toggle.setAttribute("aria-label", next === "dark" ? toggle.dataset.labelDark : toggle.dataset.labelLight))
  }

  toggles.forEach((toggle) => {
    // The next theme is read inside the fade, so two quick clicks go there and back.
    toggle.addEventListener("click", () => fade(() => {
      const theme = currentTheme() === "dark" ? "light" : "dark"
      root.dataset.theme = theme
      localStorage.setItem("theme", theme)
      syncThemeSources()
      label()
    }))
  })
  // A quick second click, made while the page fades, still reaches the toggle.
  root.addEventListener("click", (event) => clickedDuringFade(event, toggles, root)?.click())
  prefersDark.addEventListener("change", label)
  syncThemeSources()
  label()
}
