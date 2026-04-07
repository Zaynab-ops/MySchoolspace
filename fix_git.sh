# Force Git to forget the heavy pnpm and node_modules folders
git rm -r --cached .
# Re-add everything while respecting the .gitignore
git add .
# Save the new, smaller project state
git commit -m "chore: remove replit bloat for github move"