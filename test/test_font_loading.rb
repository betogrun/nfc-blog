require "minitest_helper"

# The fonts are there when a page first shows (#236): asked for early, and kept by the browser from
# one page to the next. Late, the page fades in with its fallback fonts and changes on the way.
class TestFontLoading < Bridgetown::Test
  FONTS = %w[EB-Garamond-400-500 EB-Garamond-400-italic Literata-400-700 IBM-Plex-Mono-400].freeze

  it "preloads the fonts every page opens with, at the addresses the styles use" do
    html get "/"
    preloads = document.query_selector_all('link[rel="preload"][as="font"][crossorigin]').map { it[:href] }
    styles = get(document.query_selector('link[rel="stylesheet"]')[:href]).body

    names = preloads.map { File.basename(it)[/\A(.+)-\w+\.woff2\z/, 1] }

    assert_equal FONTS, names
    preloads.each { assert_includes styles, it }
  end

  it "lets browsers keep the built assets, whose names change with their content" do
    headers = File.read("output/_headers")

    assert_match(%r{^/_bridgetown/static/\*\n  Cache-Control: public, max-age=31536000, immutable$}, headers)
  end
end
