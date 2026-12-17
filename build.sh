#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p dist
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
g++ -O3 -std=c++17 scripts/bake.cpp -o "$tmp/bake"
(cat src/land.js; echo 'process.stdout.write(Buffer.from(Float32Array.from({length:384*384},(_,i)=>height(i%384/8-24,Math.floor(i/384)/8-38)).buffer))') | node | "$tmp/bake" > "$tmp/light"
(cat src/island.js; echo 'process.stdout.write(Buffer.from(Float32Array.from({length:384*384},(_,i)=>islandHeight(i%384/160-1.2,Math.floor(i/384)/160-1.2)).buffer))') | node | "$tmp/bake" island > "$tmp/isle"
(cat src/orchard.js; echo 'process.stdout.write(Buffer.from(Float32Array.from({length:384*384},(_,i)=>{const x=(i%384-192)*14/384,z=(Math.floor(i/384)-192)*14/384;return Math.hypot(x,z)<1.02?3.4:orchardHeight(x,z)}).buffer))') | node | "$tmp/bake" garden > "$tmp/cherry"
{
cat <<'HTML'
<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"><title>花のプリンセスと虹色ちょうちょの風ドレス</title>
<style>*{margin:0;touch-action:none;overscroll-behavior:none}canvas{display:block}body{background:#abdbff;overflow:hidden}</style>
<body><script>let errors=0;window.addEventListener('error',()=>errors++);window.addEventListener('unhandledrejection',()=>errors++);</script>
<script type="module">
const THREE=(()=>{
HTML
node -e 'const [body,api]=require("fs").readFileSync("vendor/three.module.min.js","utf8").split("export{"); process.stdout.write(body+"return {"+api.replace(/([\w$]+) as (\w+)/g,"$2:$1"))'
echo '})();'
printf 'const LIGHT="'
base64 -w0 "$tmp/light"
echo '";'
printf 'const ISLE_LIGHT="'
base64 -w0 "$tmp/isle"
echo '";'
printf 'const CHERRY_LIGHT="'
base64 -w0 "$tmp/cherry"
echo '";'
cat src/{land,island,orchard,detail,engine,world,meadow,character,flight,gardens,ascent,paradise,sakura,awakening,rainbow,corridor,chase,carousel,fairies,unicorn,game}.js
echo '</script></body></html>'
} > dist/index.html
