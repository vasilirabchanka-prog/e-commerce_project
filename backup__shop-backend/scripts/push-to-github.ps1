# Run from project root: powershell -ExecutionPolicy Bypass -File scripts/push-to-github.ps1
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

npm install
npm run seed

if (-not (Test-Path .git)) {
  git init
}
git add .
$status = git status --porcelain
if ($status) {
  git commit -m "Initial shop-backend REST API with JsStore"
}
git branch -M main
$remote = "https://github.com/vasilirabchanka-prog/shop-backend.git"
git remote remove origin 2>$null
git remote add origin $remote
git fetch origin 2>$null
$hasMain = git ls-remote --heads origin main 2>$null
if ($hasMain) {
  git pull --rebase origin main
}
git push -u origin main
Write-Host "Done. Repository: $remote"
