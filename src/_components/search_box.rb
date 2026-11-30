# The search field and its results (#159, #208), on the search page and in the dialog that opens
# over any page on a larger screen (SearchDialog). frontend/javascript/search.js runs both: the
# form works without the script (?q=); with it, the script loads Pagefind's index for the page's
# <html lang> and lists the results here, with the words in the data-search-* attributes. Under
# /pt/ it also searches the English index (data-search-merge-language), for the posts not
# translated yet. `data-search` tells the script which of the two it is.
class SearchBox < Bridgetown::Component
  def initialize(dialog: false)
    @dialog = dialog
  end

  def dialog? = @dialog

  def kind = dialog? ? "dialog" : "page"

  def field_id = dialog? ? "search-dialog-query" : "search-query"

  def action = Locales.path("/search")

  # The other language's index to merge in, under /pt/ only.
  def merge_language
    Locales::DEFAULT unless I18n.locale == Locales::DEFAULT
  end
end
