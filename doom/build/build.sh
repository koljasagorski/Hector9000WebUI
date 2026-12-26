#!/bin/bash
# Builds websockets-doom.js / .wasm (see ../README.md) with Emscripten 3.1.64:
#
#   git clone https://github.com/cloudflare/doom-wasm
#   git -C doom-wasm checkout 65e0d3ae2ffa604155eebd96ed40da6567bd08f4
#   git -C doom-wasm apply "$PWD/doom-wasm-hector.patch"
#   ./build.sh doom-wasm          # result: doom-wasm/src/websockets-doom.js and .wasm
#
# Needs emcc in the PATH (https://github.com/emscripten-core/emsdk: ./emsdk install 3.1.64,
# ./emsdk activate 3.1.64, source emsdk_env.sh; or the container emscripten/emsdk:3.1.64), autoconf
# and automake. The first run downloads the SDL ports.
#
# -g0 matters: with debug info Binaryen only runs limited optimisations (7.5 MB instead of 2.2 MB).
set -euo pipefail
cd "${1:?usage: build.sh doom-wasm}"
emcc --version | head -1

# configure.ac asks pkg-config for two optional libraries that a wasm build never has: answer "not found"
export ACLOCAL_PATH="$PWD/hector-m4"
mkdir -p "$ACLOCAL_PATH"
echo 'AC_DEFUN([PKG_CHECK_MODULES], [m4_default([$4], [:])])' > "$ACLOCAL_PATH/pkg.m4"

autoreconf -fi
# newer autoconf versions switch to C23, which the old source does not survive
ac_cv_prog_cc_c23=no ac_cv_exeext=".html" emconfigure ./configure --host=none-none-none CFLAGS="-g0" LDFLAGS="-g0"
emmake make -j4
ls -l src/websockets-doom.js src/websockets-doom.wasm
