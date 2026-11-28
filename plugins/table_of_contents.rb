# The entries of a long post's table of contents (#152), read from its rendered body: the
# headings HeadingAnchors links (h2 to h4 with Kramdown's id), relative to the post. The
# highest level present is the top one, and the level below it nests under the heading
# before it; deeper levels, and a lower heading before the first top one, are left out.
# Posts with fewer than MIN_SECTIONS top headings get no entries.
#
# The text is the heading's own HTML, still escaped, keeping inline code and dropping any
# other markup, such as the anchor HeadingAnchors appends or a link (an entry is a link).
module TableOfContents
  MIN_SECTIONS = 3
  HEADING = %r{<h(?<level>[2-4])(?<attributes>\s[^>]*)>(?<content>.*?)</h\k<level>>}m
  ID = /\bid="(?<id>[^"]+)"/
  ANCHOR = %r{<a class="heading-anchor"[^>]*>.*?</a>}m
  TAG_BUT_CODE = %r{</?(?!code\b)[a-z][^>]*>}i

  Entry = Data.define(:id, :text, :children)

  def self.entries(html)
    headings = headings_in(html)
    top = headings.map(&:first).min
    return [] if headings.count { |level, _| level == top } < MIN_SECTIONS

    nest(headings, top)
  end

  def self.nest(headings, top)
    headings.each_with_object([]) do |(level, entry), entries|
      if level == top
        entries << entry
      elsif level == top + 1 && (parent = entries.pop)
        entries << parent.with(children: parent.children + [entry])
      end
    end
  end

  def self.headings_in(html)
    html.to_enum(:scan, HEADING).filter_map do
      heading = Regexp.last_match
      id = heading[:attributes][ID, :id]
      next unless id

      [heading[:level].to_i, Entry.new(id, text_of(heading[:content]), [])]
    end
  end

  def self.text_of(content) = content.gsub(ANCHOR, "").gsub(TAG_BUT_CODE, "").strip
end
