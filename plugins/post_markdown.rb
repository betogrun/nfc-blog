require "yaml"

# A post as plain Markdown, served next to its page at /posts/<slug>.md (#249): what the post is,
# as front matter, its title and its text. Kramdown's own syntax goes (`{: .zooming}`, the options
# of a code block's language) and paths become full addresses, so the text stands on its own.
# Code stays as written.
module PostMarkdown
  CODE_BLOCK = /^(?<indent>[ \t]*)```(?<language>[^\s?]*)(?<options>[^\n]*)\n(?<code>.*?)^\k<indent>```[ \t]*$/m
  INLINE = /(?<code>(?<ticks>`+).+?\k<ticks>)|(?<attributes>\{:[^}\n]*\})|(?<path>(?<=\]\()\/(?!\/))/
  # The empty lines some posts add between a heading and its text.
  BREAK = /^<br>[ \t]*\n/

  def self.path(post) = "#{post.relative_url}.md"

  def self.url(post) = "#{page_url(post)}.md"

  def self.page_url(post) = "#{post.site.config.url}#{post.relative_url}"

  def self.render(post)
    text = text(post.model.content.to_s, post.site.config.url)

    "#{front_matter(post).to_yaml}---\n\n# #{post.data.title}\n\n#{text}\n"
  end

  def self.front_matter(post)
    {
      **post.data.to_h.slice("title", "description"), **dates(post),
      "author" => post.site.metadata.author, "language" => I18n.t("lang", locale: post.data.locale),
      "topics" => ArticleMeta.tags(post).map { it.name.to_s }, "url" => page_url(post)
    }
  end

  def self.dates(post)
    { "date" => ArticleMeta.datetime(post), "updated" => PostUpdated.date(post)&.strftime("%Y-%m-%d") }.compact
  end

  def self.text(markdown, origin)
    rest = markdown.strip
    result = +""
    while (block = rest.match(CODE_BLOCK))
      fence = "#{block[:indent]}```"
      result << prose(block.pre_match, origin) << "#{fence}#{block[:language]}\n#{block[:code]}#{fence}"
      rest = block.post_match
    end
    result << prose(rest, origin)
  end

  def self.prose(markdown, origin)
    markdown.gsub(BREAK, "").gsub(INLINE) do
      match = Regexp.last_match
      next match[:code] if match[:code]

      match[:path] ? "#{origin}/" : ""
    end
  end

  private_class_method :page_url, :front_matter, :dates, :prose
end
