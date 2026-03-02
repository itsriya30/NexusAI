@echo off
echo.
echo ========================================
echo    NexusAI Deployment Script
echo ========================================
echo.

REM Check if package.json exists
if not exist "package.json" (
    echo [ERROR] package.json not found!
    echo Make sure you're in the nexusai directory.
    pause
    exit /b 1
)

echo [1/3] Installing dependencies...
call npm install

echo.
echo [2/3] Building project...
call npm run build

if errorlevel 1 (
    echo.
    echo [ERROR] Build failed! Please fix errors and try again.
    pause
    exit /b 1
)

echo.
echo [SUCCESS] Build completed!
echo.

REM Check if vercel is installed
where vercel >nul 2>nul
if errorlevel 1 (
    echo [INFO] Vercel CLI not found. Installing...
    call npm i -g vercel
)

echo.
echo [3/3] Deploying to Vercel...
echo.
call vercel --prod

echo.
echo ========================================
echo    Deployment Complete!
echo ========================================
echo.
echo Next Steps:
echo 1. Copy your live URL from above
echo 2. Update README.md with the URL
echo 3. Record your demo video
echo 4. Take screenshots
echo 5. Submit to hackathon!
echo.
echo See DEPLOYMENT.md for detailed guide
echo ========================================
echo.
pause
