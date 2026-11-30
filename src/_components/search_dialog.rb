# Search in a modal dialog over the page (#208), for a larger screen with a fine pointer:
# frontend/javascript/search_dialog.js opens it from the magnifier, / and Ctrl+K, and leaves a
# phone on the search page. It holds the same SearchBox as the page, and isn't on the page.
class SearchDialog < Bridgetown::Component
  ID = "search".freeze

  def self.id = ID

  # page: the page being rendered.
  def initialize(page:)
    @page = page
  end

  def render? = Locales.unprefixed(Locales.url(@page)) != "/search"
end
