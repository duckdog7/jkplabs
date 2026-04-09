#!/bin/bash
# JKP Labs deploy script
# Usage: ./deploy.sh

set -e

echo "→ Pushing to GitHub..."
git add -A
git commit -m "deploy: $(date '+%Y-%m-%d %H:%M')" 2>/dev/null || echo "  (nothing to commit)"
git push

echo "→ Uploading files to server..."
scp -q index.html services.html about.html contact.html openclaw:/var/www/jkplabs/
scp -qr css js images openclaw:/var/www/jkplabs/

echo "✓ jkplabs.com deployed"
