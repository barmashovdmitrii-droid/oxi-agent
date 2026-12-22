# Install Oxi on Windows 11 x64

English · [Русский](WINDOWS.md)

Oxi runs in Ubuntu 24.04 on the Windows Subsystem for Linux (WSL 2). You talk to it in Telegram. When you sign in to Windows, Task Scheduler starts Ubuntu and a systemd user service starts the bot. Your PC needs an internet connection and hardware virtualization enabled.

Before preparing Windows, check [Releases](https://github.com/barmashovdmitrii-droid/oxi-agent/releases) for both `oxi-windows-x64.zip` and `oxi-windows-x64.zip.sha256` in the same release. Source archives are not installers. If either file or a trusted SHA-256 value for this ZIP is missing, wait for a complete release.

## 1. Prepare Windows

If this is your first WSL installation, open **PowerShell as administrator** and run this command.

```powershell
wsl --install --no-distribution
```

Restart Windows and apply any pending updates. For the remaining steps, open a regular **64-bit PowerShell** window under the Windows account you will use with Oxi.

If you already use WSL, run `wsl --version` and `wsl --list --verbose`. The installer creates a distribution named `Oxi` and needs a version of WSL that supports `--name`. Use `wsl --update` if needed. [Microsoft’s WSL installation guide](https://learn.microsoft.com/windows/wsl/install)

## 2. Download and run the installer

Save the two files to a new empty folder and open PowerShell in that folder. At the prompt, paste the 64-character SHA-256 value for this ZIP confirmed separately by the publisher. Do not use a checksum for another version. The commands compare this value with the companion file and the actual archive before extracting it. Oxi runs on Linux Node.js 26 LTS inside Ubuntu. New installations use `gpt-6.2-sol` with `xhigh` reasoning.

**If you don’t have a Telegram bot token yet**, add `-Mode Prepare` to the end of the `powershell.exe` line before running the block. Keep the closing brace.

```powershell
& {
    $ErrorActionPreference = 'Stop'
    $archive = 'oxi-windows-x64.zip'
    $zip = (Resolve-Path -LiteralPath $archive).Path
    $checksum = (Get-Content -LiteralPath "$zip.sha256" -Raw).Trim()
    $expected = (Read-Host 'Trusted SHA-256 for this Windows ZIP').Trim()
    if ($expected -notmatch '^[0-9a-f]{64}$' -or
        $checksum -ne "$expected  $archive" -or
        (Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne $expected) {
        throw 'Windows installer SHA-256 mismatch'
    }
    $dir = Join-Path $env:LOCALAPPDATA 'Oxi\windows-setup'
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
    Expand-Archive -LiteralPath $zip -DestinationPath $dir -Force
    Set-Location -LiteralPath $dir
    Unblock-File -LiteralPath .\install.ps1
    powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\install.ps1
}
```

**Using an existing Ubuntu installation.** To reuse an Ubuntu 24.04 distribution running under WSL 2, append `-Distribution Ubuntu-24.04` to the installer command. To select a specific Linux account, also pass `-LinuxUser yourname`. Use the registered distribution name and a regular Linux user. Pass the same options on later runs so the installer finds that instance again.

**First run.** By default, the installer creates a separate Ubuntu distribution named `Oxi`. Choose a Linux username and password when prompted. Once you see the Ubuntu shell prompt, type `exit` so setup can continue. Use the Linux password when `sudo` asks to install packages. Oxi and its Windows logon task run with standard user privileges.

The installer checks Bubblewrap and systemd, installs missing dependencies and prompts you to sign in to Codex **inside Ubuntu**. Open the displayed sign-in URL in your Windows browser. For a new Telegram bot, send `/newbot` to BotFather. Enter the token at the installer’s hidden prompt. Oxi checks it with Telegram before starting the service. [BotFather on Telegram](https://t.me/BotFather)

**Prepare now and activate later.** After you sign in to Codex, `Prepare` builds the application and leaves the bot stopped. Once you have a token, return to the same installer directory and run `Activate`.

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\install.ps1 -Mode Prepare
# Later, from the same directory
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\install.ps1 -Mode Activate
```

## 3. Link your private Telegram chat and test a reply

Send `/chatid` to your bot **in a private chat**. Then open Ubuntu from PowerShell.

```powershell
wsl -d Oxi --cd '~'
```

If you selected another distribution or Linux user, use that name with `wsl -d` and that account with `-u`. Run the commands below **inside Ubuntu**, replacing `tg:123456789` with the complete `tg:` identifier from the bot’s reply. If a different owner is already registered, Oxi stops the registration.

```bash
export PATH="$HOME/.local/bin:$PATH"
oxi owner init tg:123456789
oxi restart
oxi doctor
```

Look for `overall: ready`. In your linked owner chat, `/engine` shows the configured model and reasoning effort. Send `/ping` to check Telegram connectivity, then ask an ordinary question to test a Codex-backed reply. To check automatic startup, restart Windows, sign in to the same account and send both messages again with the Ubuntu terminal closed. The PC must be awake to reply.

## Check status, update or uninstall

Run the status check from PowerShell.

```powershell
Set-Location (Join-Path $env:LOCALAPPDATA 'Oxi\windows-setup')
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\install.ps1 -Mode Status
```

The report shows the Windows logon task, the WSL distribution and user, the status of `oxi-default.service` and the output of `oxi doctor`. Inside Ubuntu, `oxi logs` shows the service journal. The logon task keeps WSL running after you close the terminal and also works on battery power. Setup enables `loginctl enable-linger` for the selected Linux user. [Using systemd with WSL](https://learn.microsoft.com/windows/wsl/systemd)

Application code lives in `~/.oxi/app/oxi-agent`. Settings, owner registration and chat history live in `~/.oxi/instances/default`. Before updating, run `systemctl --user stop oxi-default` in Ubuntu and make a private backup of the instance directory. Follow the Ubuntu update instructions to download and verify the installer for your chosen release. It builds the new version in a separate directory. A normal update preserves the settings and the Windows logon task. [Ubuntu update instructions](INSTALL.md#common-operations)

To uninstall, run this command in PowerShell from the installer directory. It removes the application, the service and the Windows logon task. It preserves Ubuntu and your instance directory.

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\install.ps1 -Mode Uninstall
```

## Troubleshooting

- **`HCS_E_SERVICE_NOT_AVAILABLE` or missing `vmcompute`.** Apply pending Windows updates and restart. Check `Get-Service vmcompute` and verify that hardware virtualization is enabled. Run `wsl -d Oxi --exec /bin/true` to confirm Ubuntu can actually boot, then rerun setup. [Microsoft’s WSL troubleshooting guide](https://learn.microsoft.com/windows/wsl/troubleshooting)
- **WSL cannot download Ubuntu.** Download the Ubuntu 24.04 amd64 `.wsl` image and `SHA256SUMS` from the same official Ubuntu release. Compare the result of `Get-FileHash -Algorithm SHA256` for the image with the entry for its exact filename. If they match, run `wsl --install --from-file "C:\path\ubuntu.wsl" --name Oxi --version 2 --no-launch` with the actual image path. Open `wsl -d Oxi`, create your user and type `exit`. The installer will reuse this distribution. [Ubuntu’s WSL installation guide](https://ubuntu.com/wsl/docs/latest/howto/install-ubuntu-wsl2/)
- **systemd is unavailable.** In the selected Ubuntu distribution, run `cat /proc/1/comm`. If the output differs from `systemd`, set `systemd=true` under `[boot]` in `/etc/wsl.conf`, preserving the other settings. Save your work in that distribution, run `wsl --terminate Oxi` in PowerShell and rerun setup. [Configure systemd in WSL](https://learn.microsoft.com/windows/wsl/systemd)
- **Codex or Telegram is not ready.** Run `codex login status` in Ubuntu as the Linux user that runs Oxi. For an instance prepared without a token, run the installer with `-Mode Activate` in PowerShell. After linking the owner chat, run `oxi doctor` and send the bot an ordinary question.
- **The Bubblewrap check fails.** Check that Ubuntu has the `bubblewrap` package installed and that its user namespace policy allows Bubblewrap to run. The sandbox check must pass before installation can continue.

## Voice messages and the Windows desktop

Install `ffmpeg` and `python3` in Ubuntu. The standard installation downloads Oksana, the local Russian voice used for spoken Telegram replies. The 92 MB model, CPU runtime and pronunciation dictionaries are downloaded once. Synthesis then runs entirely inside WSL. For incoming voice messages the standard service installation also downloads GigaAM (about 550 MiB).

To add Oksana to an existing installation, run these commands in Ubuntu.

```bash
cd "$HOME/.oxi/app/oxi-agent"
python3 scripts/install-oksana.py
python3 scripts/install-oksana.py --check
```

Set `TTS_PROVIDER=silero` in the instance’s `.env`, run `oxi restart` and ask Oxi for a voice reply in Telegram. To add local transcription to an existing instance, run `python3 scripts/install-gigaam.py` from the same directory.

Windows screenshots, mouse clicks and keyboard input were tested in a separate prototype. The public installer uses Oxi’s standard sandbox.
