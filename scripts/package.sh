#!/bin/bash
# Скрипт упаковки приложения в ZIP для раздачи
# Использование: ./scripts/package.sh [win|rpi|linux]

set -e

PLATFORM="${1:-linux}"
APP_NAME="smart-press"
DIST_DIR="dist"

echo "📦 Сборка $APP_NAME для платформы: $PLATFORM"

case "$PLATFORM" in
  win)
    TARGET="--target=bun-windows-x64"
    BINARY="${APP_NAME}-server.exe"
    ARCHIVE="${APP_NAME}-windows-x64.zip"
    ;;
  rpi)
    TARGET="--target=bun-linux-arm64"
    BINARY="${APP_NAME}-server"
    ARCHIVE="${APP_NAME}-linux-arm64.zip"
    ;;
  linux)
    TARGET="--target=bun-linux-x64"
    BINARY="${APP_NAME}-server"
    ARCHIVE="${APP_NAME}-linux-x64.zip"
    ;;
  *)
    echo "❌ Неизвестная платформа: $PLATFORM"
    echo "Использование: $0 [win|rpi|linux]"
    exit 1
    ;;
esac

echo "🔨 Сборка Vite..."
bun run build

echo "⚙️  Компиляция бинарника ($PLATFORM)..."
bun build --compile $TARGET ./server.ts --outfile "$BINARY"

# 3. Упаковываем в ZIP
mkdir -p "$DIST_DIR"
rm -f "$DIST_DIR/$ARCHIVE"

echo "📁 Упаковка в $DIST_DIR/$ARCHIVE..."
zip -r "$DIST_DIR/$ARCHIVE" "$BINARY" build/

# 4. Убираем бинарник из корня
rm -f "$BINARY"

SIZE=$(du -h "$DIST_DIR/$ARCHIVE" | cut -f1)
echo ""
echo "✅ Готово! $DIST_DIR/$ARCHIVE ($SIZE)"
echo ""
echo "📋 Инструкция:"
echo "   1. Распаковать архив"
echo "   2. Запустить: ./$BINARY"
echo "   3. Открыть: http://localhost:3000"
