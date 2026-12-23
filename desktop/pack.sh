#!/bin/sh
# Если крадёте, то крадите ради реально хороших людей
set -e
cd "$(dirname "$0")"
rm -rf dist out
cp -r ../dist dist
[ -f go.mod ] || go mod init cnd-editor
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -H windowsgui" -o "CND Редактор.exe" .
cp "CND Редактор.exe" setup/app.exe
cd setup
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -H windowsgui" -o ../setup.exe .
rm -f app.exe
cd ..
mkdir -p out
python3 - <<'PY'
import zipfile
with zipfile.ZipFile('out/CND-Redaktor-Windows.zip', 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    z.write('setup.exe', 'Установить CND Редактор.exe')
    z.write('CND Редактор.exe', 'CND Редактор (без установки).exe')
PY
rm -f setup.exe
mkdir -p ../dist/download
cp out/CND-Redaktor-Windows.zip ../dist/download/
echo "Готово: desktop/out/CND-Redaktor-Windows.zip"
