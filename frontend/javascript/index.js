import "$styles/index.scss"
import Zooming from "zooming"

import { setupThemeToggle } from "./theme"
import { setupShareButtons } from "./share"
import { setupCopyButtons } from "./copy_code"
import { setupComments } from "./giscus"
import { setupLanguageChoice } from "./language"
import { setupKeyboard } from "./keyboard"
import { setupSearch } from "./search"

setupThemeToggle()
setupShareButtons()
setupCopyButtons()
setupComments()
setupLanguageChoice()
setupKeyboard()
setupSearch()

new Zooming({ customSize: "100%", scaleBase: 0.9, scaleExtra: 0 }).listen(".zooming")
