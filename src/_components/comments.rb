# The comments under a post (#169): giscus, which keeps them in GitHub Discussions on the
# blog's repository. frontend/javascript/giscus.js loads it when the box nears the viewport,
# reading these attributes. A post and its translation share one discussion, keyed by the
# English path without its slash ("posts/<slug>"), the term giscus's own `pathname` mapping
# gives the English post; `strict` matches that term exactly rather than by search.
class Comments < Bridgetown::Component
  def initialize(post:, config:)
    @post = post
    @config = config
  end

  def render? = !@config.nil?

  def attributes
    {
      "data-repo" => @config["repo"], "data-repo-id" => @config["repo_id"],
      "data-category" => @config["category"], "data-category-id" => @config["category_id"],
      "data-mapping" => "specific", "data-term" => term, "data-strict" => "1",
      "data-reactions-enabled" => "1", "data-emit-metadata" => "0", "data-input-position" => "bottom",
      "data-lang" => I18n.t("comments.lang"), "data-loading" => "lazy"
    }
  end

  def term = Locales.unprefixed(@post.relative_url).delete_prefix("/")
end
