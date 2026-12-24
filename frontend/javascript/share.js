// The share button (#145). On phones (a coarse pointer and the Web Share API) it opens the
// system share sheet, falling back to copying the post's URL. Everywhere else it shows and
// hides the row of share links under it (the ShareLinks component), where "copy link"
// copies the URL; the page about subscribing (#247) copies the feed's address with it too. Hidden in the HTML, so it only shows when JavaScript runs.
import { buttonMessage } from "./button_message"
import { shareMode } from "./share_mode"

async function copy(button, say) {
  const { shareUrl: url, shareCopied: copied, shareFailed: failed } = button.dataset

  try {
    await navigator.clipboard.writeText(url)
    say(copied, { done: true })
  } catch {
    say(failed)
  }
}

const usesShareSheet = () =>
  shareMode({ webShare: Boolean(navigator.share), coarsePointer: matchMedia("(pointer: coarse)").matches }) === "sheet"

export function setupShareButtons() {
  document.querySelectorAll("[data-share-copy]").forEach((button) => {
    if (!navigator.clipboard) return (button.closest(".share-links li") || button).remove()

    button.hidden = false
    const say = buttonMessage(button)
    button.addEventListener("click", () => copy(button, say))
  })

  document.querySelectorAll("[data-share]").forEach((button) => {
    const row = document.getElementById(button.getAttribute("aria-controls"))

    if (usesShareSheet()) {
      button.removeAttribute("aria-expanded")
      button.removeAttribute("aria-controls")
      const say = buttonMessage(button)
      button.addEventListener("click", async () => {
        const { shareTitle: title, shareUrl: url } = button.dataset

        try {
          await navigator.share({ title, url })
        } catch (error) {
          // AbortError: the reader closed the share sheet. Anything else: copy instead.
          if (error.name !== "AbortError" && navigator.clipboard) await copy(button, say)
        }
      })
    } else {
      button.removeAttribute("aria-live")
      button.addEventListener("click", () => {
        const open = button.getAttribute("aria-expanded") !== "true"
        button.setAttribute("aria-expanded", open)
        row.hidden = !open
      })
    }
    button.closest("[hidden]")?.removeAttribute("hidden")
  })
}
