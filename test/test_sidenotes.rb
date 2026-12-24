require "minitest_helper"
require "kramdown"
require_relative "../plugins/sidenotes"

module SidenotesHelper
  def render(markdown) = Sidenotes.add(Kramdown::Document.new(markdown).to_html, label: "Note")

  def parse(markdown) = Nokolexbor::HTML(render(markdown))
end

class TestSidenotes < Minitest::Test
  describe "a note beside the text" do
    include SidenotesHelper

    it "puts a note after its number, without the link back" do
      page = parse("A claim[^a] and more.\n\n[^a]: With `code` and [a link](https://x.dev).")
      note = page.at_css("p > sup + .sidenote")

      assert_equal "1 With code and a link.", note.text.strip
      assert_equal "https://x.dev", note.at_css("a")[:href]
      assert note.at_css("code")
      assert_nil note.at_css(".reversefootnote")
    end

    it "names the number's checkbox, which opens the note on small screens" do
      page = parse("One[^a] two[^b].\n\n[^a]: A.\n\n[^b]: B.")

      assert_equal(["Note 1", "Note 2"], page.css("sup input[type=checkbox]").map { it["aria-label"] })
      assert_equal(%w[1 2], page.css("sup label").map { it.text.strip })
    end

    it "keeps the punctuation next to the number, before the note" do
      assert_match %r{</sup>:<span class="sidenote"}, render("Like this[^a]:\n\n[^a]: A.")
      assert_match %r{</sup>\.\)<span class="sidenote"}, render("(Like this[^a].)\n\n[^a]: A.")
    end

    it "sets a note of two paragraphs in one, since it sits inside a paragraph" do
      note = parse("Text[^a].\n\n[^a]: First.\n\n    Second.").at_css(".sidenote")

      assert_empty note.css("p")
      assert_match(/First\..*<br>.*Second\./m, note.inner_html)
    end
  end

  describe "the footnotes" do
    include SidenotesHelper

    it "stay, for paper" do
      assert_equal 1, parse("Text[^a].\n\n[^a]: A.").css(".footnotes li").length
    end

    it "can't hold more than paragraphs" do
      error = assert_raises(ArgumentError) { render("Text[^a].\n\n[^a]: A list:\n\n    - one\n") }

      assert_includes error.message, "fn:a"
    end

    it "leaves a post without footnotes alone" do
      html = "<p>Text<sup>2</sup> <code>[^1]</code></p>"

      assert_equal html, Sidenotes.add(html, label: "Note")
    end
  end
end

class TestSidenotesInPosts < Bridgetown::Test
  describe "a post with notes" do
    it "shows them beside the text, named in the page's language" do
      { "/posts/git-repo-via-cmd" => "Note 1", "/pt/posts/git-repo-via-cmd" => "Nota 1" }.each do |path, name|
        html get path

        assert_equal name, document.query_selector(".article-content sup input")["aria-label"]
        assert_includes document.query_selector(".sidenote").text, "cURL -s -o /dev/null"
      end
    end

    it "keeps plain footnotes in the feed" do
      feed = get("/feed.xml").body

      assert_includes feed, "footnotes"
      refute_includes feed, "sidenote"
    end
  end
end
