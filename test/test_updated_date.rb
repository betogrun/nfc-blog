require "minitest_helper"
require_relative "../plugins/post_updated"

# A post's "updated on" date (#162): the optional `updated: YYYY-MM-DD` in its front matter.
class TestPostUpdated < Minitest::Test
  Post = Data.define(:data, :date)
  PUBLISHED = Time.new(2024, 9, 1)

  def post(updated) = Post.new({ "updated" => updated }, PUBLISHED)

  def test_takes_a_date_later_than_the_post_date
    assert_equal Date.new(2026, 11, 28), PostUpdated.date(post(Date.new(2026, 11, 28)))
  end

  def test_ignores_a_missing_date_or_one_not_later_than_the_post_date
    assert_nil PostUpdated.date(post(nil))
    assert_nil PostUpdated.date(post(Date.new(2024, 9, 1)))
    assert_nil PostUpdated.date(post(Date.new(2024, 8, 31)))
  end

  def test_ignores_what_is_not_a_date
    assert_nil PostUpdated.date(post("2026-11-28"))
    assert_nil PostUpdated.date(post(Time.new(2026, 11, 28, 10)))
  end

  def test_gives_the_time_the_post_last_changed
    assert_equal Time.new(2026, 11, 28), PostUpdated.time(post(Date.new(2026, 11, 28)))
    assert_equal PUBLISHED, PostUpdated.time(post(nil))
  end

  def test_finds_no_problem_with_a_missing_date_or_one_on_or_after_the_post_date
    assert_nil PostUpdated.problem(nil, PUBLISHED.to_date)
    assert_nil PostUpdated.problem(Date.new(2024, 9, 1), PUBLISHED.to_date)
    assert_nil PostUpdated.problem(Date.new(2026, 11, 28), PUBLISHED.to_date)
  end

  def test_rejects_what_is_not_a_date
    assert_match(/not a date/, PostUpdated.problem("28/11/2026", PUBLISHED.to_date))
    assert_match(/not a date/, PostUpdated.problem(Time.new(2026, 11, 28, 10), PUBLISHED.to_date))
  end

  def test_rejects_a_date_before_the_post_date
    assert_match(/before/, PostUpdated.problem(Date.new(2024, 8, 31), PUBLISHED.to_date))
  end
end

# Every post's `updated`, translations included, read from its front matter.
class TestPostUpdatedFrontMatter < Minitest::Test
  def test_every_updated_is_a_date_on_or_after_its_post_date
    problems = Dir[File.expand_path("../src/_posts/*.md", __dir__)].filter_map do |path|
      problem = problem(File.basename(path), Bridgetown::YAMLParser.load(File.read(path)[/\A---\n(.*?)\n---/m, 1]))
      "#{File.basename(path)}: updated #{problem}" if problem
    end

    assert_empty problems
  end

  # A post's date is in its file name, unless its front matter sets one.
  def problem(name, data)
    PostUpdated.problem(data["updated"], data["date"]&.to_date || Date.parse(name[0, 10]))
  end
end

