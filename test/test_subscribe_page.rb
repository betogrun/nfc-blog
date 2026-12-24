require "minitest_helper"

# The page about subscribing (#247): what a feed is and the address of the language's own, where
# the footer's RSS icon leads. Feed readers find the feed itself through the <head>.
class TestSubscribePage < Bridgetown::Test
  FEEDS = {
    "/subscribe" => "https://blog.albertorocha.me/feed.xml",
    "/pt/subscribe" => "https://blog.albertorocha.me/pt/feed.xml"
  }.freeze

  it "shows the feed's address in the page's language, with a button that copies it" do
    FEEDS.each do |path, feed|
      html get path

      address = document.query_selector(".subscribe-address")

      assert_equal [feed, feed], [address.query_selector("a").text.strip, address.query_selector("a")[:href]], path
      assert_equal feed, address.query_selector("button[data-share-copy]")["data-share-url"], path
    end
  end

  it "keeps the copy button hidden until the script runs" do
    html get "/subscribe"

    assert document.query_selector(".subscribe-address button").key?("hidden")
  end

  it "points to the other language's feed" do
    { "/subscribe" => "/pt/subscribe", "/pt/subscribe" => "/subscribe" }.each do |path, other|
      html get path

      assert_includes document.query_selector_all(".subscribe .article-content a").map { it[:href] }, other, path
    end
  end

  it "is where the footer's RSS icon leads, in the page's language" do
    { "/" => ["/subscribe", "Subscribe by RSS"], "/pt/" => ["/pt/subscribe", "Assinar por RSS"] }.each do |path, link|
      html get path

      icon = document.query_selector_all(".site-footer nav a").to_a.last

      assert_equal link, [icon[:href], icon["aria-label"]], path
      assert_nil icon[:target], path
    end
  end
end
