# Установка Окси на Windows 11 x64

[English](WINDOWS.en.md) · Русский

Окси работает в Ubuntu 24.04 под WSL 2. Вы общаетесь с ней в Telegram. После входа в Windows Планировщик запускает Ubuntu, а пользовательская служба systemd поднимает бота. Ноутбуку нужны интернет и включённая виртуализация.

Прежде чем настраивать Windows, откройте [список выпусков](https://github.com/barmashovdmitrii-droid/oxi-agent/releases). Нужны файлы `oxi-windows-x64.zip` и `oxi-windows-x64.zip.sha256` из одного выпуска. Архивы исходного кода для установки не подходят. Если отсутствует хотя бы один из файлов или нет подтверждённой контрольной суммы ZIP, дождитесь полного выпуска.

## 1. Подготовьте Windows

Если устанавливаете WSL впервые, выполните команду в **PowerShell от имени администратора**.

```powershell
wsl --install --no-distribution
```

Перезагрузите Windows с применением ожидающих обновлений. Все следующие шаги выполняйте в обычном **64-разрядном PowerShell** под своей учётной записью. Если WSL уже используется, проверьте `wsl --version` и `wsl --list --verbose`. Для отдельного дистрибутива с именем `Oxi` нужен современный WSL с поддержкой `--name`. Обновить WSL можно командой `wsl --update`. [Инструкция Microsoft](https://learn.microsoft.com/windows/wsl/install)

## 2. Скачайте и запустите установщик

Скачайте оба файла в новую пустую папку и откройте в ней PowerShell. Когда появится запрос, вставьте 64 знака SHA-256 этого архива, которые отдельно подтвердил издатель. Не используйте значение другой версии. Перед распаковкой команды сверят его с файлом контрольной суммы и самим архивом. Окси работает на Node.js 26 LTS внутри Ubuntu. Новая установка использует модель `gpt-6.2-sol` с уровнем рассуждения `xhigh`.

**Если токена пока нет**, перед запуском добавьте `-Mode Prepare` в конец строки `powershell.exe`. Закрывающую скобку оставьте на месте.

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

При первом запуске создаётся отдельная Ubuntu с именем `Oxi`. Выберите обычное имя пользователя Linux и пароль. Когда увидите приглашение Ubuntu, введите `exit`, чтобы установщик продолжил. Пароль Linux понадобится для установки пакетов через `sudo`. Окси и задача входа работают с обычными правами.

Установщик проверяет Bubblewrap и systemd, устанавливает недостающие зависимости и предлагает войти в Codex **внутри Ubuntu**. Откройте показанную ссылку в браузере Windows. Создайте бота командой `/newbot` в BotFather и введите токен в скрытое поле установщика. Перед запуском Окси проверит токен через Telegram. [BotFather](https://t.me/BotFather)

Если хотите использовать уже подготовленную Ubuntu 24.04 под WSL 2, добавьте к команде запуска `-Distribution Ubuntu-24.04`; для выбора существующей обычной учётной записи добавьте `-LinuxUser имя`. Используйте эти же параметры при дальнейших запусках. Повторный запуск обнаруживает зарегистрированный дистрибутив.

**Если токена пока нет**, вместо последней команды в блоке выше выполните первую команду ниже. Она соберёт приложение после входа в Codex и оставит бота остановленным. Когда получите токен, вернитесь в этот же каталог для активации.

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\install.ps1 -Mode Prepare
# Позже, из того же каталога
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\install.ps1 -Mode Activate
```

## 3. Привяжите личный чат и проверьте ответ

Отправьте боту `/chatid` **в личном чате**. Чтобы привязать этот чат, сначала откройте Ubuntu из PowerShell.

```powershell
wsl -d Oxi --cd '~'
```

В Ubuntu выполните команды ниже. Замените пример на полный идентификатор из ответа бота. При конфликте с уже привязанным владельцем команда остановится.

```bash
export PATH="$HOME/.local/bin:$PATH"
oxi owner init tg:123456789
oxi restart
oxi doctor
```

Ожидаемый результат — `overall: ready`. В привязанном чате команда `/engine` показывает модель и уровень рассуждения. Отправьте `/ping`, затем обычный вопрос. Первый ответ проверяет связь с Telegram, второй — также вход в Codex. Перезагрузите Windows, войдите под той же учётной записью и повторите обе проверки без открытого окна Ubuntu. Пока ноутбук спит, бот не отвечает.

## Состояние, обновление и удаление

Состояние установки можно посмотреть в PowerShell.

```powershell
Set-Location (Join-Path $env:LOCALAPPDATA 'Oxi\windows-setup')
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\install.ps1 -Mode Status
```

Вы увидите состояние задачи Планировщика, дистрибутив и пользователя WSL, состояние `oxi-default.service` и результат `oxi doctor`. В Ubuntu команда `oxi logs` показывает журнал службы. Задача входа удерживает WSL открытым после закрытия терминала и действует также при питании от батареи. Установка включает `loginctl enable-linger` только для выбранного Linux-пользователя. [systemd в WSL](https://learn.microsoft.com/windows/wsl/systemd)

Код находится в `~/.oxi/app/oxi-agent`, настройки, привязка владельца и история — в `~/.oxi/instances/default`. Перед обновлением остановите службу командой `systemctl --user stop oxi-default` и сохраните приватную копию каталога экземпляра. Для обновления используйте проверенный установщик нужного релиза по [инструкции для Ubuntu](INSTALL.md#common-operations). Он сначала собирает версию отдельно. При обычном обновлении сохраняются настройки и задача входа в Windows.

Режим `Uninstall` удаляет приложение, службу и задачу входа. Ubuntu и каталог экземпляра сохраняются.

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\install.ps1 -Mode Uninstall
```

## Если установка остановилась

- **`HCS_E_SERVICE_NOT_AVAILABLE` или отсутствует `vmcompute`.** Примените ожидающие обновления Windows и перезагрузитесь. Проверьте `Get-Service vmcompute`, виртуализацию и реальный запуск `wsl -d Oxi --exec /bin/true`. Затем повторите установку. [Диагностика WSL](https://learn.microsoft.com/windows/wsl/troubleshooting)
- **Ubuntu не скачивается через WSL.** Возьмите образ Ubuntu 24.04 amd64 `.wsl` и его `SHA256SUMS` из одного официального выпуска Ubuntu. Сравните `Get-FileHash -Algorithm SHA256` с записью для точного имени файла. После совпадения выполните `wsl --install --from-file "C:\path\ubuntu.wsl" --name Oxi --version 2 --no-launch`, откройте `wsl -d Oxi`, создайте пользователя и введите `exit`. Установщик переиспользует этот дистрибутив. [Образы и установка Ubuntu для WSL](https://ubuntu.com/wsl/docs/latest/howto/install-ubuntu-wsl2/)
- **Ошибка systemd.** В выбранной Ubuntu проверьте `cat /proc/1/comm`. Если вывод отличается от `systemd`, сохраните существующие параметры `/etc/wsl.conf` и задайте `systemd=true` в секции `[boot]`. Закройте работу в этой Ubuntu и выполните из PowerShell `wsl --terminate Oxi`. Повторите установку. [Настройка systemd](https://learn.microsoft.com/windows/wsl/systemd)
- **Codex или Telegram не готовы.** Проверьте `codex login status` в Ubuntu под пользователем службы. Для экземпляра, подготовленного без токена, используйте `-Mode Activate`. После привязки владельца проверьте `oxi doctor` и ответ на обычный вопрос.
- **Проверка Bubblewrap завершилась ошибкой.** Проверьте установку пакета `bubblewrap` и политику пространств имён пользователя в Ubuntu. До успешной проверки установка останавливается.

## Голос и рабочий стол

Установите в Ubuntu `ffmpeg` и `python3`. При обычной установке Окси загружает Оксану — локальный русский голос для ответов в Telegram. Модель размером 92 МБ, среда выполнения и словари произношения скачиваются один раз. Затем озвучка работает целиком внутри WSL. Для распознавания входящих голосовых при установке службы также загружается GigaAM (около 550 МиБ).

Чтобы добавить Оксану в существующую установку, выполните в Ubuntu следующие команды.

```bash
cd "$HOME/.oxi/app/oxi-agent"
python3 scripts/install-oksana.py
python3 scripts/install-oksana.py --check
```

Укажите `TTS_PROVIDER=silero` в файле `.env` экземпляра, выполните `oxi restart` и попросите Окси ответить голосом в Telegram. Чтобы добавить распознавание входящих голосовых, выполните `python3 scripts/install-gigaam.py` из того же каталога.

Снимки экрана, клики и ввод с клавиатуры на рабочем столе Windows проверялись в отдельном прототипе. Публичный установщик сохраняет стандартную изоляцию Окси.
