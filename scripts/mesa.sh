#!/bin/bash
set -eu
inc="$HOME/emsdk-local/upstream/emscripten/cache/sysroot/include"
g++ -std=c++17 -shared -fPIC -I/usr/include/node -idirafter "$inc" scripts/mesa.cpp -o "$1/mesa.node"
sed -nE 's/^#define GL_([A-Z0-9_]+) +((0x)?[A-F0-9]+)$/\1 \2/p' "$inc/GLES3/gl3.h" > "$1/const.txt"
