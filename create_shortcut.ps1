# =====================================================
# create_shortcut.ps1 - Crée un raccourci sur le bureau
# pour lancer start_all.ps1
# =====================================================

# Récupère le chemin du script start_all.ps1
$BaseDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$ScriptPath = Join-Path $BaseDir "start_all_advanced.ps1"

if (-not (Test-Path $ScriptPath)) {
    Write-Host "❌ start_all_advanced.ps1 introuvable à : $ScriptPath" -ForegroundColor Red
    exit
}

# Chemin du bureau de l'utilisateur actuel
$DesktopPath = [Environment]::GetFolderPath("Desktop")

# Créer le raccourci
$WshShell = New-Object -ComObject WScript.Shell
$Shortcut = $WshShell.CreateShortcut("$DesktopPath\Vahatra.lnk")
$Shortcut.TargetPath = "powershell.exe"
$Shortcut.Arguments = "-NoExit -File `"$ScriptPath`""
$Shortcut.WorkingDirectory = $BaseDir
$Shortcut.IconLocation = "powershell.exe, 0"   # icône PowerShell
$Shortcut.Save()

Write-Host "✅ Raccourci créé sur le bureau : Lancer_Vahatra.lnk" -ForegroundColor Green
