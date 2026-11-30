require "minitest_helper"

# Search in a dialog over the page (#208), on a larger screen: frontend/javascript/search_dialog.js
# opens it from the magnifier, / and Ctrl+K. It holds the same SearchBox as the search page, so
# the same script runs both.
class TestSearchDialog < Bridgetown::Test
  PAGES = ["/", "/posts/overwriting-pagy-navigation-helper", "/tags", "/tag/pagy/", "/about", "/404.html",
           "/pt/", "/pt/posts/overwriting-pagy-navigation-helper", "/pt/tags"].freeze

  def dialog = document.query_selector("dialog#search")
  def box = dialog.query_selector("[data-search]")

  it "is on every page but the search page, once, closed" do
    PAGES.each do |path|
      html get path

      assert_equal 1, document.query_selector_all("dialog#search").size, path
      assert_nil dialog[:open], path
      assert_equal "search-dialog", dialog[:class], path
      assert_equal "dialog", box["data-search"], path
    end

    %w[/search /pt/search].each do |path|
      html get path

      assert_nil dialog, path
      assert_equal "page", document.query_selector("main [data-search]")["data-search"], path
    end
  end

  it "is named, and its field labelled, in the page's language" do
    { "/" => ["Search the blog", "Search the blog"], "/pt/" => ["Buscar no blog", "Buscar no blog"] }
      .each do |path, (name, label)|
      html get path

      assert_equal name, dialog["aria-label"], path
      input = dialog.query_selector("input[type='search']")

      assert_equal label, dialog.query_selector("label[for='#{input[:id]}']").text.strip, path
    end
  end

  # The page has its own field when it is the search page; the dialog's must not take its id.
  it "has a field of its own, with no id shared with the page" do
    html get "/"

    ids = document.query_selector_all("[id]").map { it[:id] }

    assert_equal ids.uniq, ids
    assert_equal "search-dialog-query", dialog.query_selector("input[type='search']")[:id]
  end

  it "gives the script the same words as the search page, the English index merged under /pt/" do
    html get "/pt/"

    assert_equal "%d/%m/%Y", box["data-search-date-format"]
    assert_equal "em inglês", box["data-search-other-language"]
    assert_equal "1 post com “%{query}”", box["data-search-count-one"]
    assert_equal "en", box["data-search-merge-language"]

    html get "/"

    assert_nil box["data-search-merge-language"]
  end

  it "has a close button showing Esc, named in the page's language" do
    { "/" => "Close search", "/pt/" => "Fechar a busca" }.each do |path, name|
      html get path

      close = dialog.query_selector("button.search-close")

      assert_equal name, close["aria-label"], path
      assert_equal "Esc", close.query_selector("kbd").text, path
    end
  end

  it "shows the keys that work in it, in the page's language" do
    { "/" => ["↑ ↓ choose", "Enter open", "Esc close"],
      "/pt/" => ["↑ ↓ escolher", "Enter abrir", "Esc fechar"] }.each do |path, hints|
      html get path

      assert_equal hints, dialog.query_selector_all(".search-hints li").map { it.text.split.join(" ") }, path
    end
  end
end
