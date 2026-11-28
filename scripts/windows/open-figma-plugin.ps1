# Auto-focus Figma Desktop on Windows and press Ctrl+Alt+P (Run Last Plugin = Import)
$ErrorActionPreference = 'SilentlyContinue'

$maxWaitSec = 30
$waited = 0
$figmaProc = $null

while ($waited -lt $maxWaitSec) {
  $figmaProc = Get-Process -Name "Figma" | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First 1
  if ($figmaProc) { break }
  Start-Sleep -Seconds 1
  $waited++
}

if (-not $figmaProc) {
  Write-Host "[open-figma-plugin] Figma window not found after ${maxWaitSec}s."
  exit 1
}

# Wait a few seconds for the open Figma file canvas to finish loading
Start-Sleep -Seconds 5

$wshell = New-Object -ComObject WScript.Shell
Add-Type -AssemblyName System.Windows.Forms

if ($wshell.AppActivate($figmaProc.Id)) {
  Start-Sleep -Milliseconds 400
  [System.Windows.Forms.SendKeys]::SendWait("^%p")
  Write-Host "[open-figma-plugin] Sent Ctrl+Alt+P to Figma (Run Last Plugin)."
} else {
  Write-Host "[open-figma-plugin] Could not focus Figma window."
  exit 1
}
