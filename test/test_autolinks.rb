require "minitest_helper"
require_relative "../plugins/autolinks"

class TestAutolinks < Minitest::Test
  describe "autolinks" do
    def mark(html) = Autolinks.mark(html)

    it "marks a link whose text is its address" do
      assert_equal %(<p>Access: <a href="http://localhost:5000" class="autolink">http://localhost:5000</a></p>),
                   mark(%(<p>Access: <a href="http://localhost:5000">http://localhost:5000</a></p>))
    end

    it "compares the address and the text after decoding entities" do
      assert_equal %(<a href="https://x.dev/?a=1&amp;b=2" class="autolink">https://x.dev/?a=1&amp;b=2</a>),
                   mark(%(<a href="https://x.dev/?a=1&amp;b=2">https://x.dev/?a=1&amp;b=2</a>))
    end

    it "adds to a class the link already has, and keeps its other attributes" do
      assert_equal %(<a class="x autolink" href="https://x.dev" target="_blank">https://x.dev</a>),
                   mark(%(<a class="x" href="https://x.dev" target="_blank">https://x.dev</a>))
    end

    it "leaves alone links with other text, links with markup inside and links shown as code" do
      [%(<p>See <a href="https://asdf-vm.com">ASDF</a> and <a href="https://x.dev/">https://x.dev</a>.</p>),
       %(<a href="https://x.dev"><code>https://x.dev</code></a>),
       %(<pre><code>&lt;a href="https://x.dev"&gt;https://x.dev&lt;/a&gt;</code></pre>)].each { assert_equal it, mark(it) }
    end

    it "marks each autolink, leaving the links between them" do
      html = %(<a href="https://a.dev">https://a.dev</a> <a href="https://b.dev">B</a> <a href="https://c.dev">https://c.dev</a>)

      assert_equal %w[a.dev c.dev], mark(html).scan(%r{class="autolink">https://([^<]+)}).flatten
      assert_includes mark(html), %(<a href="https://b.dev">B</a>)
    end
  end
end

class TestAutolinksInPosts < Bridgetown::Test
  describe "post body" do
    it "marks the links that print their own address" do
      html get "/posts/docker-rails-vue"

      marked = document.query_selector_all(".article-content a.autolink").map { it[:href] }

      assert_equal %w[https://github.com/hacker-sessions/mySelfie
                      https://web.archive.org/web/20190824181257/https://tackeyy.com/blog/posts/run-rails-and-vuejs-on-docker-container],
                   marked
    end
  end
end
