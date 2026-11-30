require "minitest_helper"

# The magnifier in the header's top line (#159): it leads to the search page, and / opens it.
class TestSearchLink < Bridgetown::Test
  GEMS = "/posts/publishing-ruby-gems-with-github-actions".freeze

  def search_link = document.query_selector(".site-bar .search-link")

  it "is on every page, leading to the search in the page's language" do
    { "/" => "/search", GEMS => "/search", "/tags" => "/search", "/about" => "/search",
      "/pt/" => "/pt/search", "/pt#{GEMS}" => "/pt/search", "/404.html" => "/search" }.each do |page, href|
      html get page

      assert_equal href, search_link[:href], page
      refute_nil search_link.query_selector("svg.icon-search"), page
    end
  end

  # Where there is no translation, the theme toggle follows the keyboard icon:
  # test_untranslated_post.rb.
  it "sits first in the line, then the keyboard shortcuts' icon (#203), then the language selector" do
    html get GEMS

    assert_equal "shortcuts-link", search_link.next_element[:class]
    assert_equal "language-nav", search_link.next_element.next_element[:class]
  end

  # Hovering the magnifier names its shortcuts, / and Ctrl+K (#208), as the keyboard icon names ?.
  it "is named for screen readers and shows its shortcuts on hover" do
    html get "/"

    assert_equal "Search", search_link["aria-label"]
    assert_equal "Search (/ or Ctrl+K)", search_link[:title]
    assert_equal "/ Control+K Meta+K", search_link["aria-keyshortcuts"]

    html get "/pt/"

    assert_equal "Buscar", search_link["aria-label"]
    assert_equal "Buscar (/ ou Ctrl+K)", search_link[:title]
  end

  it "is marked as the current page on the search page" do
    html get "/search"

    assert_equal "page", search_link["aria-current"]

    html get "/"

    assert_nil search_link["aria-current"]
  end
end
