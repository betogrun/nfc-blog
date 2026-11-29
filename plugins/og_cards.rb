require "digest"
require "fileutils"
require "json"
require "open3"

# Each post's Open Graph card (#161): a 1200×630 PNG with its title, date and topics, served
# next to the post (/posts/:slug.png, /pt/posts/:slug.png) and named in its <head> through
# bridgetown-seo-tag. frontend/og_card/render.js draws the cards; this module decides what
# they show, where they go and when to draw them again. Builders::OgCards runs it.
module OgCards
  WIDTH = 1200
  HEIGHT = 630

  ROOT = File.expand_path("..", __dir__)
  RENDERER = File.join(ROOT, "frontend/og_card/render.js")
  # What the renderer's output depends on besides the card's own text.
  SOURCES = [
    *Dir[File.join(ROOT, "frontend/og_card/*.js")],
    File.join(ROOT, "frontend/fonts/EB-Garamond-400-500.woff2"),
    File.join(ROOT, "frontend/fonts/IBM-Plex-Mono-400.woff2"),
    File.join(ROOT, "package-lock.json")
  ].sort.freeze

  # What a card shows (the date as the post's language writes it, the topics' names) and the
  # address it is served at.
  Card = Data.define(:title, :date, :topics, :url) do
    # The post's image for bridgetown-seo-tag: og:image, its size and alt text, twitter:image.
    def image = { "path" => url, "width" => WIDTH, "height" => HEIGHT, "alt" => title }
  end

  def self.url(post_url) = "#{post_url}.png"

  # A post gets a card unless its front matter names an image of its own.
  def self.card?(front_matter) = !front_matter.key?("image") && !front_matter.key?(:image)

  # Draws the cards into a cache, one directory per card named after a digest of what it
  # shows, so a card is drawn again only when its text or the renderer changes. Directories
  # no card uses any more are removed. The builder makes one per build, which reads the
  # renderer's files once, so the dev server picks up an edited renderer or font.
  class Renderer
    def initialize(cache, site:, host:, sources: SOURCES)
      @cache = cache
      @site = site
      @host = host
      @sources = sources
    end

    def digest(card)
      Digest::SHA256.hexdigest(JSON.generate([sources_digest, @site, @host, card.to_h]))[0, 16]
    end

    # The cache directory of each card, which holds the PNG at its URL's path.
    def render(cards)
      bases = cards.to_h { [it, File.join(@cache, digest(it))] }
      missing = bases.filter_map { |card, base| draw_into(card, base) unless File.exist?(file(base, card)) }
      draw(missing) if missing.any?
      prune(bases.values)
      bases
    end

    private

    def sources_digest
      @sources_digest ||= Digest::SHA256.hexdigest(@sources.map { Digest::SHA256.file(it).hexdigest }.join)
    end

    def file(base, card) = File.join(base, card.url)

    # What render.js reads for a card: what it shows and the file to write.
    def draw_into(card, base) = card.to_h.except(:url).merge(output: file(base, card))

    def draw(cards)
      input = JSON.generate({ site: @site, host: @host, cards: })
      output, status = Open3.capture2e("node", RENDERER, stdin_data: input, chdir: ROOT)
      raise "Couldn't draw the Open Graph cards (#{RENDERER}):\n#{output}" unless status.success?
    end

    def prune(used)
      (Dir[File.join(@cache, "*")] - used).each { FileUtils.rm_rf(it) }
    end
  end
end
