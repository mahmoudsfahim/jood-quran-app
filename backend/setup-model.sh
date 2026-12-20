#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
mkdir -p models
chmod 755 models
cd models
base=https://huggingface.co/mrmuminov/quran-fastconformer-ctc-ar/resolve/8610befc93003013c54570f3c0b5319111dc0d35/onnx
fetch_model(){
  if ! echo "$2  $1" | sha256sum -c --status; then
    curl -fSL --retry 3 "$base/$1" -o "$1.part"
    echo "$2  $1.part" | sha256sum -c -
    mv "$1.part" "$1"
  fi
  chmod 644 "$1"
}
fetch_model fb.bin c945728a2dd8fd71de1febfa8698060aee309ba36890f1850f9662e1755861ef
fetch_model model_int8.onnx acfecea696b8ab2e99cf40cd7463bc3a4e323a4771dd7e54db372d076d51a97c
