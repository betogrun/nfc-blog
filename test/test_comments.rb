require "minitest_helper"

# The comments under a post (#169): giscus, one discussion per post shared by its translation.
class TestComments < Bridgetown::Test
  PAGY = "/posts/overwriting-pagy-navigation-helper".freeze
  GEMS = "/posts/publishing-ruby-gems-with-github-actions".freeze

  def comments(path)
    html get path
    document.query_selector("#comments")
  end

  it "embeds giscus, keyed by the post path, in English and loaded lazily" do
    box = comments(PAGY)
    attributes = %w[data-repo data-repo-id data-category data-category-id data-mapping data-term
                    data-strict data-lang data-loading].to_h { [it, box[it]] }

    assert_equal({ "data-repo" => "betogrun/nfc-blog", "data-repo-id" => "MDEwOlJlcG9zaXRvcnk4Njk0NDMzMA==",
                   "data-category" => "Comments", "data-category-id" => "DIC_kwDOBS6qSs4DMNCW",
                   "data-mapping" => "specific", "data-term" => "posts/overwriting-pagy-navigation-helper",
                   "data-strict" => "1", "data-lang" => "en", "data-loading" => "lazy" }, attributes)
    assert_equal "Comments", box["aria-label"]
  end

  it "shares the English post's thread on the translation, with giscus in Portuguese" do
    box = comments("/pt#{GEMS}")

    assert_equal "posts/publishing-ruby-gems-with-github-actions", box["data-term"]
    assert_equal "pt", box["data-lang"]
    assert_equal "Comentários", box["aria-label"]
  end

  it "leaves no Disqus markup or script" do
    html get PAGY

    refute_includes document.to_html.downcase, "disqus"
  end

  it "is only on posts" do
    assert_nil comments("/")
  end
end
