require "minitest_helper"
require "yaml"
require_relative "../plugins/post_markdown"

# Posts served as Markdown and the llms.txt that lists them (#249).
class TestPostMarkdown < Bridgetown::Test
  ORIGIN = "https://blog.albertorocha.me".freeze
  GEMS = "/posts/publishing-ruby-gems-with-github-actions".freeze

  describe "text" do
    it "drops Kramdown's attributes and completes the site's own addresses" do
      markdown = %(![A](/images/a.png){: .zooming} [b](https://b.dev){:target="_blank"} [c](/about))
      text = PostMarkdown.text(markdown, ORIGIN)

      assert_equal "![A](#{ORIGIN}/images/a.png) [b](https://b.dev) [c](#{ORIGIN}/about)", text
    end

    it "keeps code as written, but for the options of its language" do
      code = "[x](/y){: .z}\n<br>\n"

      assert_equal "```console\n#{code}```\n\nEnd", PostMarkdown.text("```console?prompt=$\n#{code}```\n\nEnd", ORIGIN)
      assert_equal "Write `{: .zooming}`", PostMarkdown.text("Write `{: .zooming}`", ORIGIN)
    end
  end

  describe "a post's Markdown" do
    it "says what the post is, then gives its title and text" do
      _, front, body = get("#{GEMS}.md").body.dup.force_encoding("UTF-8").split("---\n", 3)
      data = YAML.safe_load(front)

      assert_equal [ORIGIN + GEMS, "2024-09-01", "en", "Alberto Rocha"],
                   data.values_at("url", "date", "language", "author")
      assert_includes data["topics"], "Ruby"
      assert body.start_with?("\n# #{data["title"]}\n\n")
      assert_includes body, "${{ secrets."
    end

    it "exists for every post, in both languages, without Kramdown's syntax" do
      posts = Dir["src/_posts/*.md"].grep_v(/_defaults/)
      files = Dir["output/posts/*.md"] + Dir["output/pt/posts/*.md"]

      assert_equal posts.size, files.size
      files.each { refute_match(/\{:target|\?prompt=/, File.read(it), it) }
    end
  end

  describe "a post's page" do
    it "names its Markdown in the head and links to it after the share button" do
      { GEMS => "#{GEMS}.md", "/pt#{GEMS}" => "/pt#{GEMS}.md" }.each do |path, markdown|
        html get path

        assert_equal ORIGIN + markdown, document.query_selector("head link[type='text/markdown']")[:href]
        assert_equal markdown, document.query_selector(".article-filed .article-share + .article-markdown a")[:href]
      end
    end

    it "is the only kind with the link: not the home" do
      html get "/"

      assert_nil document.query_selector("link[type='text/markdown']")
    end
  end

  describe "llms.txt" do
    it "introduces the blog and lists every post as Markdown" do
      text = get("/llms.txt").body.dup.force_encoding("UTF-8")

      assert_match(/\A# Reflections & Refactors\n\n> /, text)
      assert_equal Dir["output/{posts,pt/posts}/*.md"].map { "#{ORIGIN}#{it.delete_prefix("output")}" }.sort,
                   text.scan(%r{\((https://\S+\.md)\): \S}).flatten.sort
    end
  end

  it "serves llms.txt as UTF-8, for its titles in Portuguese" do
    assert_includes File.read("output/_headers"), "/llms.txt\n  Content-Type: text/plain; charset=utf-8\n"
  end

  it "keeps the page as the canonical address, for search engines" do
    headers = File.read("output/_headers")

    ["/posts", "/pt/posts"].each do |folder|
      assert_includes headers, "#{folder}/*.md\n  Content-Type: text/markdown; charset=utf-8\n  " \
                               "Link: <#{ORIGIN}#{folder}/:splat>; rel=\"canonical\"\n"
    end
  end
end
