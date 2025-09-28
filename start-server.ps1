# PowerShell script để khởi động Vite dev server
Write-Host "=== KHỞI ĐỘNG SERVER ===" -ForegroundColor Green
Set-Location "D:\prj2\my-project"
Write-Host "Thư mục hiện tại: $(Get-Location)" -ForegroundColor Yellow
Write-Host "Kiểm tra package.json: $(Test-Path package.json)" -ForegroundColor Yellow
Write-Host ""
Write-Host "Khởi động server bằng npm run dev..." -ForegroundColor Green
Write-Host "Truy cập tại: http://localhost:5173/" -ForegroundColor Cyan
Write-Host "Network: http://192.168.0.103:5173/" -ForegroundColor Cyan
Write-Host ""
npm run dev