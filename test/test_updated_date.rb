require "minitest_helper"
require_relative "../plugins/post_updated"

# A post's "updated on" date (#162): the optional `updated: YYYY-MM-DD` in its front matter.
class TestPostUpdated < Minitest::Test
  Post = Data.define(:data, :date)
  PUBLISHED = Time.new(2024, 9, 1)

  def post(updated) = Post.new({ "updated" => updated }, PUBLISHED)

  def test_takes_a_date_later_than_the_post_date
    assert_equal Date.new(2026, 11, 28), PostUpdated.date(post(Date.new(2026, 11, 28)))
  end

  def test_ignores_a_missing_date_or_one_not_later_than_the_post_date
    assert_nil PostUpdated.date(post(nil))
    assert_nil PostUpdated.date(post(Date.new(2024, 9, 1)))
    assert_nil PostUpdated.date(post(Date.new(2024, 8, 31)))
  end

  def test_ignores_what_is_not_a_date
    assert_nil PostUpdated.date(post("2026-11-28"))
    assert_nil PostUpdated.date(post(Time.new(2026, 11, 28, 10)))
  end

  def test_gives_the_time_the_post_last_changed
    assert_equal Time.new(2026, 11, 28), PostUpdated.time(post(Date.new(2026, 11, 28)))
    assert_equal PUBLISHED, PostUpdated.time(post(nil))
  end

  def test_finds_no_problem_with_a_missing_date_or_one_on_or_after_the_post_date
    assert_nil PostUpdated.problem(nil, PUBLISHED.to_date)
    assert_nil PostUpdated.problem(Date.new(2024, 9, 1), PUBLISHED.to_date)
    assert_nil PostUpdated.problem(Date.new(2026, 11, 28), PUBLISHED.to_date)
  end

  def test_rejects_what_is_not_a_date
    assert_match(/not a date/, PostUpdated.problem("28/11/2026", PUBLISHED.to_date))
    assert_match(/not a date/, PostUpdated.problem(Time.new(2026, 11, 28, 10), PUBLISHED.to_date))
  end

  def test_rejects_a_date_before_the_post_date
    assert_match(/before/, PostUpdated.problem(Date.new(2024, 8, 31), PUBLISHED.to_date))
  end
end

# Every post's `updated`, translations included, read from its front matter.
class TestPostUpdatedFrontMatter < Minitest::Test
  def test_every_updated_is_a_date_on_or_after_its_post_date
    problems = Dir[File.expand_path("../src/_posts/*.md", __dir__)].filter_map do |path|
      problem = problem(File.basename(path), Bridgetown::YAMLParser.load(File.read(path)[/\A---\n(.*?)\n---/m, 1]))
      "#{File.basename(path)}: updated #{problem}" if problem
    end

    assert_empty problems
  end

  # A post's date is in its file name, unless its front matter sets one.
  def problem(name, data)
    PostUpdated.problem(data["updated"], data["date"]&.to_date || Date.parse(name[0, 10]))
  end
end

# What a post without `updated` shows: nothing new.
class TestPostUpdatedPage < Bridgetown::Test
  GEMS = "/posts/publishing-ruby-gems-with-github-actions".freeze

  it "adds no updated date to a post without one" do
    response = get GEMS
    html response

    assert_predicate response, :ok?
    assert_nil document.query_selector(".article-meta-updated")
    assert_empty document.query_selector_all("meta[property='article:modified_time']")
  end

  it "gives a feed entry without one its publication date as updated" do
    html get "/feed.xml"

    dates = document.query_selector_all("entry").map { [it.at_css("published").text, it.at_css("updated").text] }

    refute_empty dates
    assert_equal(dates.map(&:first), dates.map(&:last))
  end
end
