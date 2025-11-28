@echo off
chcp 65001 >nul
echo ====================================
echo    DELO Backend - Запуск
echo ====================================
echo.

cd backend

if not exist "node_modules" (
    echo [INFO] Установка зависимостей...
    call npm install
)

echo [INFO] Запуск Backend на порту 8000...
echo.
npm run dev
