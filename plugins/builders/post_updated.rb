# Hands a post's `updated:` date (#162, see PostUpdated) to the plugins as `last_modified_at`,
# the field they read: bridgetown-sitemap for the post's <lastmod>, bridgetown-seo-tag for
# its modified date. A post without one keeps the plugins' defaults.
class Builders::PostUpdated < SiteBuilder
  def build
    hook :posts, :post_read do |post|
      updated = PostUpdated.date(post)
      post.data.last_modified_at = updated.to_time if updated
    end
  end
end
