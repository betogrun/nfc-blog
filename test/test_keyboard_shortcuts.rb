require "minitest_helper"

# The keyboard shortcuts' help (#203): ? or the footer's button opens a dialog listing the keys,
# rendered on every page from src/_data/shortcuts.json, the list test/javascript/shortcuts.test.js
# checks against the code that handles them.
class TestKeyboardShortcuts < Bridgetown::Test
  PAGES = ["/", "/posts/overwriting-pagy-navigation-helper", "/tags", "/tag/pagy/", "/about", "/search",
           "/404.html", "/pt/", "/pt/tags"].freeze
  SHORTCUTS = JSON.parse(File.read(File.expand_path("../src/_data/shortcuts.json", __dir__)))

  def dialog = document.query_selector("dialog#shortcuts")
  def groups = dialog.query_selector_all("h3").map { it.text.strip }

  # Each row as the reader sees it: the keys, then what they do.
  def rows
    dialog.query_selector_all("dl > div").map do |row|
      [row.query_selector("dt").text.split.join(" "), row.query_selector("dd").text.strip]
    end
  end

  it "is on every page, once, closed and named by its title" do
    PAGES.each do |path|
      html get path

      assert_equal 1, document.query_selector_all("dialog#shortcuts").size, path
      assert_nil dialog[:open], path
      assert_equal "shortcuts-title", dialog["aria-labelledby"], path
      assert_equal "shortcuts", dialog[:class], path
    end
  end

  it "lists the keys in groups, in English" do
    html get "/"

    assert_equal "Keyboard shortcuts", dialog.query_selector("h2#shortcuts-title").text.strip
    assert_equal ["Moving around", "Search", "Images", "Help"], groups
    assert_equal [["← or h", "Older post or page"], ["→ or l", "Newer post or page"],
                  ["j", "Next post in a list"], ["k", "Previous post in a list"],
                  ["g g", "Top of the page"], ["G", "End of the page"],
                  ["/", "Search the blog"], ["Esc", "Close an enlarged image"],
                  ["?", "Show these shortcuts"]], rows
  end

  it "lists them in Portuguese under /pt/" do
    html get "/pt/"

    assert_equal "Atalhos de teclado", dialog.query_selector("h2#shortcuts-title").text.strip
    assert_equal %w[Navegação Busca Imagens Ajuda], groups
    assert_equal ["← ou h", "Post ou página anterior"], rows.first
    assert_equal ["?", "Mostrar estes atalhos"], rows.last
  end

  it "sets each key in a kbd, the words between them aside" do
    html get "/"

    first = dialog.query_selector("dl > div dt")

    assert_equal ["←", "h"], first.query_selector_all("kbd").map(&:text)
    assert_equal "or", first.query_selector(".shortcuts-or").text
  end

  it "has a close button named in the page's language" do
    html get "/"

    assert_equal "Close", dialog.query_selector("button.shortcuts-close")["aria-label"]

    html get "/pt/"

    assert_equal "Fechar", dialog.query_selector("button.shortcuts-close")["aria-label"]
  end

  # WCAG 2.1.4: single-character shortcuts can be turned off. The script reads the saved choice
  # and sets aria-pressed; the page says on, as the default.
  describe "the switch for the single-key shortcuts" do
    def switch = dialog.query_selector("button.shortcuts-switch")

    it "comes first, under the title, as a toggle button that starts on" do
      html get "/"

      assert_equal "button", switch[:type]
      assert_equal "true", switch["aria-pressed"]
      assert_equal "shortcuts-header", switch.previous_element[:class]
    end

    it "is named, with its state words beside the name, in the page's language" do
      { "/" => ["Single-key shortcuts", "On", "Off"],
        "/pt/" => ["Atalhos de uma tecla", "Ligados", "Desligados"] }.each do |path, (name, on, off)|
        html get path

        assert_equal name, switch.query_selector(".shortcuts-switch-name").text.strip, path
        state = switch.query_selector(".shortcuts-switch-state")

        assert_equal "true", state["aria-hidden"], path
        assert_equal [on, off], [state["data-on"], state["data-off"]], path
      end
    end
  end

  # Read from the locale files, so it doesn't depend on a page having loaded the translations.
  it "has words for every group and every shortcut in both languages" do
    %w[en pt].each do |locale|
      words = YAML.load_file(File.expand_path("../src/_locales/#{locale}.yml", __dir__))[locale]["shortcuts"]

      SHORTCUTS.each do |group|
        refute_nil words["groups"][group["group"]], "#{locale} #{group["group"]}"
        group["shortcuts"].each do |shortcut|
          refute_nil words["does"][shortcut["does"]], "#{locale} #{shortcut["does"]}"
        end
      end
    end
  end

  describe "the footer's button" do
    def button = document.query_selector(".site-footer button.site-footer-keys")

    it "opens the dialog, and is hidden until the script shows it" do
      PAGES.each do |path|
        html get path

        refute_nil button, path
        assert_equal "", button[:hidden], path
        assert_equal "button", button[:type], path
        assert_equal "dialog", button["aria-haspopup"], path
        assert_equal "shortcuts", button["aria-controls"], path
        assert_equal "?", button["aria-keyshortcuts"], path
      end
    end

    it "reads in the page's language" do
      html get "/"

      assert_equal "Keyboard shortcuts", button.text.strip

      html get "/pt/"

      assert_equal "Atalhos de teclado", button.text.strip
    end
  end
end
