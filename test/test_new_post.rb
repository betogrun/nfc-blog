require "minitest_helper"
require "tmpdir"
require_relative "../config/custom_commands"

class TestNewPost < Minitest::Test
  # Without $EDITOR the command never opens an editor, so running the tests from a
  # terminal doesn't stop at one.
  def setup
    @root = Dir.mktmpdir
    FileUtils.mkdir_p File.join(@root, "src/_posts")
    @editor = ENV.delete("EDITOR")
  end

  def teardown
    FileUtils.rm_rf @root
    ENV["EDITOR"] = @editor
  end

  # The command returns a path relative to the project root; expand it inside the
  # temp dir so assertions never touch the real src/_posts.
  def new_post(*)
    Dir.chdir(@root) { File.expand_path(Commands::NewPost[*].call) }
  end

  def front_matter(path)
    YAML.safe_load(File.read(path)[/\A---\n(.*?)\n---\n/m, 1])
  end

  def test_is_registered_as_new_post
    command = Bridgetown::Commands::Application.parse(["new_post", "Hello World"]).command

    assert_instance_of Commands::NewPost, command
    assert_equal "Hello World", command.title
  end

  def test_creates_a_dated_post_named_after_the_title
    new_post "Hello World"

    assert_path_exists File.join(@root, "src/_posts/#{Date.today.iso8601}-hello-world.md")
  end

  def test_starts_as_a_draft_with_the_front_matter_posts_use
    path = new_post("Hello World")

    assert_equal(
      { "layout" => "post", "title" => "Hello World", "description" => "", "tags" => [], "published" => false },
      front_matter(path)
    )
  end

  def test_keeps_titles_with_yaml_syntax_intact
    title = %(asdf: "No version set" for #bundle)

    assert_equal title, front_matter(new_post(title))["title"]
  end

  def test_refuses_to_overwrite_an_existing_post
    path = new_post("Hello World")
    File.write(path, "my draft")

    assert_raises(Commands::NewPost::PostExists) { new_post "Hello World" }
    assert_equal "my draft", File.read(path)
  end

  def test_slugs_are_url_safe
    slug = Commands::NewPost.slug("Ruby 4.0: what's new in Pattern Matching?")

    assert_match(/\A[a-z0-9]+(-[a-z0-9]+)*\z/, slug)
  end

  def test_slugs_drop_apostrophes_and_accents
    assert_equal "configuracao-do-rails-whats-new", Commands::NewPost.slug("Configuração do Rails: what’s new")
  end

  def test_opens_the_draft_in_the_editor_from_a_terminal
    assert_equal %w[nvim src/_posts/draft.md],
                 Commands::NewPost.editor_command("src/_posts/draft.md", env: { "EDITOR" => "nvim" }, tty: true)
  end

  def test_keeps_the_flags_in_the_editor_variable
    assert_equal ["code", "--wait", "src/_posts/draft.md"],
                 Commands::NewPost.editor_command("src/_posts/draft.md", env: { "EDITOR" => "code --wait" }, tty: true)
  end

  def test_opens_no_editor_outside_a_terminal
    assert_nil Commands::NewPost.editor_command("src/_posts/draft.md", env: { "EDITOR" => "nvim" }, tty: false)
  end

  def test_opens_no_editor_without_one_set
    assert_nil Commands::NewPost.editor_command("src/_posts/draft.md", env: {}, tty: true)
    assert_nil Commands::NewPost.editor_command("src/_posts/draft.md", env: { "EDITOR" => " " }, tty: true)
  end
end
