#!/usr/bin/env bash
# Creates .env.local with a random session secret. An existing file is kept.
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
if [[ -f .env.local ]]; then echo ".env.local already exists, keeping it"; exit; fi
sed "s#^SESSION_SECRET=.*#SESSION_SECRET=$(openssl rand -base64 32)#" .env.example > .env.local
echo "created .env.local"
