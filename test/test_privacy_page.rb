require "minitest_helper"

# The privacy page (#209): what the blog keeps in the reader's browser and who else sees a
# visit, in English and Portuguese, linked from the footer next to About.
class TestPrivacyPage < Bridgetown::Test
  PAGES = { "/privacy" => %w[Privacy en], "/pt/privacy" => %w[Privacidade pt-BR] }.freeze

  # The policies of the services a visit reaches, in either language.
  POLICIES = %r{\Ahttps://(github\.com/giscus/giscus/blob/main/PRIVACY-POLICY\.md|
                docs\.github\.com/(en|pt)/site-policy/privacy-policies/github-general-privacy-statement|
                www\.cloudflare\.com/(pt-br/)?privacypolicy/)\z}x

  describe "page" do
    it "exists in both languages, titled in each" do
      PAGES.each do |path, (title, lang)|
        html get path

        assert_equal title, document.query_selector(".privacy h1").text.strip, path
        assert_equal lang, document.query_selector("html")[:lang], path
      end
    end

    it "shows when it was last updated, in the page's date format" do
      { "/privacy" => "updated 2026-11-30", "/pt/privacy" => "atualizado em 30/11/2026" }.each do |path, text|
        html get path

        updated = document.query_selector(".privacy .article-meta")

        assert_equal text, updated.text.split.join(" "), path
        assert_equal "2026-11-30", updated.query_selector("time")[:datetime], path
      end
    end
  end

  # giscus loads wherever an element has the id "comments" (giscus.js): a heading on this page
  # once carried it, and pulled the comments in.
  it "loads no comments, and has no id twice" do
    PAGES.each_key do |path|
      html get path

      ids = document.query_selector_all("[id]").map { it[:id] }

      assert_nil document.query_selector("#comments"), path
      assert_equal ids.uniq, ids, path
    end
  end

  describe "links" do
    it "links the policies of giscus, GitHub and Cloudflare" do
      PAGES.each_key do |path|
        html get path

        policies = document.query_selector_all(".privacy a").map { it[:href] }.grep(POLICIES)

        assert_equal 3, policies.size, path
      end
    end

    it "points readers to About in the page's language" do
      { "/privacy" => "/about", "/pt/privacy" => "/pt/about" }.each do |path, about|
        html get path

        assert_includes document.query_selector_all(".privacy .article-content a").map { it[:href] }, about, path
      end
    end

    it "pairs the two languages in the selector and the hreflang links" do
      { "/privacy" => ["/pt/privacy", "PT"], "/pt/privacy" => ["/privacy", "EN"] }.each do |path, (other, choice)|
        html get path

        link = document.query_selector_all(".site-bar .language-nav a").find { it.text.strip == choice }

        assert_equal other, link[:href], path
        assert_equal 2, document.query_selector_all("link[rel='alternate'][hreflang]:not([hreflang='x-default'])").size
      end
    end
  end

  describe "footer" do
    it "links to Privacy right after About, in the page's language" do
      { "/" => ["/privacy", "Privacy"], "/pt/" => ["/pt/privacy", "Privacidade"] }.each do |path, (href, text)|
        html get path

        privacy = document.query_selector(".site-footer .site-footer-about ~ a.site-footer-privacy")

        assert_equal [href, text], [privacy[:href], privacy.text.strip], path
      end
    end

    it "marks Privacy as the current page on the privacy page" do
      html get "/privacy"

      privacy = document.query_selector(".site-footer .site-footer-privacy")

      assert_equal %w[span page], [privacy.name, privacy["aria-current"]]
    end
  end
end
