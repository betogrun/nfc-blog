# The view-transition name a post's title carries, in the lists and on its own page, so that the
# browser moves one to the other when the reader goes between them (#236). It is the same for a post
# and its translation. Set as a custom property: modules/_page_change.scss decides when it applies.
module TitleTransition
  def self.style(post) = "--post-title: post-#{post.relative_url.split("/").last}"
end
