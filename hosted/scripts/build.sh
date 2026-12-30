#!/usr/bin/env bash
set -euo pipefail
mkdir -p dist/server dist/.openai dist/client/assets
cp .openai/hosting.json dist/.openai/
cp -R drizzle dist/.openai/
node scripts/build.mjs
