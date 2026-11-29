require "minitest_helper"
# Tests serve the built site and never boot its autoloader, so load the component directly.
require_relative "../src/_components/article_nav"

# The neighbours a post links to at its end (#153), in a list that is newest first.
class TestArticleNav < Minitest::Test
  POSTS = %w[newest middle oldest].freeze

  def neighbours(post) = ArticleNav.neighbours(post, POSTS).to_h

  def test_links_a_middle_post_to_both_neighbours
    assert_equal({ newer: "newest", older: "oldest" }, neighbours("middle"))
  end

  def test_gives_the_newest_post_no_newer_neighbour
    assert_equal({ newer: nil, older: "middle" }, neighbours("newest"))
  end

  def test_gives_the_oldest_post_no_older_neighbour
    assert_equal({ newer: "middle", older: nil }, neighbours("oldest"))
  end
end

# The navigation at the end of a post: ← older, Contents, newer →.
class TestArticleNavPage < Bridgetown::Test
  GEMS = "/posts/publishing-ruby-gems-with-github-actions".freeze
  PAGY = "/posts/overwriting-pagy-navigation-helper".freeze
  RENAME = "/posts/rename-git-master-to-main".freeze

  # The arrows sit after a no-break space, so they never wrap to a line of their own.
  NBSP = "\u00a0".freeze

  def squish(text) = text.split(/[ \t\n]+/).join(" ").strip

  def links = document.query_selector_all(".article-nav a").map { [it[:class], squish(it.text), it[:href]] }

  it "links a middle post to the older post, the home and the newer post, in that order" do
    html get PAGY

    assert_equal [["article-nav-older", "←#{NBSP}Renaming the default Git branch to main", RENAME],
                  ["article-nav-contents", "Contents", "/"],
                  ["article-nav-newer", "Publishing Ruby Gems with GitHub Actions#{NBSP}→", GEMS]], links
  end

  # The newest post is the first one on the home, whichever was published last.
  it "gives the newest post no newer link" do
    html get "/"
    html get document.query_selector(".article-list-item a")[:href]

    assert_equal %w[article-nav-older article-nav-contents], links.map(&:first)
  end

  it "gives the oldest post a newer link and no older link" do
    html get "/posts/feature-branch-workflow"

    assert_equal [["article-nav-contents", "Contents", "/"],
                  ["article-nav-newer", "How to undo a commit#{NBSP}→", "/posts/undo-git-commit"]], links
  end

  it "marks no link as another language on English pages" do
    html get PAGY

    assert(document.query_selector_all(".article-nav a").none? { it[:lang] })
    assert_empty document.query_selector_all(".article-nav-language")
  end

  # The Portuguese list holds English posts not translated yet; the nav marks them as the lists do.
  it "marks an English neighbour on a Portuguese page" do
    html get "/pt#{GEMS}"

    older = document.query_selector(".article-nav-older")
    label = older.query_selector(".article-nav-language")

    assert_equal [PAGY, "en"], [older[:href], older[:lang]]
    assert_equal ["em inglês", "pt-BR"], [label.text.strip, label[:lang]]
  end
end
