#!/usr/bin/env bash
# Commonplace writes US English. This check fails when a British spelling
# (colour, centre, behaviour, normalise, licence, ...) is added anywhere in the
# repo outside vendored and third-party code.
#
#   scripts/us-spelling/check-us-spelling.sh            # check
#   scripts/us-spelling/check-us-spelling.sh --update   # rewrite the baseline
#
# Files:
#   uk-words.txt   the rejected words (whole words, any case)
#   allow.txt      extended regexes; a matching line is ignored (third-party API
#                  names such as juce::Colour, quoted titles of outside works)
#   baseline.txt   "path<TAB>count" for spellings not yet converted. Counts may
#                  only go down; a file not listed may have none.
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$(git -C "$here" rev-parse --show-toplevel)"

words="$here/uk-words.txt"
allow="$here/allow.txt"
baseline="$here/baseline.txt"
self="$(realpath --relative-to=. "$here" 2>/dev/null || python3 -c 'import os,sys;print(os.path.relpath(sys.argv[1]))' "$here")"

patterns="$(mktemp)"; allowpat="$(mktemp)"; current="$(mktemp)"
trap 'rm -f "$patterns" "$allowpat" "$current"' EXIT
grep -v '^#' "$words" | grep . > "$patterns"
if [ -f "$allow" ]; then grep -v '^#' "$allow" | grep . > "$allowpat" || true; fi

{ git grep -nIiw -f "$patterns" -- . \
    ":(exclude)$self" \
    ':(exclude,glob)**/vendor/**' ':(exclude,glob)**/third_party/**' \
    ':(exclude,glob)**/third-party/**' ':(exclude,glob)**/node_modules/**' \
    ':(exclude,glob)**/*.lock' ':(exclude,glob)**/package-lock.json' \
    ':(exclude,glob)**/pnpm-lock.yaml' || true; } \
  | { if [ -s "$allowpat" ]; then grep -vE -f "$allowpat" || true; else cat; fi; } \
  | cut -d: -f1 | sort | uniq -c | awk '{print $2"\t"$1}' > "$current"

if [ "${1:-}" = "--update" ]; then
  { echo "# British spellings not yet converted, per file. Counts may only go down."
    echo "# Regenerate with: $self/check-us-spelling.sh --update"
    cat "$current"; } > "$baseline"
  echo "us-spelling: baseline written ($(awk -F'\t' '{s+=$2} END{print s+0}' "$current") occurrences)"
  exit 0
fi

fail=0
while IFS=$'\t' read -r file count; do
  allowed="$( (grep -v '^#' "$baseline" 2>/dev/null || true) | awk -F'\t' -v f="$file" '$1==f{print $2}')"
  allowed="${allowed:-0}"
  if [ "$count" -gt "$allowed" ]; then
    fail=1
    echo "::error file=$file::$file has $count British spelling(s) (baseline $allowed). Write US English: color, center, behavior, normalize, license."
    git grep -nIiw -f "$patterns" -- "$file" | { if [ -s "$allowpat" ]; then grep -vE -f "$allowpat" || true; else cat; fi; } | sed 's/^/    /' | head -20
  fi
done < "$current"

if [ "$fail" -ne 0 ]; then
  echo
  echo "Commonplace writes US English. Fix the words above. If one is a third-party"
  echo "API name or a quoted title, add a pattern to $self/allow.txt."
  exit 1
fi
total="$(awk -F'\t' '{s+=$2} END{print s+0}' "$current")"
echo "us-spelling: OK ($total British spellings left in the baseline)"
