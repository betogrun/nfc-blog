require "erb"

# Shows a post's footnotes beside the text (#245). Kramdown sets them as a list at the end of the
# post; this puts a copy of each right after its number. The styles hang the copy in the margin on
# a wide screen, and elsewhere open it under its line when the number, a checkbox, is ticked. The
# list stays in the page for paper, and the feeds, which don't come through here, have only it.
module Sidenotes
  NOTE = %r{<li id="(?<id>fn:[^"]+)"[^>]*>(?<content>.*?)</li>\s*(?=<li id="fn:|</ol>\s*</div>)}m
  # The number, with the punctuation after it: the note goes after both.
  REFERENCE = %r{
    <sup\ id="(?<ref>fnref:[^"]+)"[^>]*><a\ href="\#(?<id>fn:[^"]+)"[^>]*>(?<number>\d+)</a></sup>
    (?<punctuation>[.,:;!?)]*)
  }x
  BACKLINK = %r{(?:[[:space:]]|&nbsp;)*<a [^>]*class="reversefootnote"[^>]*>.*?</a>}m
  # What can't go inside the paragraph that holds the note.
  BLOCK = /<(?:p|div|ul|ol|dl|pre|table|blockquote|h[1-6]|hr)\b/

  def self.add(html, label:)
    return html unless html.include?(%(<div class="footnotes"))

    text, list = html.split(/(?=<div class="footnotes")/, 2)
    notes = list.to_enum(:scan, NOTE).to_h { [Regexp.last_match[:id], inline(Regexp.last_match)] }

    text.gsub(REFERENCE) { beside(Regexp.last_match, notes, ERB::Util.html_escape(label)) } + list
  end

  def self.beside(reference, notes, label)
    number = reference[:number]
    toggle = %(<label><input type="checkbox" aria-label="#{label} #{number}">#{number}</label>)

    %(<sup id="#{reference[:ref]}" class="sidenote-ref" data-pagefind-ignore>#{toggle}</sup>) +
      reference[:punctuation] +
      %(<span class="sidenote" role="note" data-pagefind-ignore><span class="sidenote-number">#{number}</span> ) +
      %(#{notes.fetch(reference[:id])}</span>)
  end

  def self.inline(note)
    content = note[:content].gsub(BACKLINK, "").strip
    content = content.delete_prefix("<p>").delete_suffix("</p>").gsub(%r{</p>\s*<p>}, "<br><br>")
    raise ArgumentError, "Footnote #{note[:id]}: only paragraphs fit beside the text" if content.match?(BLOCK)

    content
  end

  private_class_method :beside, :inline
end
