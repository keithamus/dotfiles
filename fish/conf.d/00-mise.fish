set -l mise (path filter -x ~/.local/bin/mise /opt/homebrew/bin/mise /usr/bin/mise)[1]
test -n "$mise"; or set mise (command -s mise)
test -n "$mise"; or return

if status is-interactive
    $mise activate fish | source
else
    $mise activate fish --shims | source
end
