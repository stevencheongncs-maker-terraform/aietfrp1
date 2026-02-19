@echo off
echo ======================================================
echo ScriptGenius Pro - Auto Deploy to XAMPP Tomcat
echo ======================================================

:: Check if Maven is installed
where mvn >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Maven (mvn) is not installed or not in your PATH.
    echo Please install Maven and try again.
    pause
    exit /b
)

echo [1/3] Packaging WAR file...
call mvn clean package -DskipTests

if %errorlevel% neq 0 (
    echo [ERROR] Maven build failed.
    pause
    exit /b
)

echo [2/3] Deploying to XAMPP Tomcat...
set TARGET_DIR=C:\xampp\tomcat\webapps
if not exist "%TARGET_DIR%" (
    echo [ERROR] Target directory %TARGET_DIR% not found.
    echo Please ensure XAMPP is installed at C:\xampp.
    pause
    exit /b
)

copy /y target\scriptgenius.war "%TARGET_DIR%\scriptgenius.war"

echo [3/3] Deployment Successful!
echo ------------------------------------------------------
echo Access your app at: http://localhost:8080/scriptgenius/
echo (Ensure Tomcat is started in XAMPP Control Panel)
echo ------------------------------------------------------
pause