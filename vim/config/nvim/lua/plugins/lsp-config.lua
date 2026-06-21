return {
  {
    "neovim/nvim-lspconfig",
    enabled = true,
    opts = function(_, opts)
      local lspconfig = require("lspconfig")
      local configs = require("lspconfig.configs")
      local util = require("lspconfig.util")

      if not configs.cooklang then
        configs.cooklang = {
          default_config = {
            cmd = { "cook", "lsp" },
            filetypes = { "cook" },
            root_dir = util.root_pattern("db", "config", ".git"),
            settings = {},
          },
        }
      end

      opts.servers = opts.servers or {}
      opts.servers.cooklang = opts.servers.cooklang or {}
      opts.setup = opts.setup or {}

      opts.setup.rust_analyzer = function()
        return true
      end

      opts.setup.cssls = function()
        lspconfig.cssls.setup({ autostart = false })
        return true
      end

      lspconfig.cooklang.setup({})
    end,
  },
}
