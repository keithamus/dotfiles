# Dotfiles

> These are my dotfiles. There are many like it but these are mine.

Managed with [mise dotfiles]. `mise.toml` declares dotfiles, packages, login
shell and a bootstrap task.

This needs mise 2026.11.14 or newer. `mise/config.toml` is the global mise
config (tools), linked into `~/.config/mise/config.toml`. fish activates mise
first, from `fish/conf.d/00-mise.fish`, so tools it installs are on PATH for the
rest of the shell startup.

`mise.arch.toml` holds packages and system setup for Arch Linux: files under
`/etc`, system services and systemd user units.

`mise.macos.toml` holds packages and system setup for Macs: Homebrew formulae
and casks, and LaunchAgents for the same scheduled jobs and daemons.

Each of these two files loads only when its environment (`arch` or `macos`) is
selected, so other hosts skip it.

## New machine

```sh
curl https://mise.run | sh
git clone https://github.com/keithamus/dotfiles ~/Code/dotfiles
cd ~/Code/dotfiles
mise trust
echo 'env = ["arch"]' > .miserc.local.toml  # "arch" or "macos"; skip on other hosts
mise bootstrap --dry-run
mise bootstrap
```

Personal git settings live in `~/.gitconfig`, which git reads after the shared
`~/.config/git/config`. Use `--file` so `git config --global` does not write into
this repo:

```sh
git config --file ~/.gitconfig user.name "Your Name"
git config --file ~/.gitconfig user.email "you@example.com"

# fish `gpk` pushes to the remote with this name (e.g. from `hub fork`)
git config --file ~/.gitconfig github.user your-github-login  

# once a signing key is set up
git config --file ~/.gitconfig commit.gpgsign true 
```

## Day to day

- `mise dot apply` after changing `[dotfiles]` entries or templates.
- `mise dot status` to check for drift.
- `mise bootstrap packages status` to compare declared packages with the machine.

[mise dotfiles]: https://mise.jdx.dev/dotfiles.html
