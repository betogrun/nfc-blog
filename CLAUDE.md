# CLAUDE.md

Guidance for working in this repository.

## Project

"Reflections & Refactors", a personal tech blog by Alberto Rocha, served at
https://blog.albertorocha.me.

## Layout

- `src/`: content and templates. Posts in `src/_posts`, images in `src/images`, data
  (tags, site metadata, authors) in `src/_data`, ERB layouts, partials and Ruby components.
- `frontend/`: styles, JavaScript, fonts and SVG icons, bundled by esbuild.
- `plugins/`: Ruby builders (tag pages, SEO metadata) and CLI commands (`new_post`,
  `check_links`, `check_deploy`); `config/` holds the Bridgetown setup.
- `test/`: Minitest, with `test/fixtures/legacy_urls.txt` as the list of URLs to keep.
- The blog moved from Jekyll to Bridgetown in 2026; `docs/REVAMP_PLAN.md` records the
  decisions. The old Jekyll build stays in the `gh-pages` branch and the
  `legacy-jekyll-site` tag. Ideas deferred during the migration are tracked in issue #107.

## Writing posts

- Start a post with `bin/bt new_post "Title"`: it creates
  `src/_posts/YYYY-MM-DD-<slug>.md` as a draft and, from a terminal, opens it in `$EDITOR`.
  The slug is derived from the title and becomes the permanent URL, so rename the file for a
  shorter slug before publishing.
- Posts live in `src/_posts/YYYY-MM-DD-slug.md` and are served at `/posts/slug`.
- Posts are **plain Markdown**: `src/_posts/_defaults.yml` sets
  `template_engine: none`, so ERB or Liquid in a post renders as text. That keeps
  code samples (`<%= ... %>`, `${{ secrets.X }}`) safe without escaping. Don't
  add template tags or components to posts.
