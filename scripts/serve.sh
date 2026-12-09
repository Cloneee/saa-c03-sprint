#!/usr/bin/env bash
# Serve the site locally the way GitHub Pages renders it.
# Usage: scripts/serve.sh [port]   (default 4000)
set -euo pipefail

PORT="${1:-4000}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
GEMS=(jekyll jekyll-relative-links jekyll-seo-tag jekyll-optional-front-matter jekyll-readme-index jekyll-titles-from-headings)

# macOS system Ruby (2.6) is too old for current Jekyll.
RUBY_PREFIX="$(brew --prefix ruby 2>/dev/null || true)"
if [[ -z "$RUBY_PREFIX" || ! -x "$RUBY_PREFIX/bin/ruby" ]]; then
  echo "Homebrew Ruby not found. Install it with: brew install ruby" >&2
  exit 1
fi
export PATH="$RUBY_PREFIX/bin:$("$RUBY_PREFIX/bin/ruby" -e 'print Gem.user_dir')/bin:$PATH"

missing=()
for gem in "${GEMS[@]}"; do
  gem list -i "^${gem}$" >/dev/null || missing+=("$gem")
done
if (( ${#missing[@]} )); then
  echo "Installing: ${missing[*]}"
  gem install --user-install --no-document "${missing[@]}"
fi

cd "$ROOT"
exec jekyll serve \
  --config _config.yml,_config.local.yml \
  --baseurl "" \
  --port "$PORT" \
  --livereload
