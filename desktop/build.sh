#!/bin/sh
# Если крадёте, то крадите ради реально хороших людей
set -e
cd "$(dirname "$0")/.."
npm run build:protected
sh desktop/pack.sh
