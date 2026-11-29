// Line breaking for the Open Graph cards (#161): pure functions over a `measure(text)`
// callback, so they are tested without fonts (test/javascript/og_card_layout.test.js).

// Greedy line breaking: as many words on a line as fit in `width`. A word wider than the
// line gets a line of its own.
export function wrap(text, measure, width) {
  const lines = []
  for (const word of text.trim().split(/\s+/)) {
    const last = lines.at(-1)
    if (last !== undefined && measure(`${last} ${word}`) <= width) {
      lines[lines.length - 1] = `${last} ${word}`
    } else {
      lines.push(word)
    }
  }
  return lines
}

// The same number of lines as `wrap`, with their lengths evened out: the narrowest width that
// still gives that many lines, so a title doesn't end on a lone short word.
export function balance(text, measure, width) {
  const count = wrap(text, measure, width).length
  if (count < 2) return wrap(text, measure, width)

  let low = 0
  let high = width
  while (high - low > 1) {
    const middle = (low + high) / 2
    if (wrap(text, measure, middle).length > count) low = middle
    else high = middle
  }
  return wrap(text, measure, high)
}

// The largest of `sizes` (font sizes, largest first) at which the text fits in `maxLines`
// lines of `width`, with its balanced lines; the smallest size if none fits.
// `measureAt(size)` returns a measure function for that size.
export function fit(text, measureAt, width, { sizes, maxLines }) {
  for (const size of sizes) {
    const measure = measureAt(size)
    const lines = balance(text, measure, width)
    if (lines.length <= maxLines && lines.every((line) => measure(line) <= width)) {
      return { size, lines }
    }
  }
  const size = sizes.at(-1)
  return { size, lines: balance(text, measureAt(size), width) }
}

// The line over the title: the date and as many of the topics as fit in `width`, dropping
// them from the last.
export function metaLine(date, topics, measure, width) {
  for (let count = topics.length; count > 0; count--) {
    const line = `${date} · ${topics.slice(0, count).join(", ")}`
    if (measure(line) <= width) return line
  }
  return date
}
