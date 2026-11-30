# The keyboard shortcuts' help (#203): a modal dialog listing the keys, in groups, which ? or the
# footer's button opens (frontend/javascript/shortcuts.js). The list is src/_data/shortcuts.json,
# each shortcut with the `event.key` values that trigger it (`keys`, any of them, or `sequence`,
# one after the other) and what it `does`; the words are under `shortcuts` in the locales.
# test/javascript/shortcuts.test.js checks the list against the code that handles the keys.
class KeyboardShortcuts < Bridgetown::Component
  ID = "shortcuts".freeze

  # How a key is printed, where its `event.key` isn't what's on the keycap. A key held with Ctrl
  # or Cmd (#208) is written `Control+k` or `Meta+k`, and printed as the keycaps read, `Ctrl+K`.
  LABELS = { "ArrowLeft" => "←", "ArrowRight" => "→", "Escape" => "Esc" }.freeze
  MODIFIERS = { "Control" => "Ctrl", "Meta" => "Cmd" }.freeze

  Group = Data.define(:name, :shortcuts)
  Shortcut = Data.define(:keys, :sequence, :does) do
    def labels = keys.map { label(it) }

    private

    def label(key)
      modifier, held = key.split("+", 2)
      return LABELS.fetch(key, key) unless held && MODIFIERS.key?(modifier)

      "#{MODIFIERS[modifier]}+#{held.upcase}"
    end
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
