require "minitest_helper"

# The way into the keyboard shortcuts' list (#203) without knowing ?: a keyboard icon in the
# header's top line, beside the magnifier and drawn like it. The list: test_keyboard_shortcuts.rb.
class TestShortcutsLink < Bridgetown::Test
  PAGES = ["/", "/posts/overwriting-pagy-navigation-helper", "/tags", "/tag/pagy/", "/about", "/search",
           "/404.html", "/pt/", "/pt/tags"].freeze

  def button = document.query_selector(".site-bar button.shortcuts-link")

  it "sits right after the magnifier, and is hidden until the script shows it" do
    PAGES.each do |path|
      html get path

      refute_nil button, path
      assert_equal "search-link", button.previous_element[:class], path
      assert_equal "", button[:hidden], path
      assert_equal "button", button[:type], path
      assert_equal "dialog", button["aria-haspopup"], path
      assert_equal "shortcuts", button["aria-controls"], path
      assert_equal "?", button["aria-keyshortcuts"], path
      refute_nil button.query_selector("svg.icon-keyboard[aria-hidden='true']"), path
    end
  end

  it "is an icon named, and titled, with its ? shortcut in the page's language" do
    html get "/"

    assert_equal ["Keyboard shortcuts (?)", "Keyboard shortcuts (?)"], [button["aria-label"], button[:title]]
    assert_empty button.text.strip

    html get "/pt/"

    assert_equal ["Atalhos de teclado (?)", "Atalhos de teclado (?)"], [button["aria-label"], button[:title]]
  end

  it "replaces the footer's link" do
    html get "/"

    assert_nil document.query_selector(".site-footer-keys")
    assert_nil document.query_selector(".site-footer button")
  end
end
