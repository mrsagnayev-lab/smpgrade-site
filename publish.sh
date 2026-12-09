#!/bin/zsh
# Usage: ./publish.sh <new-repo-name>   (repo must exist under mrsagnayev-lab and be Public)
cd "$(dirname "$0")" || exit 1
git remote remove origin 2>/dev/null
git remote add origin "https://github.com/mrsagnayev-lab/${1:?repo name}.git"
git push -u origin main
