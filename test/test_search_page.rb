require "minitest_helper"

# The search page (#159) in each language: a form that works without the script, and the words
# the script shows with Pagefind's results.
class TestSearchPage < Bridgetown::Test
  def search = document.query_selector("[data-search]")

  it "is at /search in English and /pt/search in Portuguese" do
    html get "/search"

    assert_equal "en", document.query_selector("html")[:lang]
    assert_equal "Search", document.query_selector("main h1").text.strip

    html get "/pt/search"

    assert_equal "pt-BR", document.query_selector("html")[:lang]
    assert_equal "Busca", document.query_selector("main h1").text.strip
  end

  it "has a search form that works without the script, through ?q=" do
    html get "/search"

    form = document.query_selector("main form[role='search']")
    input = form.query_selector("input[type='search']")

    assert_equal "/search", form[:action]
    assert_equal "q", input[:name]
    assert_equal "Search the blog", input[:placeholder]
    assert_equal input[:id], form.query_selector("label")[:for]
  end

  it "says that search needs JavaScript when it is off" do
    html get "/search"

    assert_includes document.query_selector("main noscript").inner_html, "Search needs JavaScript."

    html get "/pt/search"

    assert_includes document.query_selector("main noscript").inner_html, "A busca precisa de JavaScript."
  end

  # The script reads its words from the page, so it never holds interface text itself.
  it "gives the script the page's words, date format and marker for posts in the other language" do
    html get "/pt/search"

    assert_equal "%d/%m/%Y", search["data-search-date-format"]
    assert_equal "em inglês", search["data-search-other-language"]
    assert_equal "1 post com “%{query}”", search["data-search-count-one"]
    assert_equal "%{count} posts com “%{query}”", search["data-search-count-other"]
    assert_equal "Nenhum post com “%{query}”.", search["data-search-count-zero"]
    assert_equal "mais resultados", search["data-search-more"]
  end

  # Pagefind keeps one index per <html lang>; under /pt/ the English index is merged in for
  # the posts not translated yet.
  it "searches the English posts not translated yet from the Portuguese page only" do
    html get "/pt/search"

    assert_equal "en", search["data-search-merge-language"]

    html get "/search"

    assert_nil search["data-search-merge-language"]
  end

  # The same SearchBox as the dialog (#208), marked as the page's.
  it "tells the script it is the search page" do
    html get "/search"

    assert_equal "page", search["data-search"]
    assert_nil search.query_selector("button.search-close")
  end

  it "is kept out of the sitemap" do
    get "/sitemap.xml"

    refute_includes last_response.body, "/search</loc>"
  end
end
