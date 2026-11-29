require "minitest_helper"

# The Portuguese version lives under /pt/ with the same slugs (#127).
class TestPortuguese < Bridgetown::Test
  GEMS = "/posts/publishing-ruby-gems-with-github-actions".freeze
  GEMS_PT = "/pt#{GEMS}".freeze

  describe "language of the page" do
    it "is English at the root and Brazilian Portuguese under /pt/" do
      html get "/"

      assert_equal "en", document.query_selector("html")[:lang]

      html get "/pt/"

      assert_equal "pt-BR", document.query_selector("html")[:lang]
    end
  end

  describe "posts" do
    it "serves a translation under /pt/ with the same slug" do
      html get GEMS_PT

      assert_equal "pt-BR", document.query_selector("html")[:lang]
      assert_equal "Publicando gems Ruby com GitHub Actions", document.query_selector(".article-header h1").text.strip
    end

    it "keeps translations off the English home" do
      html get "/"

      titles = document.query_selector_all(".article-list-item h2").map { it.text.strip }

      assert_includes titles, "Publishing Ruby Gems with GitHub Actions"
      refute_includes titles, "Publicando gems Ruby com GitHub Actions"
    end

    it "points the older-post link at a post in the same language" do
      html get GEMS

      refute document.query_selector(".article-nav-older")[:href].start_with?("/pt/")
    end
  end

  describe "interface" do
    it "translates the byline and the footer's About link and keeps them in Portuguese" do
      html get GEMS_PT

      byline = document.query_selector(".site-byline")
      about = document.query_selector(".site-footer-about")

      assert_equal "por Alberto Rocha", byline.text.split.join(" ")
      assert_equal "/pt/about", byline.query_selector("a")[:href]
      assert_equal ["Sobre", "/pt/about"], [about.text.strip, about[:href]]
      assert_equal "/pt/", document.query_selector(".site-masthead .site-name")[:href]
    end

    it "keeps the blog name in English" do
      html get "/pt/"

      assert_equal "Reflections & Refactors", document.query_selector(".site-name").text.split.join(" ")
    end

    it "shows the Portuguese subtitle on the Portuguese home" do
      html get "/pt/"

      assert_equal "Um diário de aventuras sobre software, ofício e IA.",
                   document.query_selector(".site-tagline").text
    end

    it "translates the footer labels" do
      html get "/pt/"

      labels = document.query_selector_all(".site-footer nav a").map { it["aria-label"] }

      assert_equal ["GitHub", "LinkedIn", "X", "E-mail", "Feed RSS"], labels
    end
  end

  describe "post page" do
    it "translates its labels and tag links" do
      html get GEMS_PT

      filed = document.query_selector(".article-filed")

      assert_includes filed.text, "arquivado em"
      assert_includes filed.query_selector_all("a").map { it[:href] }, "/pt/tag/ruby/"
      assert_equal "Sumário", document.query_selector(".article-nav-contents").text.strip
      assert_equal "/pt/", document.query_selector(".article-nav-contents")[:href]
    end

    it "shares the English post's giscus thread, with giscus in Portuguese" do
      html get GEMS_PT

      comments = document.query_selector("#comments")

      assert_equal "posts/publishing-ruby-gems-with-github-actions", comments["data-term"]
      assert_equal "pt", comments["data-lang"]
      assert_equal "Comentários", comments["aria-label"]
    end
  end

  describe "site pages" do
    it "has the Topics page in Portuguese" do
      html get "/pt/tags"

      assert_equal "pt-BR", document.query_selector("html")[:lang]
      refute_nil document.query_selector(".topic-index a[href='/pt/tag/ruby/']")
    end

    it "has a page per tag in Portuguese, with the translated name" do
      html get "/pt/tag/automation/"

      assert_equal "Automação", document.query_selector(".tag-header h1").text.strip
      assert_includes document.query_selector_all(".article-list-item > a").map { it[:href] }, GEMS_PT
    end

    it "has the About page in Portuguese" do
      html get "/pt/about"

      assert_equal "pt-BR", document.query_selector("html")[:lang]
      assert_equal "Sobre mim", document.query_selector(".about h1").text.strip
      refute_nil document.query_selector(".about h1 + picture source[data-theme-source]")
    end

    it "has a Portuguese 404 page under /pt/" do
      html get "/pt/404.html"

      assert_includes document.query_selector(".notfound-content").text, "Parece que você se perdeu"
    end
  end
end
