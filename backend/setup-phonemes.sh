#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p models/phonemes
cd models/phonemes
base=https://huggingface.co/uabbas79/quran-phoneme-w2v-bert/resolve/7a8d52c281e0ede2b8e084f7ceeb4e6ad8a619c1
fetch_asset() {
  if [ -f "$1" ] && echo "$2  $1" | sha256sum -c --status; then return; fi
  curl --fail --location --retry 3 --continue-at - "$base/$1" -o "$1.part"
  echo "$2  $1.part" | sha256sum -c -
  mv "$1.part" "$1"
}
fetch_asset config.json 1ecd17a99e081a6d686323db9302139a09aa9f4bafc1f303dfdb8f362151b711
fetch_asset vocab.json 7cb4881727ab13b93be13e2e793684d2f55b23c11b4b011dad41100f43241f98
fetch_asset model.safetensors e55c952817e69643d0268385cf20441f9d66a24fc39d6af5e555a9527f51c80b
