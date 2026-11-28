# A post's "updated on" date (#162): the optional `updated: YYYY-MM-DD` in its front matter,
# set when its content really changes. A translation has its own. Only a date later than the
# post's own counts; test/test_updated_date.rb rejects one that is not a date or comes before.
module PostUpdated
  # The date to show, or nil.
  def self.date(post)
    updated = post.data["updated"]
    updated if updated.instance_of?(Date) && updated > post.date.to_date
  end

  # When the post last changed: its updated date, otherwise its publication date.
  def self.time(post) = date(post)&.to_time || post.date

  # What is wrong with a post's `updated`, or nil when nothing is.
  def self.problem(updated, published)
    return if updated.nil?
    return "is not a date (YYYY-MM-DD): #{updated.inspect}" unless updated.instance_of?(Date)

    "comes before the post date (#{published})" if updated < published
  end
end
