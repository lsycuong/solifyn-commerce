#!/bin/bash
# This script pushes each SDK to its GitHub repository

set -e

GITHUB_TOKEN="ghp_YOUR_GITHUB_TOKEN"
BASE_DIR="sdks"

declare -A REPOS=(
  ["python"]="solifyn/solifyn-python"
  ["go"]="solifyn/solifyn-go"
  ["java"]="solifyn/solifyn-java"
  ["ruby"]="solifyn/solifyn-ruby"
  ["csharp"]="solifyn/solifyn-csharp"
  ["kotlin"]="solifyn/solifyn-kotlin"
  ["typescript"]="solifyn/solifyn-typescript"
  ["php"]="solifyn/solifyn-php"
)

# Move back to root directory of monorepo to ensure relative path works
cd "$(dirname "$0")/.."

for lang in "${!REPOS[@]}"; do
  repo="${REPOS[$lang]}"
  
  if [ "$lang" == "typescript" ]; then
    dir="fe/packages/solifyn-sdk"
  else
    dir="$BASE_DIR/$lang"
  fi
  
  echo "Pushing $lang SDK from $dir to $repo..."
  (
    cd "$dir"
    git init
    git config user.email "sdk-bot@solifyn.com"
    git config user.name "Solifyn SDK Bot"
    git checkout -B main
    git add -A
    git commit -m "chore: update and push $lang SDK" || echo "No changes to commit"
    git remote remove origin 2>/dev/null || true
    git remote add origin "https://$GITHUB_TOKEN@github.com/$repo.git"
    git push -u origin main --force
  )
  
  echo "$lang SDK pushed!"
done
