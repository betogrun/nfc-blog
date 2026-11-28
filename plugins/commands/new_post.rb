require "shellwords"

# `bin/bt new_post "Post title"` creates src/_posts/YYYY-MM-DD-<slug>.md as a draft and,
# from a terminal, opens it in $EDITOR. Registered with the CLI in config/custom_commands.rb.
module Commands
  class NewPost < Bridgetown::Command
    class PostExists < StandardError; end

    POSTS_DIR = "src/_posts".freeze

    self.description = "Create a draft post in #{POSTS_DIR}"

    one :title, "The post title (quote it)", required: true

    # The slug becomes the permanent URL (/posts/<slug>): lowercase ASCII letters, digits
    # and single hyphens. It is a starting point; rename the file before publishing for a
    # shorter slug. Apostrophes are dropped so "what's" reads "whats", not "what-s".
    def self.slug(title)
      Bridgetown::Utils.slugify(title.delete("'’"), mode: "latin")
    end

    # The command that opens a new draft: $EDITOR, which may carry flags ("code --wait"), and
    # only from a terminal, so scripts never wait on an editor.
    def self.editor_command(path, env: ENV, tty: $stdin.tty?)
      editor = Shellwords.split(env.fetch("EDITOR", ""))
      [*editor, path] if tty && editor.any?
    end

    def call
      File.open(path, File::WRONLY | File::CREAT | File::EXCL) { it.write(front_matter) }
      Bridgetown.logger.info "New post:", path
      open_in_editor
      path
    rescue Errno::EEXIST
      raise PostExists, "#{path} already exists"
    end

    private

    def path = File.join(POSTS_DIR, "#{Date.today.iso8601}-#{self.class.slug(title)}.md")

    def open_in_editor = self.class.editor_command(path)&.then { system(*it) }

    # Same fields and quoting as the existing posts; the date comes from the file name.
    # A JSON string is a valid double-quoted YAML scalar, so any title is escaped safely.
    def front_matter
      <<~YAML
        ---
        layout: post
        title: #{title.to_json}
        description: ""
        tags: []
        published: false
        ---

      YAML
    end
  end
end
