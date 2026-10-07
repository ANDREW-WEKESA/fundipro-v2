# Quick deploy script
git add .
git commit -m "Add fullscreen image viewer with zoom and thumbnails for Products"
git push
Write-Host "✅ Pushed to GitHub!"
Write-Host "Now deploying to Vercel..."
Set-Location client
vercel --prod
