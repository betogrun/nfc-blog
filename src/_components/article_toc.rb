# The table of contents of a long post (#152), between its header and its body: the
# entries TableOfContents reads from the rendered body, under "On this page". Renders
# nothing for a post with fewer than three sections, or one that sets `toc: false` in its
# front matter (#167), read from the page the component renders on.
class ArticleToc < Bridgetown::Component
  TITLE_ID = "article-toc-title".freeze

  def self.shown?(entries, front_matter) = entries.any? && front_matter[:toc] != false

  def initialize(entries:)
    @entries = entries
  end

  def render? = self.class.shown?(@entries, view_context.resource.data)
end
