# Serves each post as Markdown too (#249, see PostMarkdown): a page of plain text per post, which
# no template or converter touches. src/llms.txt.erb lists them.
class Builders::PostMarkdown < SiteBuilder
  def build
    generator do
      site.collections.posts.resources.each { |post| add_markdown(post) }
    end
  end

  private

  def add_markdown(post)
    path = ::PostMarkdown.path(post)
    text = I18n.with_locale(post.data.locale) { ::PostMarkdown.render(post) }

    add_resource :pages, "#{path.delete_prefix("/")}.txt" do
      layout "none"
      template_engine "none"
      permalink path
      sitemap false
      content text
    end
  end
end
