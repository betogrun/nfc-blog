require "minitest_helper"
require_relative "../plugins/table_of_contents"
# Tests serve the built site and never boot its autoloader, so load the component directly.
require_relative "../src/_components/article_toc"

# The entries of a long post's table of contents (#152), read from its rendered body.
class TestTableOfContents < Minitest::Test
  def entries(html) = TableOfContents.entries(html)

  def outline(html) = entries(html).map { [it.id, it.text, it.children.map { |child| [child.id, child.text] }] }

  def headings(level, *names) = names.map { %(<h#{level} id="#{it.downcase}">#{it}</h#{level}>\n<p>Text.</p>\n) }.join

  def test_lists_nothing_when_the_top_level_has_fewer_than_three_headings
    assert_empty entries(headings(3, "One", "Two") + headings(4, "Deep", "Deeper", "Deepest"))
    assert_empty entries("<p>No headings at all.</p>")
  end

  def test_lists_three_or_more_headings_of_the_top_level_in_order
    assert_equal [["one", "One", []], ["two", "Two", []], ["three", "Three", []]],
                 outline(headings(3, "One", "Two", "Three"))
  end

  def test_takes_the_highest_level_present_as_the_top_one
    assert_equal %w[one two three], entries(headings(4, "One", "Two", "Three")).map(&:id)
  end

  def test_nests_the_level_below_under_the_heading_before_it_and_leaves_out_deeper_ones
    html = headings(2, "One") + headings(3, "Sub") + headings(4, "Deep") + headings(2, "Two", "Three") +
           headings(3, "Last")

    assert_equal [["one", "One", [%w[sub Sub]]], ["two", "Two", []], ["three", "Three", [%w[last Last]]]],
                 outline(html)
  end

  def test_leaves_out_a_heading_of_the_level_below_before_the_first_top_one
    assert_equal [["a", "A", []], ["b", "B", []], ["c", "C", []]],
                 outline(headings(4, "Early") + headings(3, "A", "B", "C"))
  end

  def test_reads_only_h2_to_h4_with_an_id
    assert_empty entries("#{headings(1, "Title")}#{headings(3, "A", "B")}<h3>No id</h3>#{headings(6, "Sources")}")
  end

  def test_keeps_inline_code_and_drops_other_markup_from_the_text
    html = %(<h4 id="merge">Merge <code>upstream/master</code> into <a href="/x"><em>main</em></a></h4>)

    assert_equal "Merge <code>upstream/master</code> into main", entries(html + headings(4, "B", "C")).first.text
  end

  def test_keeps_the_escaping_of_the_text_and_ignores_the_heading_anchor
    html = %(<h3 id="a">Tests &amp; gems <a class="heading-anchor" href="#a" aria-label="Link">) +
           %(<span aria-hidden="true">#</span></a></h3>) + headings(3, "B", "C")

    assert_equal "Tests &amp; gems", entries(html).first.text
  end
end

# The contents on post pages, between the header and the body.
class TestTableOfContentsInPosts < Bridgetown::Test
  LONG_POSTS = %w[rename-git-master-to-main overwriting-pagy-navigation-helper
                  publishing-ruby-gems-with-github-actions].freeze
  STEP_BY_STEP_POSTS = %w[feature-branch-workflow linux-docker-sudo git-sync-repo-fork].freeze

  def toc = document.query_selector(".article-header + nav.article-toc")

  def top_links = document.query_selector_all(".article-toc > ol > li > a").map { [it[:href], it.text.strip] }

  def title = document.query_selector("##{toc["aria-labelledby"]}").text.strip

  it "lists the sections of a long post between the header and the body, linking to their headings" do
    html get "/posts/overwriting-pagy-navigation-helper"

    assert_equal "On this page", title
    assert_equal [["#introduction", "Introduction"], ["#example", "Example"],
                  ["#daisyui-pagination-component", "DaisyUI Pagination component"],
                  ["#the-pagy-object", "The pagy object"],
                  ["#overwriting-the-pagy-navigation-helper", "Overwriting the Pagy navigation helper"],
                  ["#conclusion", "Conclusion"]], top_links
    assert_equal(["#references"], toc.query_selector_all("li li a").map { it[:href] })
    assert_equal toc.next_element, document.query_selector(".article-content")
  end

  LONG_POSTS.each do |slug|
    it "links every entry of #{slug} to one of its headings" do
      html get "/posts/#{slug}"

      ids = document.query_selector_all(".article-content :is(h2, h3, h4)").map { "##{it[:id]}" }
      hrefs = toc.query_selector_all("a").map { it[:href] }

      assert_operator hrefs.size, :>=, 3
      assert_empty hrefs - ids
    end
  end

  it "leaves the anchor's # out of the entries" do
    html get "/posts/overwriting-pagy-navigation-helper"

    assert_equal "Conclusion", top_links.last.last
    refute_includes toc.text, "#"
  end

  it "shows no contents on a post with fewer than three sections" do
    html get "/posts/git-pre-push-hook"

    assert_empty document.query_selector_all(".article-toc")
  end

  STEP_BY_STEP_POSTS.each do |slug|
    it "shows no contents on #{slug}, in either language, and keeps its heading anchors" do
      ["/posts/#{slug}", "/pt/posts/#{slug}"].each do |path|
        html get path

        assert_empty document.query_selector_all(".article-toc"), path
        refute_empty document.query_selector_all(".article-content .heading-anchor"), path
      end
    end
  end

  it "lists a translation's own headings, titled in Portuguese" do
    html get "/pt/posts/publishing-ruby-gems-with-github-actions"

    assert_equal "Nesta página", title
    assert_equal ["#conclusão", "Conclusão"], top_links[-2]
  end
end

# A post turns its contents off with `toc: false` in its front matter (#167); the component
# reads it from the page it renders on.
class TestArticleToc < Minitest::Test
  SECTIONS = %w[One Two Three].map { TableOfContents::Entry.new(it.downcase, it, []) }.freeze
  View = Data.define(:resource, :site)
  Post = Data.define(:data)
  Site = Data.define(:config)

  def shown?(entries, front_matter) = ArticleToc.shown?(entries, HashWithDotAccess::Hash.new(front_matter))

  def test_shows_the_contents_of_a_post_with_three_sections_without_the_toc_key_or_with_toc_true
    assert shown?(SECTIONS, {})
    assert shown?(SECTIONS, { toc: true })
  end

  def test_shows_no_contents_on_a_post_with_toc_false_whatever_its_sections
    refute shown?(SECTIONS, { toc: false })
  end

  def test_shows_no_contents_on_a_post_with_fewer_than_three_sections
    refute shown?([], {})
  end

  def test_renders_nothing_on_a_page_with_toc_false
    page = Post.new(HashWithDotAccess::Hash.new(toc: false))
    view = View.new(page, Site.new(HashWithDotAccess::Hash.new))

    assert_empty ArticleToc.new(entries: SECTIONS).render_in(view)
  end
end
