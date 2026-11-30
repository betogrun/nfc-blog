require "minitest_helper"

# The Portuguese lists show every post: the translation where there is one, the English post
# otherwise, marked as English (#127). Every post has a translation now, so the untranslated
# case is tested on a fixture post, in test_untranslated_post.rb.
class TestPortugueseLists < Bridgetown::Test
  GEMS = "/posts/publishing-ruby-gems-with-github-actions".freeze
  GEMS_PT = "/pt#{GEMS}".freeze
  # The next post in the list, with no translation yet.
  PAGY = "/posts/overwriting-pagy-navigation-helper".freeze

  def items = document.query_selector_all(".article-list-item")

  def item(href) = items.find { it.query_selector("a")[:href] == href }

  describe "home" do
    it "lists as many posts as the English home, translated where possible" do
      html get "/"
      count = items.size

      html get "/pt/"

      assert_equal count, items.size
      refute_nil item(GEMS_PT)
      assert_nil item(GEMS)
    end

    it "paginates like the English home" do
      html get "/posts/page/2/"
      count = items.size

      html get "/pt/posts/page/2/"

      assert_equal count, items.size
    end
  end

  describe "tag pages" do
    it "exist in Portuguese only for tags with posts" do
      assert_predicate get("/tag/design/"), :ok?
      refute_predicate get("/pt/tag/design/"), :ok?
    end
  end

  describe "post page" do
    it "points the older-post link at the next post in the Portuguese list" do
      html get GEMS_PT

      assert_equal PAGY, document.query_selector(".article-nav-older")[:href]
    end
  end
end
