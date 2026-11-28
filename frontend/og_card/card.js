// Draws a post's Open Graph card (#161) as SVG, 1200×630, laid out like the post page: the
// date and topics in mono over the title, then a rule with the site name and its address.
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
const mono = () => font("IBM-Plex-Mono-400.woff2")

// A line of text in one font at one size: its width, and its outlines at a given position.
class Run {
  constructor(face, text, size) {
    this.run = face.layout(text)
    this.scale = size / face.unitsPerEm
    this.width = this.run.advanceWidth * this.scale
  }

  // The outlines, with the baseline starting at (x, y).
  path(x, y) {
    let pen = x
    return this.run.glyphs.map((glyph, index) => {
      const { xAdvance, xOffset, yOffset } = this.run.positions[index]
      const outline = glyph.path.scale(this.scale, -this.scale)
        .translate(pen + xOffset * this.scale, y - yOffset * this.scale).toSVG()
      pen += xAdvance * this.scale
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

// card: { title, date (as the post's language writes it), topics (names), site (name), host }
export function svg(card) {
  const host = new Run(mono(), card.host, 20)
  const parts = [
    `<rect width="100%" height="100%" fill="${COLORS.paper}"/>`,
    meta(card.date, card.topics),
    ...title(card.title),
    rule(486),
    text(new Run(display(), card.site, 34), MARGIN, 550, COLORS.ink),
    text(host, WIDTH - MARGIN - host.width, 547, COLORS.meta)
  ]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" ` +
    `viewBox="0 0 ${WIDTH} ${HEIGHT}">${parts.join("")}</svg>`
}
