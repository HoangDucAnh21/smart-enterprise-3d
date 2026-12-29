@echo off
chcp 65001 >nul
title Smart Enterprise 3D - Khoi dong He thong
cd /d "d:\BaiHTTQT"

echo ============================================================
echo   SMART ENTERPRISE 3D - HE THONG QUAN TRI DOANH NGHIEP AI
echo   Giam doc: Hoang Duc Anh  ^|  Pho Giam doc: Bui Xuan Dieu
echo ============================================================
echo.
echo [1/2] Dang khoi dong Zalo Bot Server (Cong 3001)...
start "Zalo Bot Server - Smart Enterprise" cmd /k "cd /d d:\BaiHTTQT && node server/zalo-bot-server.mjs"

echo [2/2] Dang khoi dong Web 3D (http://127.0.0.1:5173/)...
start "Web 3D Server - Smart Enterprise" cmd /k "cd /d d:\BaiHTTQT && npx.cmd vite --port 5173 --host 127.0.0.1"

timeout /t 3 /nobreak >nul
start "" "http://127.0.0.1:5173/"

echo.
echo Da khoi dong xong! Hay giu 2 cua so den mo trong khi dung web.
pause