- Code: fenced blocks with a language (```` ```ruby ````). Shell sessions (commands after a
  `$`, with their output) are ```` ```console?prompt=$ ````: the option stops Rouge from
  reading output such as `<file>` or `->` as a prompt, and the class stays `language-console`.
  Images:
  `![alt](/images/<folder>/<file>.png){: .zooming}` with the file in `src/images/`; a new
  post's images go in `src/images/<slug>/`. `{: .zooming}` makes the image open larger in a
  dialog on click (#164); the alt text names it there.
  Links opening a new tab: `[text](url){:target="_blank"}`.
- Every tag in a post's `tags:` needs an entry in `src/_data/tags.yml` (slug →
  display name); a test fails otherwise. Each tag gets a `/tag/<slug>/` page and a line in
  the topic index. The interface calls tags "Topics" ("Assuntos"); URLs keep `tag`.
- Drafts: `published: false` in front matter; preview with `bin/bt start -U`.
- A post with three or more sections gets a table of contents; `toc: false` in its front
  matter turns it off (#167), e.g. for a short essay. A translation sets the key on its own.
- Updated date (#162): add `updated: YYYY-MM-DD` to a post's front matter when its content
  really changes (a correction, a rewritten section, new information), not for typo fixes or
  formatting. A translation has its own `updated`. The post page shows it after the date
  ("updated" / "atualizado em"), but lists don't. It becomes the post's `article:modified_time`,
  its feed entry's `<updated>` and its sitemap `<lastmod>`, through `PostUpdated`
  (`plugins/post_updated.rb`), which hands it to the plugins as `last_modified_at`. Only a date
  later than the post's counts. A test fails if `updated` is not a date or comes before the post date.
- Editor setup (#115): the author writes in LazyVim with the `lang.markdown` extra (config in
  their dotfiles). Two files at the repo root serve it: `.img-clip.lua` makes img-clip.nvim
  (`<leader>ip`) save a pasted image in `src/images/<slug>/` and insert its Markdown, and
  `.markdownlint.yaml` turns off the rules that fight these conventions (long lines, `$`
  without output). Markdown buffers don't spell check or format on save.
- Translations (#127): a Portuguese version sits next to its original as
  `YYYY-MM-DD-<slug>.pt.md`, with the same slug and tags, and is served at `/pt/posts/<slug>`.
  Code blocks stay as in the original. The author approves every translation.
- Portuguese style: Brazilian, a little informal but correct, no slang or regional
  expressions. "Você" for the reader and "nós" (not "a gente") for the writer and the reader together; "pra" rather than "para".
  Keep the English terms Brazilian developers use (commit, branch, merge, pull request,
  deploy, workflow, job, token, secrets, tag, changelog; "a gem", feminine) and translate
  the rest (repositório, versão, testes). No enclitic pronouns ("gerá-la"): rephrase
  instead. Shorter, more direct sentences than the original are fine.

## Portuguese version

- English at the root, Portuguese under `/pt/` with the same paths, through Bridgetown's
  i18n (`available_locales` in `config/initializers.rb`). Site pages (home, tags, 404,
  feed) use `locale: multi`; the About page has `about.pt.erb`.
- Interface strings live in `src/_locales/{en,pt}.yml` and render with `t()` in templates
  (`I18n.t` in Ruby); don't hardcode interface text. Tag names that differ in Portuguese go
  under `tag_names` in `pt.yml`.
- `Locales` (`plugins/locales.rb`) gives a path in a language (`Locales.path("/tags")`), the
  posts in a language and a page's versions; use it for every internal link.
- Portuguese lists (home, tags, tag pages, the post nav) show every post: the translation
  where there is one, otherwise the English post marked "em inglês" (`Locales.listed_posts`).
  Portuguese tag pages exist only for tags with posts; the Portuguese feed has translations only.
- A post ends with `ArticleNav` (#153): `← older`, Contents, `newer →`, the neighbours in
  `Locales.listed_posts`, so a Portuguese page may link to an English post, marked "em inglês".
  Keep the `.article-nav-older` and `.article-nav-newer` classes: the keyboard shortcuts use them.
- The header's `EN · PT` selector and the `hreflang` links show only on pages that exist in
  both languages. A script in `<head>` sends a reader whose browser prefers Portuguese to the
  translation, and a language picked in the selector is saved and always wins.
- `src/feed.erb` renders one Atom feed per language (`/feed.xml`, `/pt/feed.xml`).

## Language

All code, comments, documentation, posts, commit messages, issues, and pull
requests are written in **English**. Conversations with the author may happen in
Portuguese.

## License

MIT for the code (`LICENSE`, #255), all rights reserved for the posts, the pages' text and the
images; the README says what each covers. Keep Chalk's copyright line in `LICENSE`. A new font
goes in `frontend/fonts/` with its license; a font or other third-party file needs one that allows it.

## PR and commit style

- Do not mention Claude Code or add `Co-Authored-By` trailers in commit messages
  or PR bodies.
- Small, frequent commits with a short imperative subject (e.g. "Fix broken
  link"); body optional.
- PR bodies reference the issue with `Closes #<number>`.

## Development workflow

Work is issue-driven, and Ruby code is written test-first.

1. **Issue first.** Every change starts as a GitHub issue: `gh issue create`.
2. **Branch from the issue** so GitHub links them natively:
   `gh issue develop <issue-number> --checkout`.
3. **TDD for Ruby code** (components, plugins, commands): red → green → refactor.
   Content and styling changes are verified by the build, the link check and
   screenshots instead.
4. **Before pushing**, run the local CI gate; it must be green. GitHub Actions
   runs the same `bin/ci`, so a green local run means a green PR.
5. **Open a PR** against `main`: `gh pr create`. CI deploys a preview of the PR to
   Cloudflare, comments its URL on the PR and runs `check_deploy` against it.
6. **Merge** once CI is green. Merging, pushing to `main`, deleting branches, and
   anything touching DNS or hosting are done only when the author asks.

## Hard rules

- **Preserve URLs.** Every path in `test/fixtures/legacy_urls.txt` must keep
  resolving: they are indexed by search engines and linked from elsewhere, and a
  broken link loses both. Posts live at `/posts/:slug` (no trailing slash), tags
  at `/tag/:slug/`, pagination at `/posts/page/:num/` (8 posts a page; the Jekyll page
  numbers past the last real page forward to it, see `plugins/builders/legacy_pagination.rb`).
- **Don't rewrite post prose.** Mechanical conversions (e.g. `{% highlight %}` →
  fenced code) are fine; wording changes need the author's approval.

## Frontend

- Styles keep the Chalk SCSS structure on Dart Sass with `@use`, with a book-page look
  (#116): EB Garamond for the masthead and titles, Literata for body text, IBM Plex
  Mono for data and code, self-hosted in `frontend/fonts/`. Every color is a CSS custom
  property in `frontend/styles/_themes.scss` (paper, ink, meta, rule and the code
  palette); use `var(--name)`, and keep every text color at 4.5:1 or more on its
  background in both themes.
- Line breaks (#241): `text-wrap: pretty` in body text and `balance` in titles, headings and the
  tagline. No `hyphens: auto`: the text is ragged right, and Portuguese posts keep English terms.
- A post's opening words are set in small caps by `OpeningPhrase`
  (`plugins/opening_phrase.rb`), called from the post layout.
- Every h2–h4 in a post links to itself through a `#` that `HeadingAnchors`
  (`plugins/heading_anchors.rb`) appends in the post layout, using Kramdown's ids. Don't change
  how ids are generated: shared links point at them.
- Footnotes in a post (`text[^name]`, then `[^name]: the note`) show beside the text (#245):
  `Sidenotes` (`plugins/sidenotes.rb`), called from the post layout, copies each after its number.
  From 1100px wide the copy hangs in the right margin; below, the number is a checkbox that opens it
  under its line (CSS only). Kramdown's list stays for paper and the feeds. A note holds paragraphs
  only (the build fails on a list or a code block), and doesn't go in a heading. Don't put in one
  something the reader must do: on a phone it's closed.
- On paper (`frontend/styles/_print.scss`, #147) an outside link prints its URL after its text.
  A link whose text already is its URL (an autolink, `<https://…>`) gets the `autolink` class
  from `Autolinks` (`plugins/autolinks.rb`, #163) in the post layout and prints it once.
- A post with three or more sections gets a table of contents (#152) between its header and
  its body: `TableOfContents` (`plugins/table_of_contents.rb`) reads the h2–h4 of the rendered
  body, taking the highest level present as the top one and nesting the level below, and
  `ArticleToc` renders them under "On this page". No JavaScript; hidden on paper. A post with
  `toc: false` gets none (#167): `ArticleToc` reads the key from the page it renders on, and the
  heading anchors stay.
- `@include theme(light|dark) { ... }` (in `_mixins.scss`) scopes styles to a theme:
  an explicit `data-theme` on `<html>` wins, otherwise the OS preference applies.
- The theme toggle cross-fades the page (#228) in .25s, with a view transition of the root:
  `page_fade.js` (tested with `npm test`) sets `<html data-theme-fade>` while it runs, which scopes
  `modules/_theme_fade.scss`. Styles for `::view-transition-*(root)` must stay scoped like this and
  like the zoom's (`data-zoom-morph`), or one transition changes the others. Without view
  transitions, under reduced motion or when the OS theme changes, the colors change at once.
- Going to another page fades one out and the next in, rising 12px, in .25s, while the header stays still (#236), with
  cross-document view transitions (`modules/_page_change.scss`; on a page scrolled down the header
  leaves and arrives with the page, `page_change.js`; the `@view-transition` rule is inline in the `<head>`,
  since the browser sometimes missed it in the stylesheet). Its
  `view-transition-name`s are off while a transition inside the page runs (`data-zoom-morph`,
  `data-theme-fade`, `data-section-jump`): a new one needs its mark added there.
  The fonts must be ready when the page shows, or they change in the middle of it: the `<head>`
  preloads the four every page opens with, and `src/_headers` lets browsers keep everything under
  `/_bridgetown/static/` (`test/test_font_loading.rb`).
- Pages are fetched when their link is hovered or pressed (#243), with speculation rules in the
  `<head>` (`prefetch`, `moderate`; Chromium only for now, ignored elsewhere). Not `prerender`: it
  would run a page's scripts before the reader opens it. A new kind of link that opens no page
  (a file, a dialog) needs excluding there.
- A link in the table of contents (#230) goes to its section through the same `page_fade.js`: the
  screen fades out and the section fades in, rising 30px into place, whatever the distance
  (`section_jump.js`, tested with `npm test`; `<html data-section-jump>`, `modules/_section_jump.scss`).
  The heading an address points at (`:target`) shows `--mark` behind its text for about a second,
  from any link to it. Under reduced motion the jump is instant and nothing is highlighted.
- Code blocks in posts get a copy button from `frontend/javascript/copy_code.js` (#143), with
  labels from `data-copy*` attributes on `.article-content`, in a strip above the code. What it
  copies is decided in `code_text.js`, a pure module tested with `npm test` (`node --test`). `console` blocks copy only the
  commands after a `$` or `%` prompt; Rouge also marks some output as a prompt (`.gp`).
  `bash`, `shell`, `sh` and `zsh` blocks lose a leading `$ ` on each line and keep every line.
  The button's message ("✓ Copied") and its label fade in through `button_message.js` (#234, tested with
  `npm test`), which the share row's "copy link" uses too; the code button keeps one width.
- Images marked `{: .zooming}` (#164): `zoom.js` wraps each in a `.zoom-open` button (named
  from `data-zoom*` attributes on `.article-content`) and opens it in a modal `<dialog>` at the
  largest size that fits the window, up to twice its own (`zoom_size.js`, tested with `npm test`).
  Esc or a click anywhere in the dialog closes it, and focus returns to the image. The arrow keys
  and `/` do nothing while it is open; on paper the plain image prints. Styles in
  `modules/_zoom.scss`. The `zooming` library is gone.
  - Motion (#198): with the View Transitions API, the image grows from its place to the centre and
    shrinks back on close, in .4s with CSS's `ease` (`zooming`'s `cubic-bezier(.4, 0, 0, 1)`
    stalled, then leapt). `zoom_motion.js` (tested with `npm test`) moves the
    `view-transition-name` `zoom` from the picture on the page to the enlarged one and back, one at
    a time, sizing the enlarged one (`fit()`) before the new state is captured, and queues a
    request made while a transition runs. While it runs, `<html data-zoom-morph="open|close">`
    lets the styles draw only the sharp enlarged picture, both ways, instead of the default
    cross-fade with the small one scaled up. The dialog, marked `.zoom-morph`, paints the paper
    itself as `zoom-backdrop`, so it fades rather than morphs (a `::backdrop` can't be named); the
    picture on the page hides while it is open; the root doesn't cross-fade and its old snapshot
    isn't drawn. A page with a scrollbar keeps its gutter while open (`.zoom-scrollbar`), so the
    post doesn't shift. Without `startViewTransition` the dialog fades in as before; under reduced
    motion it opens and closes at once.
- Keyboard (#154, #203): a "skip to content" link, the first focusable element on every page, jumps to
  `<main id="content">`. `keyboard.js` handles the keys: `←`/`→` follow the page's older/newer
  link (`.article-nav-*` on posts, `.article-pagination-*` on lists), and `/` or Ctrl/Cmd+K open
  search (#159, #208): they focus the field on the search page, open the search dialog on a larger
  screen and follow the header's magnifier to the search page elsewhere.
  Vim keys (#199): `h`/`l` do what `←`/`→` do; in a list of posts (the home and its pages, tag
  pages, the search page's results) `j`/`k` focus the next/previous post's link
  (`.article-list-item > a`, `.search-result > a`) with its focus ring, scrolled into view, and Enter opens it (from no post
  in focus, `j` takes the first; neither wraps); `gg`/`G` go to the top/end of any page, `gg`
  being two `g` within a second with no key between. Under reduced motion they jump instead of
  scrolling smoothly. When a key acts is decided in pure modules tested with `npm test`:
  `arrow_link.js` (arrows, `h`, `l`; no modifiers, not in form controls, buttons or a scrolling
  code block), `search_key.js` (not while typing in a field; Shift and AltGr allowed, since some
  layouts need them for `/`; Ctrl+K or Cmd+K alone, which types no character and so stays on with
  the single-key shortcuts off) and `vim_keys.js` (no Ctrl, Alt or Meta, Shift only for `G`; not in
  form controls or a scrolling code block). The guards they share live in `key_guards.js`: none
  acts on a key already `defaultPrevented`, while an input method composes, while a dialog (the
  zoom, the shortcuts or search) is open, or, for a key that types a character, while the
  single-key shortcuts are off. Vim extensions (Vimium and the like) cancel the keys they use in the capture phase, so
  theirs win while they're on; don't detect them.
  - Help (#203): the keys are listed in one place only, a modal `<dialog id="shortcuts">` that `?`
    opens (`help_key.js`: guarded like `/`, Shift and AltGr allowed), and so does the keyboard
    icon in the header, right after the magnifier. The list is
    `src/_data/shortcuts.json` (each shortcut's `event.key` values, or a `sequence`, and what it
    `does`; a key held with Ctrl or Cmd is written `Control+k` or `Meta+k` and printed `Ctrl+K`,
    `Cmd+K`), rendered on every page by `KeyboardShortcuts` with its words under `shortcuts` in the
    locales; `test/javascript/shortcuts.test.js` checks it against the key modules both ways, so a
    key added to the code without the list (or the reverse) fails `npm test`. `shortcuts.js` opens
    and closes it: Esc, the close button or a click or tap outside the list (a press that began
    inside doesn't count) close it, and focus goes back to what had it. The page behind doesn't
    scroll (`.modal-scrollbar` keeps its gutter). That much is `modal.js` and the `modal-fade`
    mixin, shared with the search dialog; the list fits the window less 12px and the
    safe areas, scrolls inside with its title and close button held at the top, and fades unless
    motion is reduced. Hidden on paper.
  - The keyboard icon (`.shortcuts-link`, `frontend/icons/keyboard.svg`, an outline drawn with the
    magnifier's stroke) is an icon-only `<button>` sized and colored like the magnifier, named and
    titled "Keyboard shortcuts (?)" / "Atalhos de teclado (?)" (`shortcuts.open`), as the magnifier
    names `/` and Ctrl+K. The script unhides it, and it shows only with `(any-pointer: fine)`: a touch-only
    phone has no use for it, while `?` from a hardware keyboard works anywhere. The footer has no
    link to the list.
  - Single-key switch (WCAG 2.1.4): the list's first control, a `<button aria-pressed>`, turns
    the character-key shortcuts (`h`/`l`, `j`/`k`, `gg`/`G`, `/`, `?`) off; `←`/`→` and Esc keep
    working. On by default, saved in `localStorage` (`single-key-shortcuts`: `on`/`off`, read and
    written in `single_keys.js`). `keyboard.js` passes it as `singleKeysOff`, and
    `handledElsewhere` in `key_guards.js` leaves every key that types a character alone while it's
    set, so a new character-key shortcut respects it for free. While off, `<html
    data-single-keys="off">` shows the header's icon on any device: it's the way back to the
    switch.
- Icons: `render Icon.new("name")` inlines `frontend/icons/name.svg`.
- `<head>` metadata (Open Graph, Twitter card, canonical) comes from bridgetown-seo-tag
  via the `seo_metadata` helper (`plugins/builders/seo_metadata.rb`); don't hand-write
  those tags. Site-wide values live in `src/_data/site_metadata.yml`.
- Each post gets its own Open Graph card (#161), a 1200×630 PNG served next to it
  (`/posts/<slug>.png`, `/pt/posts/<slug>.png`): the date and topics in mono, the title in EB
  Garamond (the largest size that fits in three lines), a rule, the site name and its address,
  on the light paper. `Builders::OgCards` makes it the post's `image` (with width, height and the
  title as alt) and its twitter card `summary_large_image`; seo-tag writes the tags. A post with
  an `image:` in its front matter keeps it.
- Every other page (the home and its pages, Topics, the tag pages, search, the 404s and About)
  gets the site card (#181), the masthead centred in the page's language: the name in spaced
  capitals with the italic ampersand, the byline, the main tagline (`description`), the dinkus
  and the address (`/site-card.png`, `/pt/site-card.png`). `Builders::SiteCards` draws one per
  language into `tmp/site_cards/` and gives it, with width, height and alt, to every HTML page
  still without an `image` when it renders (generated pages included); a page's own `image:`
  wins. The site-wide twitter card is `summary_large_image` (`site_metadata.yml`). The old
  photo, `src/images/og-image-2026.jpg`, stays only so previews already cached elsewhere load.
  - Drawing: `frontend/og_card/render.js` (Node, run by the build) lays the card out with fontkit
    from the WOFF2 fonts in `frontend/fonts/`, turns the text into outlines and renders the SVG with
    resvg (`@resvg/resvg-js`); both are pinned npm dev dependencies, with no browser or system
    fonts. Line breaking and the meta line are in `layout.js`, tested with `npm test`.
    The site card is drawn by the same `card.js` (`kind: "site"`).
  - Caching: `OgCards` (`plugins/og_cards.rb`) keeps the cards in `tmp/og_cards/<digest>/` (the
    site cards in `tmp/site_cards/`, since each cache drops what its own builder doesn't use), keyed
    on what a card shows and on the renderer's files, fonts and `package-lock.json`, so a card is
    drawn again only when one of them changes; the build adds them as static files.
- The header has no site links (#141): its top line holds the search magnifier (#159, a dialog on
  larger screens since #208), the
  keyboard shortcuts' icon (#203), the language selector and the theme toggle, and the masthead signs every page "by Alberto Rocha", linking to About; the footer
  links to About too. `TopicIndex` (every tag, alphabetical, with its post count) closes every
  home page and makes up the Topics page at `/tags`.
- The home's subtitle, in the masthead under the name and the byline, rolls one of `taglines` (in `site_metadata.yml`) per
  visit; the first is the main subtitle and the site `description`. Keep the count a die
  size (4, 6, 8, 10, 12 or 20) and each tagline within the length `test/test_taglines.rb`
  allows. The Portuguese ones sit under `pt:` in the same file, one per English tagline.
- A d8 after the tagline (#239) rolls another one on a click on it or on the tagline, never the one
  showing: `tagline_roll.js` (tested with `npm test`) spins the die and fades the tagline, in
  .4s, through the `showRoll` that the `Tagline` component's inline script leaves on the paragraph.
- The share button after "filed under" (#145) opens the system share sheet on phones (Web Share
  API and a coarse pointer); elsewhere it shows and hides the `ShareLinks` row under it (copy
  link, LinkedIn, Bluesky, X, Hacker News, Reddit, email), built in Ruby from the post's title
  and URL. Plain links only: no third-party scripts or tracking parameters. The row fades in with
  a short slide (#232, CSS only) and closes at once.
- Comments (#169) are giscus, in GitHub Discussions on this repository (category "Comments",
  Announcement type). giscus is the only third-party script on the site, and it loads only on
  posts: `Comments` (`src/_components/comments.rb`) renders `#comments` after the nav with
  giscus's `data-*` attributes, from `giscus:` in `site_metadata.yml` (the ids come from
  `gh api graphql`), and `giscus.js` adds giscus's script when the box nears the viewport.
  A post and its translation share one discussion: `specific` mapping, strict, with the term
  `posts/<slug>` (the English path); don't change the term, or threads are orphaned.
  `data-lang` comes from `comments.lang` in the locales. giscus uses its built-in `light` and
  `dark` themes, picked as the page's (`giscus_config.js`), and a theme change reaches it
  through `setConfig`. `npm test` covers both and when giscus loads, with stand-ins for the
  page. Hidden on paper. `giscus.js` loads giscus wherever an element has the id `comments`, so
  nothing else may use that id.
- Privacy (#209): `/privacy` and `/pt/privacy` (`src/privacy.erb`, `src/privacy.pt.erb`), set
  like a post, say what the site keeps in the browser and who else sees a visit; the footer links
  to them after About (`privacy.link` in the locales). Their table names every `localStorage` and
  `sessionStorage` key: `test/test_privacy_honesty.rb` reads the keys from the sources
  (`frontend/javascript`, the components, layouts, partials and plugins) and fails when one is
  missing from either page, when the pages name one the code dropped, or when a source touches
  `document.cookie`. A new key, cookie or third party means a new line on both pages and a new
  `updated` date; the author approves the text, as with posts.
- Colophon (#253): `/colophon` and `/pt/colophon` (`src/colophon.erb`, `src/colophon.pt.erb`) say how
  the blog is made; the footer links to them after Privacy. Changing a font, tool or host means
  changing its line on both pages; the author approves the text.
- RSS (#247): the footer's RSS icon leads to `/rss` and `/pt/rss`
  (`src/rss.erb`, `src/rss.pt.erb`), which explain what a feed is and give the
  language's address with a copy button (`share.js`). The feeds stay unstyled XML, found by readers
  through the `<head>`: browsers are dropping XSLT. Don't call the page
  "subscribe": that reads as a newsletter. The author approves the text.
- Posts as Markdown (#249): each is also served at `/posts/<slug>.md` (`PostMarkdown`,
  `plugins/post_markdown.rb`), with its data as front matter, full addresses and no Kramdown syntax;
  the `<head>` names it and "markdown" after "share" links to it. `src/_headers` sets its type and
  makes the page canonical. `/llms.txt` (`src/llms.txt.erb`) lists them for AI assistants, and
  `check_deploy` follows its links.
- Search (#159) is client-side, with Pagefind (an npm dev dependency, pinned): `bin/bt deploy`
  builds the site, then runs Pagefind over `output/` (settings in `pagefind.yml`), which writes
  the index and its script to `output/pagefind/`. The dev server builds no index: run
  `bin/bt search:index` after `bin/bt start` has built the site (`keep_files` keeps it across
  rebuilds).
  - What is indexed: posts only, through `data-pagefind-body` on the post layout's `<article>`
    (title, description, text). Inside it, `data-pagefind-ignore` leaves out the meta line,
    the table of contents, the heading `#` anchors, "filed under" with the share button and the
    share row; the nav, the comments and the rest of the page sit outside it. Each post also carries
    its date as meta (ISO) and filters: `tag` and `listed` (the languages whose lists show it,
    `Locales.listed_in`, one empty element per language because Pagefind takes one filter
    value per attribute).
  - Languages: Pagefind builds one index per `<html lang>`. The search page (`src/search.erb`,
    `/search` and `/pt/search`) searches its own language's; under `/pt/` the English index is
    merged in (`mergeIndex`, from a full URL, since Pagefind skips its own bundle's path) and
    the search keeps to `listed: pt`, so the English posts not translated yet show up marked
    "em inglês", as in the lists.
  - The box: the field and the results are the `SearchBox` component, on the search page
    (`data-search="page"`) and in the dialog (`data-search="dialog"`), and the `SearchBox` class in
    `search.js` runs both (timing tested in `search_page.test.js`). It loads
    `/pagefind/pagefind.js` on the search page, or when the dialog first opens, and renders our own
    markup (title, excerpt with the matched words in `<mark>` on `--mark`, date in the page's
    format); what a result shows is decided in `search_view.js`, tested with `npm test`. Its
    words come from `data-search-*` attributes (`search:` in the locales). The form works
    without the script through `?q=`.
  - The page: the script keeps `?q=` in the address, and `Esc` clears the field; without
    JavaScript the page says that search needs it. It's where a phone searches, and where a
    Ctrl/Cmd+click or a middle click on the magnifier goes: the magnifier stays an `<a href>`.
  - The dialog (#208): with `(any-pointer: fine) and (min-width: 768px)`, the magnifier (a plain
    click), `/` and Ctrl/Cmd+K open `<dialog id="search">` (`SearchDialog`, on every page but the
    search page; `search_dialog.js`), and the magnifier gets `aria-haspopup="dialog"`. It sits near
    the top of the window, the field and its Esc button held at the top and the keys it takes
    listed at the foot. `↓`/`↑` move focus from the field through the results and back without
    wrapping, a key that types on a result goes back to the field, Enter opens the focused result
    or, from the field, the first of the query's results (`search_dialog_keys.js`, tested with
    `npm test`, which also decides which clicks open it). Esc (not the field's own clearing), the
    Esc button or a click outside close it and focus goes back (`modal.js`); the query and results
    stay for the next opening on that page, selected. The page doesn't leave its address, doesn't
    scroll behind it, and its other keys wait. It fades unless motion is reduced; hidden on paper.
- Visual checks: headless Chromium screenshots of `bin/bt start`; simulate the dark
  OS setting with `--blink-settings=preferredColorScheme=0`.

## Stack

- Ruby 4.0 + Node 26 LTS, pinned in `mise.toml`.
- Plain RuboCop with `rubocop-minitest` (`.rubocop.yml`); not Rails omakase.
- Bridgetown 2.x with **ERB** templates and Ruby components; esbuild + Dart Sass
  for the frontend. Prefer Ruby over JavaScript where reasonable.
- No jQuery; small vanilla JS only.
- Hosting: a Cloudflare Worker (`blog`) serving `output/` as static assets, configured in
  `cloudflare.config.ts`. GitHub Actions builds with `BRIDGETOWN_ENV=production` after
  `bin/ci` and deploys with the `cf` CLI (Wrangler's successor, pinned to an exact version,
  as it deploys the site): a preview per PR (`pr-<number>`, deleted on close) and production
  on pushes to `main`. Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
- Never add `domains` to `cloudflare.config.ts`: the custom domain is attached outside the config,
  and a declared one makes CI overwrite DNS records without asking.

## Common commands

| Task                        | Command          |
| --------------------------- | ---------------- |
| Install Ruby + Node         | `mise install`   |
| Install dependencies        | `bin/setup`      |
| Dev server (live reload)    | `bin/bt start`   |
| Dev server with drafts      | `bin/bt start -U`|
| New draft post              | `bin/bt new_post "Title"` |
| Console                     | `bin/bt console` |
| Run tests                   | `bin/bt test`    |
| Run JavaScript tests        | `npm test`       |
| Lint (autofix: `-a`)        | `bin/rubocop`    |
| Link check (`--external` adds outside links) | `bin/bt check_links` |
| Full CI gate                | `bin/ci`         |
| Production build (with the search index) | `bin/bt deploy` |
| Search index for the dev server | `bin/bt search:index` |
| Check a deployed site       | `bin/bt check_deploy <url>` |
