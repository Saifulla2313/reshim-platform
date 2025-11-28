@echo off
chcp 65001 >nul
echo ====================================
echo    DELO Platform - Запуск
echo ====================================
echo.

:: Проверка Node.js
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ОШИБКА] Node.js не найден! Установите Node.js 20+
    pause
    exit /b 1
)

:: Вывод версий
echo Версия Node.js:
node --version
echo Версия npm:
npm --version
echo.

:: Проверка зависимостей
if not exist "node_modules" (
    echo [INFO] Установка зависимостей frontend...
    call npm install
)

if not exist "backend\node_modules" (
    echo [INFO] Установка зависимостей backend...
    cd backend
    call npm install
    cd ..
)

echo.
echo ====================================
echo    Запуск серверов
echo ====================================
echo.

:: Запуск backend в новом окне
echo [INFO] Запуск Backend (порт 8000)...
start "DELO Backend" cmd /k "cd backend && npm run dev"

:: Небольшая задержка
timeout /t 3 /nobreak >nul

:: Запуск frontend в новом окне
echo [INFO] Запуск Frontend (порт 5000)...
start "DELO Frontend" cmd /k "npm run dev"

echo.
echo ====================================
echo    Серверы запущены!
echo ====================================
echo.
echo Frontend: http://localhost:5000
echo Backend:  http://localhost:8000
echo API Docs: http://localhost:8000/api/docs
echo.
echo Нажмите любую клавишу для выхода...
pause >nul
