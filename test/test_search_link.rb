require "minitest_helper"

# The magnifier in the header's top line (#159): it leads to the search page, and / opens it.
class TestSearchLink < Bridgetown::Test
  GEMS = "/posts/publishing-ruby-gems-with-github-actions".freeze
  # A post with no translation yet: no language selector.
  PAGY = "/posts/overwriting-pagy-navigation-helper".freeze

  def search_link = document.query_selector(".site-bar .search-link")

  it "is on every page, leading to the search in the page's language" do
    { "/" => "/search", GEMS => "/search", "/tags" => "/search", "/about" => "/search",
      "/pt/" => "/pt/search", "/pt#{GEMS}" => "/pt/search", "/404.html" => "/search" }.each do |page, href|
      html get page

      assert_equal href, search_link[:href], page
      refute_nil search_link.query_selector("svg.icon-search"), page
    end
  end

  it "sits first in the line, before the language selector and the theme toggle" do
    html get GEMS

    assert_equal "language-nav", search_link.next_element[:class]

    html get PAGY

    assert_equal "theme-toggle", search_link.next_element[:class]
  end

  # The interface doesn't list the keys; hovering the magnifier names its shortcut.
  it "is named for screen readers and shows its / shortcut on hover" do
    html get "/"

    assert_equal "Search", search_link["aria-label"]
    assert_equal "Search (/)", search_link[:title]
    assert_equal "/", search_link["aria-keyshortcuts"]

    html get "/pt/"

    assert_equal "Buscar", search_link["aria-label"]
    assert_equal "Buscar (/)", search_link[:title]
  end

  it "is marked as the current page on the search page" do
    html get "/search"

    assert_equal "page", search_link["aria-current"]

    html get "/"

    assert_nil search_link["aria-current"]
  end
end
