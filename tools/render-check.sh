#!/usr/bin/env bash
# Capture rendered HTML for every server-rendered route.
#
# tools/parity.py cannot vet the JSX conversion -- turning jsxDEV() calls back
# into JSX changes what esbuild emits, so the bundles stop matching by
# construction. What must not change is the HTML. Capture it before the
# conversion, capture it after, diff.
#
#   tools/render-check.sh before      # golden
#   ...convert...
#   tools/render-check.sh after && diff -ru .render/before .render/after
set -euo pipefail
LABEL="${1:?usage: render-check.sh <label>}"
BASE="${BASE:-http://localhost:8787}"
JAR="${JAR:-/tmp/pms.jar}"
OUT=".render/$LABEL"
rm -rf "$OUT"; mkdir -p "$OUT"

PUBLIC="/ /pricing /legal /terms /privacy /dpa /login /join /forgot /reset /hq /robots.txt /sitemap.xml /r/nope /d/nope"
AUTHED="/app /dashboard /calendar /campaigns /queue /notifications /team /audit /research /settings"

get () { # $1 route, $2 extra curl args
  name=$(echo "$1" | sed 's|^/||; s|/|_|g'); [ -z "$name" ] && name=index
  code=$(curl -s -o "$OUT/$name.html" -w '%{http_code}' ${2:-} "$BASE$1")
  echo "$code $1"
}
for r in $PUBLIC; do get "$r"; done
for r in $AUTHED; do get "$r" "-b $JAR"; done
echo "captured $(ls "$OUT" | wc -l | tr -d ' ') routes -> $OUT"
