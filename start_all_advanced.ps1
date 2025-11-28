# Chemin du script (le dossier où est ce script)
$BaseDir = Split-Path -Parent $MyInvocation.MyCommand.Definition

# ------------------------
# Configuration chemins
# ------------------------
$BackendDir   = Join-Path $BaseDir "Vahatra"
$EnvDir       = Join-Path $BaseDir "venv\Scripts"
$FrontendDir  = Join-Path $BaseDir "vahatra-frontend"

$BackendLog   = Join-Path $BaseDir "backend_log.txt"
$FrontendLog  = Join-Path $BaseDir "frontend_log.txt"

$FrontendURL  = "http://localhost:5173"   # Change si nécessaire

# ------------------------
# Fonctions
# ------------------------
function Start-HiddenProcessWithLog($WorkingDir, $Command, $LogFile) {
    Start-Process powershell -WindowStyle Hidden -ArgumentList @(
        "-NoProfile",
        "-Command",
        "& {Set-Location '$WorkingDir'; $Command *> '$LogFile'}"
    )
}

# ------------------------
# 1️⃣ Backend Django
# ------------------------
$BackendCmd = "& '$EnvDir\Activate.ps1'; python manage.py runserver 0.0.0.0:8000"
# Start-HiddenProcessWithLog $BackendDir $BackendCmd $BackendLog
Start-Process powershell -ArgumentList "-NoExit", "-Command `"cd '$BackendDir'; & '$EnvDir\Activate.ps1'; python manage.py runserver 0.0.0.0:8000`""

# 2️⃣ Frontend (caché si tu veux)
Start-Process powershell -WindowStyle Hidden -ArgumentList "-NoExit", "-Command `"cd '$FrontendDir'; npm run dev`""
Write-Host "⚡ Backend lancé, logs dans $BackendLog"

Start-Sleep -Seconds 5  # laisser le temps au backend

# ------------------------
# 2️⃣ Frontend React
# ------------------------
$FrontendCmd = "npm run dev -- --port=5174"
Start-HiddenProcessWithLog $FrontendDir $FrontendCmd $FrontendLog
Write-Host "⚡ Frontend lancé, logs dans $FrontendLog"

Start-Sleep -Seconds 2  # laisser le temps au frontend

# ------------------------
# 3️⃣ Ouvrir le navigateur
# ------------------------
Start-Process $FrontendURL
Write-Host "🌐 Navigateur ouvert sur $FrontendURL"

Write-Host "✅ Backend et frontend démarrés en arrière-plan."
