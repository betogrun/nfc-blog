require "minitest_helper"

class TestMarkdown < Bridgetown::Test
  describe "Ruby constant paths in prose" do
    # Kramdown's mark_highlighting would read `::HTML::` as <mark>HTML</mark>.
    it "keeps their colons and adds no highlight" do
      html get "/posts/testing-rspec-nokogiri-fragment"

      heading = document.query_selector(".article-content h3#nokogirihtmlfragment")
      paragraph = document.query_selector_all(".article-content p").find { it.text.include?("chosen solution") }

      refute_nil heading
      assert_equal "Nokogiri::HTML::fragment", heading.text.delete_suffix("#").strip
      assert_includes paragraph.text, "“Nokogiri::HTML::fragment” method"
      assert_empty document.query_selector_all(".article-content mark")
    end
  end
end
