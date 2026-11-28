# The table of contents of a long post (#152), between its header and its body: the
# entries TableOfContents reads from the rendered body, under "On this page". Renders
# nothing for a post with fewer than three sections.
class ArticleToc < Bridgetown::Component
  TITLE_ID = "article-toc-title".freeze

  def initialize(entries:)
    @entries = entries
  end

  def render? = @entries.any?
end
