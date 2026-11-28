-- img-clip.nvim settings for this repo (https://github.com/HakonHarnes/img-clip.nvim), found by
-- the plugin from any file below this directory. An image pasted into a post goes to
-- src/images/<slug>/ and is inserted as ![alt](/images/<slug>/<file>.png){: .zooming}.
-- Other files keep the plugin's defaults.
local root = vim.fn.fnamemodify(debug.getinfo(1, "S").source:sub(2), ":p:h")

-- src/_posts/2026-11-28-my-post.md and its translation, 2026-11-28-my-post.pt.md, give "my-post".
local function post_slug()
  if vim.fn.expand("%:p:h") ~= root .. "/src/_posts" then
    return nil
  end
  local slug = vim.fn.expand("%:t"):match("^%d%d%d%d%-%d%d%-%d%d%-(.+)%.md$")
  return slug and slug:gsub("%.pt$", "")
end

return {
  custom = {
    {
      trigger = function()
        return post_slug() ~= nil
      end,
      dir_path = function()
        return root .. "/src/images/" .. post_slug()
      end,
      template = function()
        return "![$CURSOR](/images/" .. post_slug() .. "/$FILE_NAME){: .zooming}"
      end,
      prompt_for_file_name = true,
    },
  },
}
