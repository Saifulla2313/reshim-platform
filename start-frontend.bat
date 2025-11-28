@echo off
chcp 65001 >nul
echo ====================================
echo    DELO Frontend - Запуск
echo ====================================
echo.

if not exist "node_modules" (
    echo [INFO] Установка зависимостей...
    call npm install
)

echo [INFO] Запуск Frontend на порту 5000...
echo.
npm run dev
