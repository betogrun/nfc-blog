require "minitest_helper"
require "tmpdir"
# Tests serve the built site and never boot its autoloader, so load the module directly.
require_relative "../plugins/og_cards"

# Width and height from a PNG's header (IHDR, right after the signature).
module PngSize
  def png_size(bytes) = bytes.byteslice(16, 8).unpack("NN")
end

# Each post's Open Graph card (#161): what it shows, where it is served and how it is cached.
class TestOgCards < Minitest::Test
  include PngSize

  def card(title = "Syncing a fork", date: "2018-02-02", topics: %w[Git GitHub], url: "/posts/git-sync-repo-fork.png")
    OgCards::Card.new(title:, date:, topics:, url:)
  end

  def test_serves_a_card_next_to_its_post
    assert_equal "/posts/git-sync-repo-fork.png", OgCards.url("/posts/git-sync-repo-fork")
    assert_equal "/pt/posts/publishing-ruby-gems.png", OgCards.url("/pt/posts/publishing-ruby-gems")
  end

  def test_leaves_a_post_with_its_own_image_alone
    assert OgCards.card?({ "title" => "A post" })
    refute OgCards.card?({ "title" => "A post", "image" => "/images/mine.png" })
    refute OgCards.card?({ title: "A post", image: { path: "/images/mine.png" } })
  end

  def test_describes_the_card_for_seo_tag
    assert_equal({ "path" => "/posts/git-sync-repo-fork.png", "width" => 1200, "height" => 630,
                   "alt" => "Syncing a fork" }, card.image)
  end

  def renderer(cache = Dir.tmpdir, site: "Reflections & Refactors")
    OgCards::Renderer.new(cache, site:, host: "blog.albertorocha.me")
  end

  def test_keeps_the_digest_while_the_card_stays_the_same
    assert_equal renderer.digest(card), renderer.digest(card)
  end

  def test_changes_the_digest_with_what_the_card_shows
    digest = renderer.digest(card)
    changed = [card("Syncing a fork, again"), card(date: "02/02/2018"), card(topics: %w[Git])]

    changed.each { refute_equal digest, renderer.digest(it), it.inspect }
  end

  # The builder makes a renderer for every build, so the dev server sees an edited renderer or font.
  def test_reads_the_renderer_again_for_each_build
    Dir.mktmpdir do |dir|
      source = File.join(dir, "card.js")
      File.write(source, "one")
      before = OgCards::Renderer.new(dir, site: "R", host: "h", sources: [source]).digest(card)
      File.write(source, "two")

      refute_equal before, OgCards::Renderer.new(dir, site: "R", host: "h", sources: [source]).digest(card)
    end
  end

  def test_changes_the_digest_with_the_site_name
    refute_equal renderer.digest(card), renderer(site: "Another blog").digest(card)
  end

  def test_draws_a_card_at_its_url_in_the_cache
    Dir.mktmpdir do |cache|
      pt = card("Publicando gems Ruby com GitHub Actions", date: "01/09/2024", topics: %w[Automação Ruby],
                                                           url: "/pt/posts/publishing-ruby-gems.png")
      bases = renderer(cache).render([card, pt])

      assert_equal [1200, 630], png_size(File.binread(File.join(bases[card], "posts/git-sync-repo-fork.png")))
      assert_path_exists File.join(bases[pt], "pt/posts/publishing-ruby-gems.png")
    end
  end

  def test_draws_each_card_once
    Dir.mktmpdir do |cache|
      file = File.join(renderer(cache).render([card])[card], card.url)
      epoch = Time.at(0)
      File.utime(epoch, epoch, file)
      renderer(cache).render([card])

      assert_equal epoch, File.mtime(file), "drawn again"
    end
  end

  TAGLINE = "An adventure log on software, craft and AI.".freeze

  def site_card(tagline = TAGLINE, byline: "by Alberto Rocha", url: "/site-card.png")
    OgCards::SiteCard.new(name: "Reflections & Refactors", byline:, tagline:, url:)
  end

  def test_describes_the_site_card_with_the_masthead
    assert_equal({ "path" => "/site-card.png", "width" => 1200, "height" => 630,
                   "alt" => "Reflections & Refactors, by Alberto Rocha. An adventure log on software, craft and AI." },
                 site_card.image)
  end

  def test_changes_the_site_cards_digest_with_what_it_shows
    digest = renderer.digest(site_card)
    changed = [site_card("Another tagline."), site_card(byline: "por Alberto Rocha")]

    changed.each { refute_equal digest, renderer.digest(it), it.inspect }
  end

  def test_draws_the_site_card
    Dir.mktmpdir do |cache|
      pt = site_card("Um diário de aventuras sobre software, ofício e IA.",
                     byline: "por Alberto Rocha", url: "/pt/site-card.png")
      bases = renderer(cache).render([site_card, pt])

      assert_equal [1200, 630], png_size(File.binread(File.join(bases[site_card], "site-card.png")))
      assert_equal [1200, 630], png_size(File.binread(File.join(bases[pt], "pt/site-card.png")))
    end
  end

  # Only HTML pages with no image of their own: posts have theirs by then (Builders::OgCards).
  def test_gives_the_site_card_to_html_pages_without_an_image
    assert OgCards.site_card?({ "title" => "Topics" }, ".html")
    refute OgCards.site_card?({ "title" => "Topics", "image" => "/images/mine.png" }, ".html")
    refute OgCards.site_card?({ "title" => "Feed" }, ".xml")
  end

  def test_removes_the_cards_no_post_uses
    Dir.mktmpdir do |cache|
      old = renderer(cache).render([card("An old title")]).values.first
      renderer(cache).render([card])

      refute_path_exists old
    end
  end
