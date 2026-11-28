require "cgi"

# Marks the links in a post whose text is their own address, such as Kramdown's autolinks
# (`<https://…>`), with the `autolink` class. Print styles write a link's address after its
# text, and CSS can't compare the two, so the class tells them to skip it. Only links with
# plain text are compared: a link with markup inside (code) stays as it is, and code samples
# never match, since their `<a>` is escaped.
module Autolinks
  LINK = %r{<a(?<attributes>\s[^>]*)>(?<text>[^<]*)</a>}
  HREF = /\bhref="(?<href>[^"]*)"/
  CLASS = /\bclass="(?<names>[^"]*)"/

  def self.mark(html)
    html.gsub(LINK) do
      link = Regexp.last_match
      href = link[:attributes][HREF, :href]
      next link[0] unless href && CGI.unescapeHTML(href) == CGI.unescapeHTML(link[:text])

      %(<a#{with_class(link[:attributes])}>#{link[:text]}</a>)
    end
  end

  def self.with_class(attributes)
    return %(#{attributes} class="autolink") unless attributes.match?(CLASS)

    attributes.sub(CLASS) { %(class="#{Regexp.last_match[:names]} autolink") }
  end
end
