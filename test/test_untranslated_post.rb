require "minitest_helper"
require_relative "fixture_site"

# An English post with no translation yet (#127): the Portuguese lists, tag pages and post nav
# show it marked "em inglês", its page offers no other language, and the Portuguese search finds
# it. Every real post has a translation, so a fresh copy of the site gets one in memory, dated
# just before today so it leads the lists.
class TestUntranslatedPost < Minitest::Test
  PUBLISHED = Date.today - 1
  POST = "/posts/untranslated-fixture".freeze

  FixtureSite.add(
    "#{PUBLISHED}-untranslated-fixture.md" => {
      title: "Untranslated fixture", layout: "post", tags: ["ruby"], locale: :en,
      date: PUBLISHED.to_time, content: "Some text."
    }
  )

  def page(url) = FixtureSite.page(url)

  def portuguese_posts
    FixtureSite.site.collections.posts.resources.select { it.data.locale.to_s == "pt" }.map { it.relative_url.to_s }
  end

  def assert_marked_english(element, label, context)
    assert_equal "en", element[:lang], context
    assert_equal ["em inglês", "pt-BR"], [label.text.strip, label[:lang]], context
  end

  def test_portuguese_lists_show_it_marked_as_english
    %w[/pt/ /pt/tag/ruby/].each do |url|
      item = page(url).css(".article-list-item").find { it.at_css("a")[:href] == POST }

      refute_nil item, url
      assert_marked_english item, item.at_css(".article-list-language"), url
    end
  end

  def test_portuguese_lists_mark_no_translation
    translations = page("/pt/").css(".article-list-item").select { it.at_css("a")[:href].start_with?("/pt/") }

    refute_empty translations
    translations.each do |item|
      assert_nil item[:lang]
      assert_nil item.at_css(".article-list-language")
    end
  end

  def test_its_portuguese_neighbour_links_to_it_marked_as_english
    links = portuguese_posts.flat_map { page(it).css(".article-nav-older, .article-nav-newer").to_a }
                            .select { it[:href] == POST }

    refute_empty links
    links.each { assert_marked_english it, it.at_css(".article-nav-language"), it[:href] }
  end

  def test_its_page_offers_no_other_language
    document = page(POST)

    assert_nil document.at_css(".site-bar .language-nav")
    assert_equal "theme-toggle", document.at_css(".site-bar .shortcuts-link").next_element[:class]
    assert_empty document.css("link[rel='alternate'][hreflang]")
    assert_nil document.at_css("head script[data-language-redirect]")
  end

  def test_the_search_files_it_under_both_languages
    filters = page(POST).css("[data-pagefind-body] [data-pagefind-filter^='listed:']")
                        .map { it["data-pagefind-filter"] }

    assert_equal %w[listed:en listed:pt], filters
  end
end
