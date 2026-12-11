# Smart Press — ERP Client

Клиентское приложение системы **Smart Press ERP**, построенное на Vue 3 + Vite.

## Требования

- [Bun](https://bun.sh/) >= 1.2.4

## Установка

```bash
bun install
```

## Настройка окружения

Скопируйте файл `.example.env` в `.env` и укажите нужные значения:

```bash
cp .example.env .env
```

| Переменная | Описание | Пример |
|---|---|---|
| `VITE_IS_SERVER` | Флаг серверного режима | `false` |
| `VITE_PATH_TO_SERVER` | URL API-сервера | `http://localhost:5000` |
| `VITE_PATH_TO_FILE_CDN` | URL файлового хранилища (Minio) | `http://localhost:9000/sep-local/` |
| `VITE_MINIO_PACKET_NAME` | Имя бакета Minio (для динамического хоста) | `sep-local` |
| `VITE_LINK_DOCS` | Ссылка на документацию | `https://pksep.github.io/erp_docs` |

> **Важно:** Переменные `VITE_*` подставляются в код на этапе сборки (`vite build`).
> При изменении переменных необходимо пересобрать приложение.

## Выпуски настольного приложения

GitHub Actions запускает `Desktop release` для изменений клиента в запросах на слияние и в `main`. Проверка запускает тесты клиента, собирает пакеты Windows x64, Linux x64 и ARM64, устанавливает их на чистых машинах и открывает окно Smart Press. В запросе на слияние проверенные пакеты доступны как артефакты запуска на семь дней.

В разделе GitHub Releases публикуются версии настольного приложения. После успешных проверок в `main` появляется выпуск `desktop-v0.0.1`, затем `desktop-v0.0.2` и далее. Версия внутри установщика совпадает с номером выпуска. Выпуск получает отметку Latest, когда загружены все установщики, подписи, контрольные суммы `SHA256SUMS` и файл обновлений `latest.json`. Приложение получает этот файл по постоянному адресу `releases/latest/download/latest.json`. Повторный запуск на том же коммите сохраняет номер версии. Для ручного запуска откройте **Actions → Desktop release → Run workflow** и выберите `main`.

Веб-версии фиксируются в Git-тегах `vX.Y.Z`, `package.json` и `CHANGELOG.md`.

По умолчанию настольное приложение подключается к серверу Smart Press по адресу `http://127.0.0.1:3210`. Для другой установки задайте переменную репозитория `DESKTOP_API_URL` перед сборкой. Подпись использует секреты `TAURI_SIGNING_PRIVATE_KEY` и `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`. Открытый ключ для проверки находится в `src-tauri/tauri.conf.json`.

## Разработка

### Обновления приложения

При запуске и затем каждые шесть часов настольное приложение проверяет обновления в фоне. Smart Press скачивает новую версию и проверяет подпись. Когда обновление готово, в шапке появляется синяя кнопка **«Обновить»**. Нажмите её, чтобы посмотреть версию и подтвердить установку. Если выбрать **«Позже»**, кнопка останется доступной.

### Терминал Smart Press (Tauri)

В меню «Остальное» команда «Проверить обновления» сразу проверяет версию. Команда «Открыть папку с логами» открывает локальные текстовые журналы настольного приложения. Текущие записи находятся в `smart-press.log`, предыдущие в файлах от `smart-press.1.log` до `smart-press.9.log`. Время записано в UTC.

Журналы занимают до 100 МБ суммарно. При нехватке места Smart Press удаляет самый старый журнал и повторяет запись. Если место освободить невозможно, приложение продолжает работать и пробует записать следующее сообщение после пятисекундной паузы. События, которые не удалось записать за это время, пропускаются.

Для локальной разработки запустите `bun run tauri:dev`. Правки интерфейса появятся в открытом окне. Сервер интерфейса Tauri использует порт `1420`, веб-версия использует `8080`.

В шапке терминала каждые две секунды обновляются загрузка процессора и занятая память всего устройства. Приложение раз в минуту сохраняет эти замеры в журнал независимо от отрисовки окна.

Если на Raspberry Pi 4 видны полосы или белый экран, откройте один и тот же отчёт в обычном режиме и при запуске `smart-press-client --software-rendering`. Перед каждым запуском закройте текущее окно приложения. Этот параметр включает программную отрисовку Mesa для одного запуска. Время появления полос можно сопоставить с журналом приложения и системным журналом `journalctl -k -b`.

Повторный запуск Smart Press возвращает на экран текущее окно. В установленной Windows-версии кнопка «Установить» обновляет приложение в фоне и автоматически открывает обновлённую версию.

Приложение для Windows и Raspberry Pi запускается с развёрнутым окном. Кнопки справа в шапке сворачивают, разворачивают и закрывают окно. Свободную область шапки можно перетаскивать. После входа колокольчик открывает системные сообщения. Служебная комбинация **Ctrl+Shift+F12** закрывает приложение. Кнопка **«Выключить ПК»** появляется на экране входа только в настольном приложении при доступном механизме выключения и запрашивает подтверждение. В Windows команда передаётся локальной ОС. На Raspberry Pi команда проходит через службу `sp-power`, которая ждёт готовности всех серверных процессов.

Для терминала Raspberry Pi установите обновлённую службу из `sp_server/deploy/raspberry-pi`, предоставьте выделенной учётной записи терминала доступ к её сокету через группу `sp-power` и запустите приложение в сеансе этого пользователя. Установку службы и проверку оборудования описывает `deploy/raspberry-pi/README.md` в серверном репозитории.

Для кассового режима с ограничением доступа к рабочему столу настройте отдельную системную учётную запись. Windows Enterprise, Education и IoT Enterprise поддерживают запуск приложения вместо оболочки Explorer и фильтрацию системных клавиш. Если выбран автоматический перезапуск оболочки, комбинация приложения закроет процесс, а системная политика запустит его снова. Для обслуживания оставьте отдельный вход администратора. [Shell Launcher](https://learn.microsoft.com/en-us/windows/configuration/shell-launcher/) и [Keyboard Filter](https://learn.microsoft.com/en-us/windows/configuration/keyboard-filter/).

На Raspberry Pi OS настройте автозапуск Tauri в отдельном сеансе киоска. Доступность панели рабочего стола и системных комбинаций зависит от конфигурации этого сеанса. [Настройка киоска в Raspberry Pi OS](https://www.raspberrypi.com/tutorials/how-to-use-a-raspberry-pi-in-kiosk-mode/).

### Веб-интерфейс

```bash
bun run start:dev
```

Откроется на `http://localhost:8080`.

## Сборка

### Стандартная сборка (только статика)

```bash
bun run build
```

Результат — папка `build/` со статическими файлами для деплоя через nginx / любой HTTP-сервер.

### Standalone-сборка (бинарник + статика)

Standalone-сборка создаёт исполняемый бинарник со встроенным HTTP-сервером.
Не требует установки Node.js, Bun или каких-либо зависимостей на целевой машине.

#### Только бинарник

```bash
# Для текущей платформы
bun run build:server

# Для Windows x64
bun run build:server:win

# Для Raspberry Pi (Linux ARM64)
bun run build:server:rpi
```

#### Готовый ZIP-архив для раздачи

```bash
# Windows x64
bun run package:win       # → dist/smart-press-windows-x64.zip

# Raspberry Pi (Linux ARM64)
bun run package:rpi        # → dist/smart-press-linux-arm64.zip

# Linux x64
bun run package:linux      # → dist/smart-press-linux-x64.zip
```

## Деплой standalone-сборки

### 1. Распаковать архив

```bash
unzip smart-press-windows-x64.zip -d smart-press
cd smart-press
```

Содержимое после распаковки:

```
smart-press/
├── smart-press-server(.exe)   # Исполняемый файл
└── build/                      # Статика приложения
    ├── index.html
    ├── assets/
    ├── favicon.ico
    └── ...
```

> **Важно:** Папка `build/` должна находиться **рядом** с бинарником.

### 2. Запустить

```bash
# Linux
chmod +x ./smart-press-server
./smart-press-server

# Windows
smart-press-server.exe
```

### 3. Открыть

```
http://localhost:3000
```

### Изменение порта

Порт можно задать через переменную окружения `PORT`:

```bash
# Linux
PORT=8080 ./smart-press-server

# Windows (PowerShell)
$env:PORT=8080; .\smart-press-server.exe

# Windows (CMD)
set PORT=8080 && smart-press-server.exe
```

### Автозапуск на Linux / Raspberry Pi (systemd)

```ini
# /etc/systemd/system/smart-press.service
[Unit]
Description=Smart Press ERP Client
After=network.target

[Service]
Type=simple
ExecStart=/opt/smart-press/smart-press-server
WorkingDirectory=/opt/smart-press
Environment=PORT=3000
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable smart-press
sudo systemctl start smart-press
```

## Линтинг

```bash
bun run lint
bun run prettier
```
