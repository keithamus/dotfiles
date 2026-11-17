return {
  -- theme

  {
    "projekt0n/github-nvim-theme",
    lazy = false,
    priority = 1000,
    config = function(_, opts)
      vim.opt.background = "dark"
      -- opts.theme_style = vim.o.background
      require("github-theme").setup(opts)

      vim.cmd([[highlight link NonText LineNr]])
      vim.cmd([[highlight link Whitespace LineNr]])
    end,
  },

  -- Configure LazyVim to load gruvbox
  {
    "LazyVim/LazyVim",
    opts = {
      colorscheme = "github_dark_dimmed",
    },
  },
}
