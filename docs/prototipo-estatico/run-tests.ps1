# Ejecuta src/tests.html en Edge/Chrome headless y muestra el resultado.
$browsers = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
)
$exe = $browsers | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $exe) { Write-Host 'No se encontro Edge ni Chrome.'; exit 2 }

$page = (Resolve-Path (Join-Path $PSScriptRoot '..\src\tests.html')).Path
$prof = Join-Path $env:TEMP ("tests-profile-" + [guid]::NewGuid())
$url = 'file:///' + $page.Replace('\', '/')
# Out-String hace que PowerShell espere a que el navegador (app GUI) termine.
$text = & $exe --headless --disable-gpu "--user-data-dir=$prof" --virtual-time-budget=5000 --dump-dom $url 2>&1 | Out-String
Remove-Item $prof -Recurse -Force -ErrorAction SilentlyContinue

[regex]::Matches($text, '<li class="(pass|fail)">(.*?)</li>') | ForEach-Object { $_.Groups[2].Value }
$m = [regex]::Match($text, 'RESULTADO: (\d+) OK, (\d+) FAIL')
if (-not $m.Success) { Write-Host 'No se obtuvo resultado.'; exit 2 }
Write-Host $m.Value
if ($m.Groups[2].Value -ne '0') { exit 1 }
