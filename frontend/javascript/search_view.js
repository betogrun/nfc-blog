// What the search page shows for Pagefind's results (#159), kept apart from the DOM so
// test/javascript/search_view.test.js can run it under `node --test`.

// The line above the results. `words` holds the page's zero, one and other strings, with
// %{count} and %{query} to fill in.
export function countText(words, count, query) {
  const form = count === 0 ? "zero" : count === 1 ? "one" : "other"

  return words[form].replaceAll("%{count}", String(count)).replaceAll("%{query}", query.trim())
}

// An ISO date (YYYY-MM-DD) in the page's strftime format; the site uses %Y, %m and %d only.
export function formatDate(iso, format) {
  if (!iso) return ""

  const [year, month, day] = iso.split("-")
  return format.replaceAll("%Y", year).replaceAll("%m", month).replaceAll("%d", day)
}

// One result, from the data Pagefind loads for it. Pagefind keeps the built file's URL
// (/posts/slug.html), with the origin for the merged index; the site serves the path without
// the extension. `mergeLanguage` is set under /pt/, where the English index is merged in: a
// post listed in that language (the listed filter, src/_layouts/post.erb) is an English one.
export function resultEntry(data, { dateFormat, mergeLanguage = null }) {
  const datetime = data.meta.date || ""
  const listed = data.filters?.listed || []

  return {
    href: new URL(data.url, "https://site.invalid").pathname.replace(/\.html$/, ""),
    title: data.meta.title,
    excerpt: data.excerpt,
    datetime,
    date: formatDate(datetime, dateFormat),
    otherLanguage: Boolean(mergeLanguage) && listed.includes(mergeLanguage)
  }
}
