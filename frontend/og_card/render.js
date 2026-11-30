// Renders the Open Graph cards to PNG: the posts' (#161) and the site card (#181). Called by
// OgCards::Renderer (plugins/og_cards.rb) with a JSON list on stdin:
//   { "site": "...", "host": "...", "cards": [{ "title": "...", "date": "...", "topics": ["..."], "output": "path.png" }] }
// A site card has { "kind": "site", "name": "...", "byline": "...", "tagline": "..." } instead.
import { Resvg } from "@resvg/resvg-js"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname } from "node:path"
import { svg } from "./card.js"

const { site, host, cards } = JSON.parse(readFileSync(0, "utf8"))

for (const card of cards) {
  // The text is already outlines: no fonts to load.
  const png = new Resvg(svg({ ...card, site, host }), { font: { loadSystemFonts: false } }).render().asPng()
  mkdirSync(dirname(card.output), { recursive: true })
  writeFileSync(card.output, png)
}
