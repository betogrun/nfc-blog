require "minitest_helper"

# A "skip to content" link (#154): the first thing Tab reaches on every page, so a keyboard
# reader doesn't tab through the header to get to the page itself.
class TestSkipLink < Bridgetown::Test
  PAGES = ["/", "/posts/overwriting-pagy-navigation-helper", "/tags", "/tag/pagy/", "/about", "/404.html"].freeze

  it "is the first focusable element in the body on every page" do
    PAGES.each do |path|
      html get path

      first = document.query_selector("body a[href], body button, body input, body select, body textarea")

      assert_equal "skip-link", first[:class], path
      assert_equal "#content", first[:href], path
    end
  end

  it "points at the main content, which can take focus" do
    html get "/"

    main = document.query_selector("main#content")

    assert_equal "-1", main[:tabindex]
    assert_includes main[:class], "page"
  end

  it "reads in the page's language" do
    html get "/"

    assert_equal "Skip to content", document.query_selector(".skip-link").text.strip

    html get "/pt/"

    assert_equal "Pular pro conteúdo", document.query_selector(".skip-link").text.strip
  end
end
