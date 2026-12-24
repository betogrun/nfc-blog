require "minitest_helper"

# The name that ties a post's title in a list to the one on its page, so the browser moves one to
# the other (#236). A name used twice on a page would cancel the whole transition.
class TestTitleTransition < Bridgetown::Test
  LISTS = %w[/ /posts/page/2/ /tag/git/ /pt/ /pt/tag/git/].freeze

  def name_of(title) = title[:style].to_s[/--post-title: ([\w-]+)/, 1]

  def listed(url)
    html get url
    document.query_selector_all(".article-list-item").to_h do |item|
      [item.query_selector("a")[:href], name_of(item.query_selector("h2"))]
    end
  end

  it "is the same in a list and on the post's page" do
    LISTS.flat_map { listed(it).to_a }.uniq.each do |href, name|
      refute_nil name, href
      html get href

      assert_equal name, name_of(document.query_selector(".article-header h1")), href
    end
  end

  it "is used once in a list" do
    LISTS.each { |url| assert_equal listed(url).values.uniq, listed(url).values, url }
  end

  it "is the same for a post and its translation" do
    assert_equal listed("/").values, listed("/pt/").values
  end
end