end

# The cards in the built site and the <head> that points at them.
class TestOgCardsPage < Bridgetown::Test
  include PngSize

  SITE = "https://blog.albertorocha.me".freeze
  GEMS = "/posts/publishing-ruby-gems-with-github-actions".freeze
  POSTS = Dir[File.expand_path("../src/_posts/*.md", __dir__)].reject { File.read(it).match?(/^published: false$/) }
                                                              .map do |path|
    slug = File.basename(path, ".md").sub(/\A\d{4}-\d{2}-\d{2}-/, "")
    slug.end_with?(".pt") ? "/pt/posts/#{slug.delete_suffix(".pt")}" : "/posts/#{slug}"
  end

  def meta(name)
    document.query_selector_all("meta[property='#{name}'], meta[name='#{name}']").map { it[:content] }
  end

  it "points every post at its own card, which the site serves" do
    POSTS.each do |path|
      html get path

      assert_equal ["#{SITE}#{path}.png"], meta("og:image"), path
      assert_equal ["#{SITE}#{path}.png"], meta("twitter:image"), path
      assert_equal %w[1200], meta("og:image:width"), path
      assert_equal %w[630], meta("og:image:height"), path
      assert_equal %w[summary_large_image], meta("twitter:card"), path

      card = get "#{path}.png"

      assert_predicate card, :ok?, "#{path}.png"
      assert_equal [1200, 630], png_size(card.body), "#{path}.png"
    end
  end

  it "describes the card with the post's title" do
    html get GEMS

    assert_equal ["Publishing Ruby Gems with GitHub Actions"], meta("og:image:alt")
    html get "/pt#{GEMS}"

    assert_equal ["Publicando gems Ruby com GitHub Actions"], meta("og:image:alt")
  end

  # Every page that isn't a post (#181): the home and its pages, Topics, the tag pages, search,
  # the 404 and About, each in its language.
  PAGES = %w[/ /posts/page/2/ /tags /tag/git/ /search /404.html /about].freeze

  it "points every page that isn't a post at the site card in its language" do
    PAGES.flat_map { [it, "/pt#{it}"] }.each do |path|
      html get path
      card = path.start_with?("/pt/") ? "#{SITE}/pt/site-card.png" : "#{SITE}/site-card.png"

      assert_equal [card], meta("og:image"), path
      assert_equal [card], meta("twitter:image"), path
      assert_equal %w[1200], meta("og:image:width"), path
      assert_equal %w[630], meta("og:image:height"), path
      assert_equal %w[summary_large_image], meta("twitter:card"), path
    end
  end

  it "serves the site cards" do
    %w[/site-card.png /pt/site-card.png].each do |path|
      card = get path

      assert_predicate card, :ok?, path
      assert_equal [1200, 630], png_size(card.body), path
    end
  end

  it "describes the site card with the masthead, in the page's language" do
    html get "/"

    assert_equal ["Reflections & Refactors, by Alberto Rocha. An adventure log on software, craft and AI."],
                 meta("og:image:alt")
    html get "/pt/about"

    assert_equal ["Reflections & Refactors, por Alberto Rocha. Um diário de aventuras sobre software, ofício e IA."],
                 meta("og:image:alt")
  end
end
