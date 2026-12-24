require "minitest_helper"
require "json"

# A page is fetched when its link is hovered or pressed (speculation rules), so it opens at once.
class TestInstantNavigation < Bridgetown::Test
  def rules(path)
    html get path
    JSON.parse(document.query_selector('head script[type="speculationrules"]').text)
  end

  it "fetches the site's pages, on every page and in both languages" do
    %w[/ /pt/ /posts/docker-rails-vue /pt/posts/revamping-the-blog /about /search].each do |path|
      rule = rules(path).fetch("prefetch").first

      assert_equal "moderate", rule["eagerness"]
      assert_includes rule.dig("where", "and"), { "href_matches" => "/*" }
    end
  end

  it "only fetches: a page that may never open runs no script" do
    assert_equal ["prefetch"], rules("/").keys
  end

  it "leaves out files and links that open no page" do
    excluded = rules("/").dig("prefetch", 0, "where", "and").filter_map { it["not"] }

    assert_includes excluded, { "href_matches" => ["/*.xml", "/*.png", "/*.md", "/*.txt"] }
    assert_includes excluded, { "selector_matches" => ["[href^='#']", "[aria-current]", "[aria-haspopup='dialog']"] }
  end
end
