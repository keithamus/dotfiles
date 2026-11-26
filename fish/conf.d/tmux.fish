if test $TERM != "screen"; and test "$TMUX" = ""; and test -t 0; and test "$TERM_PROGRAM" != "vscode"; and not set -q HC_TERMINAL_SOCKET
  tmux -u attach || tmux -u
end
