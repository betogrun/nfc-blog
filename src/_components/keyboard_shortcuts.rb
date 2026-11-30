# The keyboard shortcuts' help (#203): a modal dialog listing the keys, in groups, which ? or the
# footer's button opens (frontend/javascript/shortcuts.js). The list is src/_data/shortcuts.json,
# each shortcut with the `event.key` values that trigger it (`keys`, any of them, or `sequence`,
# one after the other) and what it `does`; the words are under `shortcuts` in the locales.
# test/javascript/shortcuts.test.js checks the list against the code that handles the keys.
class KeyboardShortcuts < Bridgetown::Component
  ID = "shortcuts".freeze

  # How a key is printed, where its `event.key` isn't what's on the keycap.
  LABELS = { "ArrowLeft" => "←", "ArrowRight" => "→", "Escape" => "Esc" }.freeze

  Group = Data.define(:name, :shortcuts)
  Shortcut = Data.define(:keys, :sequence, :does) do
    def labels = keys.map { LABELS.fetch(it, it) }
  end

  def self.id = ID

  def initialize(shortcuts:)
    @shortcuts = shortcuts
  end

  def groups
    @shortcuts.map do |group|
      Group.new(group["group"], group["shortcuts"].map do |shortcut|
        Shortcut.new(shortcut["keys"] || shortcut["sequence"], shortcut.key?("sequence"), shortcut["does"])
      end)
    end
  end
end
