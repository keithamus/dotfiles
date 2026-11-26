gpg-agent -q
if test $status -ne 0
    gpg-agent --daemon >/dev/null 2>/dev/null
end
set -xg GPG_TTY (tty)
set -l op_sock ~/.1password/agent.sock
test (uname) = Darwin; and set op_sock ~/Library/Group\ Containers/2BUA8C4S2C.com.1password/t/agent.sock
test -d (path dirname $op_sock); and set -xg SSH_AUTH_SOCK $op_sock
gpg-connect-agent updatestartuptty /bye >/dev/null
gpgconf --launch gpg-agent
