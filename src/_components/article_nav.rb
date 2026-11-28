# The navigation at the end of a post (#153): ← the older post, Contents, the newer post →.
# Its neighbours come from the list the page's language shows (Locales.listed_posts,
# newest first), so on Portuguese pages a neighbour may be an English post not yet
# translated, marked the way the lists mark it. The keyboard shortcuts (#154) follow
# the .article-nav-older and .article-nav-newer links, so those classes stay.
class ArticleNav < Bridgetown::Component
  Neighbours = Data.define(:newer, :older)

  def self.neighbours(post, posts)
    index = posts.index(post)
    Neighbours.new(newer: (posts[index - 1] if index.positive?), older: posts[index + 1])
  end

  def initialize(post:)
    @post = post
    @neighbours = self.class.neighbours(post, Locales.listed_posts)
  end

  def newer = @neighbours.newer

  def older = @neighbours.older

  def other_language?(post) = post.data.locale != I18n.locale
end