# A post with `updated:` and its translation, rendered by the real site. No post carries the
# field, so a fresh copy of the site gets two in memory, dated just before today so they lead
# the feeds; nothing is written to disk.
class TestPostUpdatedRendering < Minitest::Test
  # Stands in for the builder that Model::Base.build names the posts' origin after.
  Fixtures = Struct.new(:site)
  PUBLISHED = Date.today - 2
  UPDATED = Date.today - 1
  SITE = "https://blog.albertorocha.me".freeze

  def self.site = @site ||= build_site

  def self.build_site
    previous = Bridgetown::Current.site
    render_with_fixtures(Bridgetown::Site.new(Bridgetown::Current.preloaded_configuration))
  ensure
    Bridgetown::Current.site = previous
    I18n.locale = Locales::DEFAULT
  end

  # A build without the write: read, add the posts, generate the pages, render.
  def self.render_with_fixtures(site)
    site.reset
    site.read
    %i[en pt].each { add_post(site, it) }
    site.collections.posts.sort_resources!
    site.generate
    site.render
    site
  end

  def self.add_post(site, locale)
    name = "#{PUBLISHED}-updated-fixture#{".pt" unless locale == :en}.md"
    data = { title: "Updated fixture", layout: "post", tags: ["ruby"], locale:, updated: UPDATED,
             date: PUBLISHED.to_time, content: "Some text." }
    Bridgetown::Model::Base.build(Fixtures.new(site), :posts, "_posts/#{name}", data).as_resource_in_collection
  end

  def page(url)
    resources = self.class.site.collections.values.flat_map(&:resources) + self.class.site.generated_pages
    Nokolexbor::Document.parse(resources.find { it.relative_url.to_s == url }.output)
  end

  def meta_line(url) = page(url).at_css(".article-header .article-meta").text.split.join(" ")

  def test_shows_the_updated_date_after_the_post_date_in_each_language
    assert_equal "#{PUBLISHED} · updated #{UPDATED} · 1 min", meta_line("/posts/updated-fixture")
    assert_equal "#{PUBLISHED.strftime("%d/%m/%Y")} · atualizado em #{UPDATED.strftime("%d/%m/%Y")} · 1 min",
                 meta_line("/pt/posts/updated-fixture")
    assert_equal UPDATED.iso8601, page("/pt/posts/updated-fixture").at_css(".article-meta-updated time")[:datetime]
  end

  def test_leaves_it_out_of_the_lists
    %w[/ /pt/ /tag/ruby/].each do |url|
      assert_includes page(url).at_css(".article-list").text, "Updated fixture", url
      assert_nil page(url).at_css(".article-meta-updated"), url
    end
  end

  def test_gives_it_as_the_modified_time_in_the_head
    %w[/posts/updated-fixture /pt/posts/updated-fixture].each do |url|
      times = page(url).css("meta[property='article:modified_time']").map { it[:content] }

      assert_equal [UPDATED.to_time.xmlschema], times, url
    end
  end

  def test_gives_it_as_the_feed_entries_updated
    { "/feed.xml" => "/posts/updated-fixture", "/pt/feed.xml" => "/pt/posts/updated-fixture" }.each do |feed, url|
      entry = page(feed).css("entry").find { it.at_css("link")[:href] == "#{SITE}#{url}" }

      assert_equal [PUBLISHED.to_time.xmlschema, UPDATED.to_time.xmlschema],
                   [entry.at_css("published").text, entry.at_css("updated").text], feed
    end
  end

  def test_gives_it_as_the_sitemap_lastmod
    url = page("/sitemap.xml").css("url").find { it.at_css("loc").text == "#{SITE}/posts/updated-fixture" }

    assert_equal UPDATED.to_time.xmlschema, url.at_css("lastmod").text
  end
end

# The built site: a post without `updated` shows nothing new, and one with it shows the date.
class TestPostUpdatedPage < Bridgetown::Test
  PAGY = "/posts/overwriting-pagy-navigation-helper".freeze
  GEMS = "/posts/publishing-ruby-gems-with-github-actions".freeze

  it "adds no updated date to a post without one" do
    response = get PAGY
    html response

    assert_predicate response, :ok?
    assert_nil document.query_selector(".article-meta-updated")
    assert_empty document.query_selector_all("meta[property='article:modified_time']")
  end

  it "gives a feed entry without one its publication date as updated" do
    html get "/feed.xml"

    entry = document.query_selector_all("entry").find { it.at_css("link")[:href].end_with?(PAGY) }

    assert_equal entry.at_css("published").text, entry.at_css("updated").text
  end

  it "shows the updated date of a post that has one, in both languages" do
    { GEMS => "updated 2026-11-28", "/pt#{GEMS}" => "atualizado em 28/11/2026" }.each do |url, text|
      html get url

      assert_equal text, document.query_selector(".article-header .article-meta-updated").text.split.join(" ")
    end
  end
end
