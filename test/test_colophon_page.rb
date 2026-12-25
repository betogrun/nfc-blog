require "minitest_helper"

# The colophon (#253): how the blog is made, linked from the footer after Privacy.
class TestColophonPage < Bridgetown::Test
  PAGES = { "/colophon" => %w[Colophon /pt/colophon], "/pt/colophon" => %w[Colofão /colophon] }.freeze

  it "has a page in each language, linked to the other" do
    PAGES.each do |path, (title, other)|
      html get path

      assert_equal title, document.query_selector(".colophon h1").text.strip, path
      assert_includes document.query_selector_all(".site-bar .language-nav a").map { it[:href] }, other, path
    end
  end

  it "names every font family the blog serves" do
    families = Dir["frontend/fonts/*.woff2"].map { File.basename(it)[/\A\D+(?=-\d)/].tr("-", " ") }.uniq

    PAGES.each_key do |path|
      html get path
      text = document.query_selector(".colophon .article-content").text

      families.each { assert_includes text, it, path }
    end
  end

  it "links to the revamp post and the privacy page in its language" do
    { "/colophon" => "", "/pt/colophon" => "/pt" }.each do |path, prefix|
      html get path
      links = document.query_selector_all(".colophon .article-content a").map { it[:href] }

      assert_includes links, "#{prefix}/posts/revamping-the-blog", path
      assert_includes links, "#{prefix}/privacy", path
    end
  end

  it "is linked from the footer right after Privacy, in the page's language" do
    { "/" => ["/colophon", "Colophon"], "/pt/" => ["/pt/colophon", "Colofão"] }.each do |path, link|
      html get path

      colophon = document.query_selector(".site-footer-privacy + .site-footer-divider + a.site-footer-colophon")

      assert_equal link, [colophon[:href], colophon.text.strip], path
    end
  end

  it "is marked as the current page in its own footer" do
    html get "/colophon"

    colophon = document.query_selector(".site-footer .site-footer-colophon")

    assert_equal %w[span page], [colophon.name, colophon["aria-current"]]
  end
end
