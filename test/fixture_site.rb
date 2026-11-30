# A fresh copy of the site with test-only posts added in memory, for behaviour no real post
# shows: the site is read, the posts added, the pages generated and rendered, and nothing is
# written to disk.
#
# A second build in the same process fails (a builder from the first one keeps its site), so
# the copy is built once, with every fixture post in it. Test files add their posts when they
# load, before any test runs; the first test that asks for the site builds it.
module FixtureSite
  # Stands in for the builder that Model::Base.build names the posts' origin after.
  Origin = Struct.new(:site)

  @posts = {}

  # `posts` maps a file name in _posts (`YYYY-MM-DD-slug.md`, `.pt.md` for a translation) to its
  # front matter, with the body under `content`.
  def self.add(posts)
    raise "FixtureSite is already built; add posts when the test file loads" if @site

    @posts.merge!(posts)
  end

  def self.site = @site ||= build

  # A rendered page or resource, by its URL, parsed.
  def self.page(url)
    resources = site.collections.values.flat_map(&:resources) + site.generated_pages
    Nokolexbor::Document.parse(resources.find { it.relative_url.to_s == url }.output)
  end

  def self.build
    previous = Bridgetown::Current.site
    render_with_posts(Bridgetown::Site.new(Bridgetown::Current.preloaded_configuration))
  ensure
    Bridgetown::Current.site = previous
    I18n.locale = Locales::DEFAULT
  end

  # A build without the write: read, add the posts, generate the pages, render.
  def self.render_with_posts(site)
    site.reset
    site.read
    @posts.each do |name, data|
      Bridgetown::Model::Base.build(Origin.new(site), :posts, "_posts/#{name}", data).as_resource_in_collection
    end
    site.collections.posts.sort_resources!
    site.generate
    site.render
    site
  end
end
