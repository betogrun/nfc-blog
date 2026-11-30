require "minitest_helper"

# Keeps the privacy page (#209) true to the code: a key the site starts keeping in the browser
# fails here until both pages explain it, and so does one the pages name that the code dropped,
# or a script that touches cookies.
class TestPrivacyHonesty < Bridgetown::Test
  PAGES = %w[/privacy /pt/privacy].freeze
  ROOT = File.expand_path("..", __dir__)

  # Keys other scripts keep, which the blog's sources can't show: giscus's sign-in.
  THIRD_PARTY_KEYS = %w[giscus-session].freeze

  def rows = document.query_selector_all(".privacy table tbody tr").to_a

  # { key => the row's text } for the keys the page's table names.
  def named_keys = rows.to_h { [it.query_selector("td code").text.strip, it.text.split.join(" ")] }

  # The sources whose scripts run on the site: the bundle's modules and the components,
  # layouts and partials with inline scripts. The privacy pages themselves only talk about it.
  def sources
    Dir.glob("{frontend/javascript/**/*.js,src/**/*.{erb,rb},plugins/**/*.rb}", base: ROOT)
       .reject { it.start_with?("src/_posts/") || File.basename(it).start_with?("privacy") }
  end

  # { key => "localStorage" | "sessionStorage" | nil } for every key the sources read or
  # write. A key passed as a constant is looked up in the same file; nil is a storage handed
  # in from elsewhere (single_keys.js takes it as an argument).
  def stored_keys
    sources.each_with_object({}) do |path, keys|
      code = File.read(File.join(ROOT, path))
      code.scan(/(\w+)\??\.(?:getItem|setItem|removeItem)\(\s*(?:(["'`])(.+?)\2|([A-Za-z_$][\w$]*))/) do
        receiver, _, literal, constant = Regexp.last_match.captures
        key = literal || code[/\b(?:const|let|var)\s+#{Regexp.escape(constant)}\s*=\s*(["'])(.+?)\1/, 2]
        flunk "#{path}: can't tell which key #{constant} stands for" unless key
        keys[key] ||= receiver[/\A(local|session)Storage\z/]
      end
    end
  end

  it "names every key the blog keeps in the browser, and only those" do
    blog = stored_keys

    PAGES.each do |path|
      html get path

      named = named_keys

      assert_equal (blog.keys + THIRD_PARTY_KEYS).sort, named.keys.sort, path
      blog.each do |key, storage|
        assert_includes named[key], storage, "#{path}: #{key}" if storage
      end
    end
  end

  # So the test above can't pass by finding nothing.
  it "finds the keys the blog is known to keep" do
    assert_empty %w[locale single-key-shortcuts tagline-roll theme] - stored_keys.keys
  end

  it "sets no cookies" do
    writers = sources.select { File.read(File.join(ROOT, it)).match?(/document\.cookie|cookieStore/) }

    assert_empty writers, "the privacy page says nothing sets a cookie"
  end
end
