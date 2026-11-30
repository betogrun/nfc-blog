# Gives every page that isn't a post the site card (#181, see OgCards): the masthead in the
# page's language, drawn into tmp/site_cards/ and served at /site-card.png and
# /pt/site-card.png. The home and its pages, Topics, the tag pages, search, the 404 and About
# get it as they render, generated pages included; a page with an `image:` keeps it.
class Builders::SiteCards < SiteBuilder
  CACHE = "tmp/site_cards".freeze

  def build
    generator { draw }
    hook(:resources, :pre_render) { give_image(it, it.data.locale) }
    hook(:generated_pages, :pre_render) { give_image(it, it.data["locale"]) }
  end

  private

  # One card per language, keyed by its code.
  def draw
    @cards = site.config.available_locales.to_h { [it.to_s, card(it)] }
    renderer.render(@cards.values).each { |card, base| site.static_files << OgCards.static_file(site, card, base) }
  end

  def renderer
    OgCards::Renderer.new(File.join(site.root_dir, CACHE), site: site.metadata.title, host: URI(site.config.url).host)
  end

  def card(locale)
    OgCards::SiteCard.new(name: site.metadata.title,
                          byline: "#{I18n.t("nav.by", locale:)} #{site.metadata.author}",
                          tagline: Locales.metadata(site.metadata, :description, locale),
                          url: Locales.path("/site-card.png", locale))
  end

  def give_image(page, locale)
    return unless OgCards.site_card?(page.data, page.output_ext)

    page.data["image"] = @cards.fetch((locale || Locales::DEFAULT).to_s).image
  end
end
