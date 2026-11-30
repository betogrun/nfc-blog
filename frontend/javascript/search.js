// Search (#159, #208), on its page (src/search.erb) and in the dialog that opens over any page on
// a larger screen (search_dialog.js): both render the SearchBox component and run this class.
// Pagefind's script is loaded on the search page, or when the dialog first opens, and searches
// the index for the page's <html lang>. Under /pt/ the English index is merged in and the search
// keeps to the posts the Portuguese lists show (the listed filter): the translations and the
// English posts not translated yet. The words come from the box's data-search-* attributes; what
// a result shows is decided in search_view.js.
import { countText, resultEntry } from "./search_view.js"

const PAGEFIND = "/pagefind/pagefind.js"
const PAGE_SIZE = 10

export function setupSearch() {
  const root = document.querySelector("[data-search='page']")
  if (root) new SearchBox(root).start()
}

// Exported, with the loader and the navigation as options, for test/javascript/search_page.test.js.
// On the page the query lives in the address (?q=) and Esc clears it. In the dialog (`dialog`)
// the address is the page's behind it, Esc closes the dialog with the query kept for the next
// opening, and Enter opens the first result.
export class SearchBox {
  constructor(root, { dialog = false, load = loadPagefind, open = (href) => window.location.assign(href) } = {}) {
    this.root = root
    this.dialog = dialog
    this.load = load
    this.open = open
    this.words = root.dataset
    this.form = root.querySelector("form")
    this.input = root.querySelector("input[type='search']")
    this.status = root.querySelector(".search-status")
    this.list = root.querySelector(".search-results")
    this.more = root.querySelector(".search-more")
    this.results = []
    this.shown = 0
    this.shownQuery = null
  }

  // Loads the index the first time; later calls wait for that one.
  start() {
    this.started ??= this.begin()
    return this.started
  }

  async begin() {
    if (!this.dialog) {
      const query = new URLSearchParams(window.location.search).get("q") || ""
      this.input.value = query
      if (!query) this.input.focus()
    }

    try {
      this.pagefind = await this.load(this.words.searchMergeLanguage)
    } catch {
      this.status.textContent = this.words.searchUnavailable
      return
    }

    this.form.addEventListener("submit", (event) => {
      event.preventDefault()
      this.submit()
    })
    this.input.addEventListener("input", () => this.search(this.input.value))
    if (!this.dialog) {
      this.input.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || !this.input.value) return

        event.preventDefault()
        this.input.value = ""
        this.search("", 0)
      })
    }
    this.more.addEventListener("click", () => this.showMoreOnce())

    // Whatever is in the field once the index has loaded: the ?q= query, or what the reader
    // typed while it loaded.
    if (this.input.value) this.search(this.input.value, 0)
  }

  // Enter searches at once. In the dialog, once the results shown are the field's, it opens the
  // first of them.
  submit() {
    const first = this.dialog && this.shownQuery === this.input.value && this.list.querySelector("a[href]")
    if (first) this.open(first.href)
    else this.search(this.input.value, 0)
  }

  // A second click while a page of results loads would add that page twice.
  async showMoreOnce() {
    if (this.loadingMore) return

    this.loadingMore = true
    try {
      await this.showMore()
    } finally {
      this.loadingMore = false
    }
  }

  // Waits for a pause in typing (ms); a search started before it finishes is dropped.
  async search(query, pause = 250) {
    if (!this.dialog) keepInAddress(query)

    const search = query.trim() ? await this.pagefind.debouncedSearch(query, this.filters(), pause) : { results: [] }
    if (search === null || query !== this.input.value) return

    this.results = search.results
    this.shownQuery = query
    this.shown = 0
    this.list.replaceChildren()
    this.status.textContent = query.trim() ? countText(this.counts(), this.results.length, query) : ""
    await this.showMore()
  }

  async showMore() {
    const results = this.results
    const page = await Promise.all(results.slice(this.shown, this.shown + PAGE_SIZE).map((it) => it.data()))
    if (results !== this.results) return // a newer search replaced these

    const options = { dateFormat: this.words.searchDateFormat, mergeLanguage: this.words.searchMergeLanguage }
    this.list.append(...page.map((data) => this.item(resultEntry(data, options))))
    this.shown += page.length
    this.more.hidden = this.shown >= results.length
  }

  // Only the merged search needs one: each index holds a single language's posts.
  filters() {
    return this.words.searchMergeLanguage ? { filters: { listed: document.documentElement.dataset.locale } } : {}
  }

  counts() {
    return { zero: this.words.searchCountZero, one: this.words.searchCountOne, other: this.words.searchCountOther }
  }

  // The same parts as a post in the lists: the title (with "em inglês" for an English post under
  // /pt/), then Pagefind's excerpt with the matched words in <mark>, then the date.
  item(entry) {
    const item = element("li", "search-result")
    const link = element("a")
    const title = element("h2")
    const excerpt = element("p", "search-result-excerpt")
    const date = element("time")

    link.href = entry.href
    title.textContent = entry.title
    if (entry.otherLanguage) {
      item.lang = "en"
      const marker = element("span", "article-list-language")
      marker.lang = document.documentElement.lang
      marker.textContent = this.words.searchOtherLanguage
      title.append(" ", marker)
    }
    excerpt.innerHTML = entry.excerpt // Pagefind escapes the post's text and adds only <mark>
    date.dateTime = entry.datetime
    date.textContent = entry.date

    link.append(title)
    item.append(link, excerpt, date)
    return item
  }
}

async function loadPagefind(mergeLanguage) {
  const pagefind = await import(/* the built site's, not bundled */ PAGEFIND)
  await pagefind.options({ excerptLength: 24, excerptEllipsis: "…" })

  if (mergeLanguage) {
    // The same bundle, in its other language. Pagefind skips a merge of the primary bundle's
    // path, so it is given as a full URL.
    const bundle = new URL("/pagefind/", window.location.origin).href
    await pagefind.mergeIndex(bundle, { language: mergeLanguage })
  }

  await pagefind.init()
  return pagefind
}

// The query goes in the address (?q=), so a search can be shared, reloaded or returned to.
function keepInAddress(query) {
  const url = new URL(window.location.href)
  if (query.trim()) url.searchParams.set("q", query)
  else url.searchParams.delete("q")
  window.history.replaceState(null, "", url)
}

function element(name, className) {
  const node = document.createElement(name)
  if (className) node.className = className
  return node
}
