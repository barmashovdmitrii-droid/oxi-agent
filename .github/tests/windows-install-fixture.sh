#!/bin/bash
set -euo pipefail
[[ "$WSL_DISTRO_NAME" == Oxi-CI && "$(id -u)" == 0 ]]
account=oxici
home_dir="/home/$account"
instance="$home_dir/.oxi/instances/default"
case "$1" in
  init)
    useradd --create-home --shell /bin/bash "$account"
    printf '%s ALL=(root) NOPASSWD: /usr/bin/apt-get, /usr/bin/loginctl\n' "$account" > /etc/sudoers.d/oxi-ci
    chmod 440 /etc/sudoers.d/oxi-ci
    runuser -u "$account" -- mkdir -p "$home_dir/.local/bin"
    # The verified upstream installer requires a login for --no-start.
    # Simulate only that query; a prompt or any model invocation must fail.
    cat > "$home_dir/.local/bin/codex" <<'STUB'
#!/bin/sh
[ "$#" -eq 2 ] && [ "$1" = login ] && [ "$2" = status ]
STUB
    chmod 755 "$home_dir/.local/bin/codex"
    ;;
  prepared)
    test -f "$home_dir/.oxi/app/oxi-agent/dist/service.js"
    test -x "$home_dir/.local/bin/oxi"
    grep -Fxq 'OXI_CODEX_MODEL=gpt-6.2-sol' "$instance/.env"
    grep -Fxq 'OXI_CODEX_REASONING_EFFORT=xhigh' "$instance/.env"
    unit="$home_dir/.config/systemd/user/oxi-default.service"
    app="$home_dir/.oxi/app/oxi-agent"
    node_binary="$(python3 - "$unit" <<'PYUNIT'
import shlex, sys
with open(sys.argv[1]) as unit:
    command = next(line.removeprefix("ExecStart=") for line in unit if line.startswith("ExecStart="))
print(shlex.split(command)[0].removeprefix(":"))
PYUNIT
)"
    runuser -u "$account" -- "$node_binary" --input-type=commonjs - "$app" <<'NODE'
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const path = require('node:path');
const app = process.argv[2];
const oldDriver = require(path.join(app, 'package.json')).version.startsWith('2.6.');
assert.equal(process.versions.node.split('.')[0], oldDriver ? '22' : '26');
for (const origin of ['package.json', 'agent/runner/package.json']) {
  const load = createRequire(path.join(app, origin));
  const db = new (load('better-sqlite3'))(':memory:');
  assert.equal(db.prepare('SELECT 1').pluck().get(), 1);
  db.close();
}
NODE
    touch "$instance/windows-install-test"
    ;;
  removed)
    test ! -e "$home_dir/.oxi/app/oxi-agent"
    test ! -e "$home_dir/.local/bin/oxi"
    test ! -e "$home_dir/.config/systemd/user/oxi-default.service"
    test -f "$instance/.env" && test -f "$instance/windows-install-test"
    ;;
  *) exit 2 ;;
esac
