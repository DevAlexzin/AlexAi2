#!/bin/sh
set -eu
cd "$(dirname "$0")"
for arch in amd64 386; do
  GOOS=windows GOARCH="$arch" CGO_ENABLED=0 go build -trimpath -buildvcs=false -ldflags="-s -w -H=windowsgui" -o "AlexAi2-$arch.exe" .
done
sha256sum AlexAi2-386.exe AlexAi2-amd64.exe > SHA256SUMS.txt
