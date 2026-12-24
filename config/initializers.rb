# Welcome to Bridgetown!
#
# This configuration file is for settings which affect your whole site.
#
# For more documentation on using this initializers file, visit:
# https://www.bridgetownrb.com/docs/configuration/initializers/
#
# A list of all available configuration options can be found here:
# https://www.bridgetownrb.com/docs/configuration/options
#
# For technical reasons, this file is *NOT* reloaded automatically when you use
# `bin/bridgetown start`. If you change this file, please restart the server process.
#
# For reloadable site metadata like title, SEO description, social media
# handles, etc., take a look at `src/_data/site_metadata.yml`

Bridgetown.configure do |_config|
  # The base hostname & protocol for your site, e.g. https://example.com
  url "https://blog.albertorocha.me"

  # Available options are `erb` (default), `serbea`, or `liquid`
  template_engine "erb"

  # English at the root, Portuguese under /pt/.
  # https://www.bridgetownrb.com/docs/internationalization
  available_locales %i[en pt]
  default_locale :en

  # Other options you might want to investigate:

  # See list of timezone values here:
  # https://en.wikipedia.org/wiki/List_of_tz_database_time_zones
  #
  # timezone "America/Los_Angeles"

  # Sitemap at /sitemap.xml, and <head> metadata via the `seo` helper (settings in
  # src/_data/site_metadata.yml). The Atom feeds come from src/feed.erb.
  init :"bridgetown-sitemap"
  init :"bridgetown-seo-tag"

  # Paginates the home page and powers the tag archive prototype pages.
  # https://www.bridgetownrb.com/docs/content/pagination
  pagination do
    enabled true
  end

  # Bridgetown turns on Kramdown's mark_highlighting, which reads `::text::` as <mark>text</mark>
  # and mangles Ruby constant paths in prose (`Nokogiri::HTML::fragment`, #193). Jekyll had it off.
  kramdown do
    mark_highlighting false
  end

  # The search index (#159) is written to output/pagefind/ after the build; a rebuild by the dev
  # server keeps it. `bin/bt deploy` starts from a clean output/, so production gets a fresh one.
  keep_files %w[.git .svn _bridgetown pagefind]

  # Bridgetown's own list, plus Cloudflare's headers file (src/_headers).
  include %w[.htaccess _redirects .well-known _headers]

  # Posts keep their Jekyll URLs: /posts/:slug (served from posts/:slug.html).
  # https://www.bridgetownrb.com/docs/content/permalinks
  permalink "/:locale/posts/:slug.*"

  # Optionally host your site off a path, e.g. /blog. If you set this option,
  # ensure you use the `relative_url` helper for all links and assets in your HTML.
  # If you're using esbuild for frontend assets, edit `esbuild.config.js` to
  # update `publicPath`.
  #
  # base_path "/"

  # You can also modify options on this configuration object directly, like so:
  #
  # config.autoload_paths << "models"

  # If you find you're having trouble using the new Fast Refresh feature in development,
  # you can disable it to force full rebuilds instead:
  #
  # fast_refresh false

  # You can use `init` to initialize various Bridgetown features or plugin gems.
  # For example, you can use the Dotenv gem to load environment variables from
  # `.env`. Just `bundle add dotenv` and then uncomment this:
  #
  # init :dotenv
  #

  # Uncomment to use Bridgetown SSR (aka dynamic rendering of content via Roda):
  #
  # init :ssr
  #
  # Add `sessions: true` if you need to use session data, flash, etc.
  #

  # Uncomment to use file-based dynamic template routing via Roda (make sure you
  # uncomment the gem dependency in your `Gemfile` as well):
  #
  # init :"bridgetown-routes"
  #
  # NOTE: you can remove `init :ssr` if you load this initializer
  #

  # We also recommend that if you're using Roda routes you include this plugin
  # so you can get a generated routes list in `.routes.json`. You can then run
  # `bin/bridgetown roda:routes` to print the routes. (This will require you to
  # comment your route blocks. See example in `server/routes/hello.rb.sample`.)
  #
  # only :server do
  #   init :parse_routes
  # end
  #

  # You can configure the inflector used by Zeitwerk and models. A few acronyms are provided
  # by default like HTML, CSS, and JS, so a file like `html_processor.rb` could be defined by
  # `HTMLProcessor`. You can add more like so:
  #
  # config.inflector.configure do |inflections|
  #   inflections.acronym "W3C"
  # end
  #
  # Bridgetown's inflector is based on Dry::Inflector so you can read up on how to add inflection
  # rules here: https://dry-rb.org/gems/dry-inflector/1.0/#custom-inflection-rules

  # For more documentation on how to configure your site using this initializers file,
  # visit: https://edge.bridgetownrb.com/docs/configuration/initializers/
end
