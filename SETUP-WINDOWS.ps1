Write-Host "================================================" -ForegroundColor Cyan
Write-Host " SKT KAPDEWALA - Windows Setup Script" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

Write-Host "`n[1/2] Installing Frontend dependencies..." -ForegroundColor Yellow
Set-Location frontend
npm install --legacy-peer-deps
Write-Host "Frontend installed!" -ForegroundColor Green
Set-Location ..

Write-Host "`n[2/2] Installing Admin dependencies..." -ForegroundColor Yellow
Set-Location admin-dashboard
npm install --legacy-peer-deps
Write-Host "Admin installed!" -ForegroundColor Green
Set-Location ..

Write-Host "`n================================================" -ForegroundColor Green
Write-Host " Setup Complete!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host "`nTo run frontend:" -ForegroundColor White
Write-Host "  cd frontend" -ForegroundColor Gray
Write-Host "  npm run dev" -ForegroundColor Gray
Write-Host "  Open: http://localhost:3000" -ForegroundColor Gray
Write-Host "`nTo run admin:" -ForegroundColor White
Write-Host "  cd admin-dashboard" -ForegroundColor Gray
Write-Host "  npm run dev" -ForegroundColor Gray
Write-Host "  Open: http://localhost:3001" -ForegroundColor Gray
