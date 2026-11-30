// Draws the Open Graph cards as SVG, 1200×630. A post's card (#161) is laid out like the post
// page: the date and topics in mono over the title, then a rule with the site name and its
// address. The site card (#181), for the pages that aren't posts, is the masthead centred.
// Every word becomes glyph outlines, drawn by fontkit from the self-hosted fonts, so the
// renderer needs no fonts of its own.
import * as fontkit from "fontkit"
import { fileURLToPath } from "node:url"
import { fit, metaLine } from "./layout.js"

export const WIDTH = 1200
export const HEIGHT = 630
const MARGIN = 88

// The light palette from frontend/styles/_themes.scss.
const COLORS = { paper: "#fbfaf7", ink: "#1a1917", meta: "#6b675f", rule: "#c9c4ba" }

// Titles are EB Garamond at 400, the variable font's default instance, as on the site
// (fontkit can't apply variations to a WOFF2 font).
const FONTS = fileURLToPath(new URL("../fonts/", import.meta.url))
const fonts = {}
const font = (file) => (fonts[file] ??= fontkit.openSync(FONTS + file))
const display = () => font("EB-Garamond-400-500.woff2")
const italic = () => font("EB-Garamond-400-italic.woff2")
const mono = () => font("IBM-Plex-Mono-400.woff2")

// A line of text in one font at one size, with optional letter spacing (in em, between
// glyphs): its width, and its outlines at a given position.
class Run {
  constructor(face, text, size, spacing = 0) {
    this.run = face.layout(text)
    this.scale = size / face.unitsPerEm
    this.spacing = spacing * size
    this.width = this.run.advanceWidth * this.scale + this.spacing * Math.max(this.run.glyphs.length - 1, 0)
  }

  // The outlines, with the baseline starting at (x, y).
  path(x, y) {
    let pen = x
    return this.run.glyphs.map((glyph, index) => {
      const { xAdvance, xOffset, yOffset } = this.run.positions[index]
      const outline = glyph.path.scale(this.scale, -this.scale)
        .translate(pen + xOffset * this.scale, y - yOffset * this.scale).toSVG()
      pen += xAdvance * this.scale + this.spacing
      return outline
    }).join("")
  }
}

// Runs set one after another on a baseline, with a gap after each.
class Line {
  constructor(runs, gaps) {
    this.runs = runs
    this.gaps = gaps
    this.width = runs.reduce((width, run, index) => width + run.width + (gaps[index] ?? 0), 0)
  }

  path(x, y) {
    let pen = x
    return this.runs.map((run, index) => {
      const outline = run.path(pen, y)
      pen += run.width + (this.gaps[index] ?? 0)
      return outline
    }).join("")
  }
}

const text = (run, x, y, color) => `<path fill="${color}" d="${run.path(x, y)}"/>`
const rule = (y) => `<rect x="${MARGIN}" y="${y}" width="${WIDTH - 2 * MARGIN}" height="2" fill="${COLORS.rule}"/>`

// The title takes the largest size at which it fits in three lines, centred on y = 300.
function title(value) {
  const measureAt = (size) => (line) => new Run(display(), line, size).width
  const { size, lines } = fit(value, measureAt, WIDTH - 2 * MARGIN, { sizes: [88, 80, 72, 64, 56], maxLines: 3 })
  const lineHeight = size * 1.1
  const first = 300 - (lineHeight * lines.length) / 2 + size * 0.78
  return lines.map((line, index) => text(new Run(display(), line, size), MARGIN, first + index * lineHeight, COLORS.ink))
}

// The date and topics in mono, 22px, as many topics as fit.
function meta(date, topics) {
  const line = metaLine(date, topics, (value) => new Run(mono(), value, 22).width, WIDTH - 2 * MARGIN)
  return text(new Run(mono(), line, 22), MARGIN, 120, COLORS.meta)
}

// A post's card: { title, date (as the post's language writes it), topics (names), site (name), host }
function post(card) {
  const host = new Run(mono(), card.host, 20)
  return [
    meta(card.date, card.topics),
    ...title(card.title),
    rule(486),
    text(new Run(display(), card.site, 34), MARGIN, 550, COLORS.ink),
    text(host, WIDTH - MARGIN - host.width, 547, COLORS.meta)
  ]
}

// Centred on the card.
const centred = (run, y, color) => text(run, (WIDTH - run.width) / 2, y, color)

// The site's name as the masthead sets it: spaced capitals with an italic ampersand, larger
// and closer to the second word, since it leans toward it.
function name(value) {
  const size = 44
  const spacing = 0.32
  const words = value.split(" & ").map((word) => new Run(display(), word.toUpperCase(), size, spacing))
  if (words.length < 2) return words[0]

  const ampersand = new Run(italic(), "&", size * 1.35)
  return new Line([words[0], ampersand, words[1]], [size * (spacing + 0.3), size * 0.8])
}

// The tagline in italic, on one line if it fits, otherwise on two balanced ones.
function tagline(value) {
  const measureAt = (size) => (line) => new Run(italic(), line, size).width
  const { size, lines } = fit(value, measureAt, WIDTH - 2 * MARGIN, { sizes: [40, 36, 32], maxLines: 2 })
  const first = 380 - (lines.length - 1) * size * 1.2
  return lines.map((line, index) => centred(new Run(italic(), line, size), first + index * size * 1.2, COLORS.meta))
}

// The site card: { name, byline, tagline, host }, the masthead centred: the name, the byline in
// small spaced capitals, the tagline, the dinkus and the address.
function site(card) {
  return [
    centred(name(card.name), 232, COLORS.ink),
    centred(new Run(display(), card.byline.toUpperCase(), 24, 0.12), 292, COLORS.meta),
    ...tagline(card.tagline),
    centred(new Run(display(), "· · ·", 40, 0.6), 462, COLORS.meta),
    centred(new Run(mono(), card.host, 20), 560, COLORS.meta)
  ]
}

export function svg(card) {
  const parts = card.kind === "site" ? site(card) : post(card)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" ` +
    `viewBox="0 0 ${WIDTH} ${HEIGHT}"><rect width="100%" height="100%" fill="${COLORS.paper}"/>${parts.join("")}</svg>`
}
