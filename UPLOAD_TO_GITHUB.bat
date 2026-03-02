@echo off
echo 🚀 Uploading NexusAI to GitHub...
echo.

REM Navigate to project directory
cd /d "%~dp0"

REM Initialize git repository
echo ✅ Initializing Git repository...
git init

REM Add all files to staging
echo ✅ Adding files to staging...
git add .

REM Create initial commit
echo ✅ Creating initial commit...
git commit -m "🎉 Initial release: NexusAI - AI Consensus Platform

- Complete React frontend with 5 pages
- Node.js backend with 16 API endpoints  
- MongoDB integration with 3 schemas
- Real AI APIs (Gemini Pro + Groq/Llama)
- Production-ready with demo mode
- Comprehensive documentation"

REM Add remote origin
echo ✅ Adding GitHub remote...
git remote add origin https://github.com/itsriya30/NexusAI.git

REM Push to GitHub
echo ✅ Pushing to GitHub...
git branch -M main
git push -u origin main

echo.
echo 🎉 Upload complete! Your NexusAI project is now on GitHub.
echo 📍 Repository: https://github.com/itsriya30/NexusAI
echo.
pause