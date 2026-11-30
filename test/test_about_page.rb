require "minitest_helper"

class TestAboutPage < Bridgetown::Test
  # The photo's files in the order the <picture> offers them, the dark theme's first.
  PHOTOS = %w[myself-dark-theme.avif myself-dark-theme.webp myself-dark-theme.png myself.avif myself.webp].freeze

  describe "about page" do
    it "shows the heading, then the cut-out photo beside the text" do
      html get "/about"

      photo = document.query_selector(".about h1 + picture .about-photo")

      assert_equal "About me", document.query_selector(".about h1").text.strip
      assert_equal ["/images/myself.png", "Alberto Rocha"], [photo[:src], photo[:alt]]
      assert_equal %w[190 286], [photo[:width], photo[:height]] # the PNG's 400×602 and the others' 380×572, scaled
      assert_equal 3, document.query_selector_all(".about picture ~ p").length
    end

    # One <img> behind <picture> sources, so only the photo shown downloads: a second, hidden
    # <img> would download too. AVIF, then WebP, then the PNG; the dark theme's light T-shirt
    # photo comes first, and theme.js retargets its sources' media query.
    it "offers the photo as AVIF and WebP, with a variant for the dark theme" do
      html get "/about"

      sources = document.query_selector_all(".about picture source").to_a
      dark = ["(prefers-color-scheme: dark)", ""]

      assert_equal 1, document.query_selector_all(".about img").length
      assert_equal(PHOTOS.map { "/images/#{it}" }, sources.map { it[:srcset] })
      assert_equal(["image/avif", "image/webp", nil, "image/avif", "image/webp"], sources.map { it[:type] })
      assert_equal([dark, dark, dark, [nil, nil], [nil, nil]], sources.map { [it[:media], it["data-theme-source"]] })
    end

    it "opens the text with its first words in small caps, like a post" do
      html get "/about"

      assert_equal "Hello!", document.query_selector(".about p:first-of-type .opening").text.strip
    end

    it "drops the old spacers and scroll-appear markup" do
      html get "/about"

      assert_empty document.query_selector_all(".about center, .about br, .scrollappear")
    end
  end
end
