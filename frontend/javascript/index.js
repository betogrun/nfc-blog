import "$styles/index.scss"
import Zooming from "zooming"

import { setupThemeToggle } from "./theme"
import { setupShareButtons } from "./share"
import { setupCopyButtons } from "./copy_code"
import { setupDisqus } from "./disqus"
import { setupLanguageChoice } from "./language"
import { setupArrowKeys } from "./arrow_keys"

setupThemeToggle()
setupShareButtons()
setupCopyButtons()
setupDisqus()
setupLanguageChoice()
setupArrowKeys()

new Zooming({ customSize: "100%", scaleBase: 0.9, scaleExtra: 0 }).listen(".zooming")
