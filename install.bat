@echo off
chcp 65001 >nul
echo ====================================
echo    DELO Platform - Установка
echo ====================================
echo.

:: Проверка Node.js
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ОШИБКА] Node.js не найден!
    echo.
    echo Скачайте и установите Node.js 20+ с https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo Версия Node.js:
node --version
echo.

:: Установка зависимостей frontend
echo [1/2] Установка зависимостей Frontend...
call npm install
if %ERRORLEVEL% neq 0 (
    echo [ОШИБКА] Не удалось установить зависимости frontend
    pause
    exit /b 1
)

:: Установка зависимостей backend
echo.
echo [2/2] Установка зависимостей Backend...
cd backend
call npm install
if %ERRORLEVEL% neq 0 (
    echo [ОШИБКА] Не удалось установить зависимости backend
    pause
    exit /b 1
)
cd ..

echo.
echo ====================================
echo    Установка завершена!
echo ====================================
echo.
echo Следующие шаги:
echo 1. Настройте PostgreSQL (см. WINDOWS_SERVER_DEPLOYMENT.md)
echo 2. Создайте файл backend\.env (см. docs\ENV.md)
echo 3. Запустите: start-all.bat
echo.
pause
