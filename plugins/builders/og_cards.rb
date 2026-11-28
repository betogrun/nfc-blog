# Gives every post its Open Graph card (#161, see OgCards): draws the missing ones into
# tmp/og_cards/, adds them to the site as static files and makes each the post's image, which
# bridgetown-seo-tag turns into og:image and twitter:image. A post with an `image:` in its
# front matter keeps it; pages that aren't posts keep the site image (src/_defaults.yml).
class Builders::OgCards < SiteBuilder
  CACHE = "tmp/og_cards".freeze

  def build
    generator do
      cards = posts.to_h { [it, card(it)] }

      renderer.render(cards.values).each { |card, base| add_file(card, base) }
      cards.each { |post, card| give_image(post, card) }
    end
  end

  private

  def posts = site.collections.posts.resources.select { OgCards.card?(it.model.data_attributes) }

  def add_file(card, base)
    dir = File.dirname(card.url).delete_prefix("/")
    site.static_files << Bridgetown::StaticFile.new(site, base, dir, File.basename(card.url))
  end

  def renderer
    OgCards::Renderer.new(File.join(site.root_dir, CACHE), site: site.metadata.title, host: URI(site.config.url).host)
  end

  # The card shows the date and topics as the post's page does, in its language.
  def card(post)
    I18n.with_locale(post.data.locale) do
      OgCards::Card.new(title: post.data.title, date: ArticleMeta.date(post),
                        topics: ArticleMeta.tags(post).map(&:name), url: OgCards.url(post.relative_url))
    end
  end

  def give_image(post, card)
    post.data.image = card.image
    post.data.twitter = { "card" => "summary_large_image" }
  end
end
