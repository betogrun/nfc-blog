require "minitest_helper"

# What Pagefind reads from the built pages (#159): a post's title and text, its date and tags,
# and the languages whose lists show it. Nothing else is indexed.
class TestSearchIndex < Bridgetown::Test
  GEMS = "/posts/publishing-ruby-gems-with-github-actions".freeze
  GEMS_PT = "/pt#{GEMS}".freeze
  # A post with no translation yet.
  PAGY = "/posts/overwriting-pagy-navigation-helper".freeze

  def body = document.query_selector("[data-pagefind-body]")

  it "reads a post's title and text only" do
    html get GEMS

    assert_equal 1, document.query_selector_all("[data-pagefind-body]").size
    assert_equal "article", body.name
    refute_nil body.query_selector("h1")
    refute_nil body.query_selector(".article-content")
  end

  it "leaves out what isn't the post's own text" do
    html get GEMS

    ignored = document.query_selector_all("[data-pagefind-ignore]").map { it[:class] }
    anchors = body.query_selector_all(".article-content .heading-anchor")

    assert_includes ignored, "article-meta"
    assert_includes ignored, "article-toc"
    assert_includes ignored, "article-filed"
    assert_includes ignored, "share-links"
    refute_empty anchors
    assert(anchors.all? { it["data-pagefind-ignore"] })
  end

  it "indexes no other page" do
    ["/", "/tags", "/tag/ruby/", "/about", "/search", "/pt/search"].each do |page|
      html get page

      assert_nil document.query_selector("[data-pagefind-body]"), page
    end
  end

  it "keeps the post's date, as ISO, for the results to show in the reader's language" do
    html get GEMS

    assert_equal "date:2024-09-01", body["data-pagefind-meta"]
  end

  it "files each post under its tags" do
    html get GEMS

    tags = document.query_selector_all(".article-filed [data-pagefind-filter]").map { it["data-pagefind-filter"] }

    assert_equal %w[tag tag tag tag], tags
  end

  # The lists a post shows in (Locales.listed_posts): the Portuguese search keeps the posts
  # listed in Portuguese, so an English post with a translation is found through it.
  it "files each post under the languages whose lists show it" do
    { GEMS => %w[listed:en], PAGY => %w[listed:en listed:pt], GEMS_PT => %w[listed:pt] }.each do |page, filters|
      html get page

      listed = body.query_selector_all("[data-pagefind-filter^='listed:']").map { it["data-pagefind-filter"] }

      assert_equal filters, listed, page
    end
  end
end
