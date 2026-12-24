// On the way to another page the header stays in place (#236, modules/_page_change.scss), but only
// when it is where the next page shows it. On a page scrolled down it isn't, and it would fly in
// from above; without its name it leaves and arrives with the page. Checked as the page is left
// and as it shows, which also covers a page the back button brings back as it was. The page comes
// in as an argument so that `npm test` can hand it a stand-in.
export function setupPageChange({ document, window } = globalThis) {
  const header = document.querySelector(".site-header")
  if (!header) return

  const nameHeader = () => {
    header.style.viewTransitionName = header.getBoundingClientRect().top < 0 ? "none" : ""
  }
  window.addEventListener("pageswap", nameHeader)
  window.addEventListener("pagereveal", nameHeader)
}
