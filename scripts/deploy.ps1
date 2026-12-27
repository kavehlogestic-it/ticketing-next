# Deploys the checked-out commit to a Windows service. Run by .gitlab-ci.yml; see docs/deployment.md.
#
# The new release is installed, built and started once on a spare port while the current one keeps
# running. The service is only stopped to swap the files, and the old files are put back if it fails.

param(
    [string]$DeployDir = $env:DEPLOY_DIR,
    [string]$ServiceName = $env:SERVICE_NAME,
    [string]$HealthUrl = $env:HEALTH_URL
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

$source = Split-Path $PSScriptRoot -Parent
$pnpm = 'pnpm@12.5.1'
# Real files instead of links, because the folder is moved after installing.
$layout = '--config.node-linker=hoisted'
# Everything "next start" needs. Settings (.env files) stay in the deploy folder and are not replaced.
$items = '.next', 'public', 'node_modules', 'src', 'package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', 'next.config.mjs'

function Invoke-Checked([string]$Program, [string[]]$Arguments) {
    & $Program @Arguments | Out-Host
    if ($LASTEXITCODE -ne 0) { throw "$Program $Arguments failed with exit code $LASTEXITCODE" }
}

function Copy-Folder([string]$From, [string]$To, [string[]]$Exclude) {
    $options = '/E', '/NFL', '/NDL', '/NJH', '/NJS', '/NP', '/R:2', '/W:1'
    if ($Exclude) { $options += '/XD'; $options += $Exclude }
    & robocopy.exe $From $To @options | Out-Host
    if ($LASTEXITCODE -ge 8) { throw "Copying $From failed (robocopy $LASTEXITCODE)" }
    $global:LASTEXITCODE = 0 # robocopy uses 1 to 7 for success
}

# Renames the folder or file as a whole or fails; Move-Item would copy part of it when a file is in
# use. Retries, because Windows can hold files for a moment after a program stops.
function Move-WithRetry([string]$From, [string]$To) {
    for ($try = 1; ; $try++) {
        try { [IO.Directory]::Move($From, $To); return }
        catch { if ($try -ge 10) { throw }; Start-Sleep -Seconds 1 }
    }
}

function Move-Items([string]$From, [string]$To) {
    New-Item -ItemType Directory -Path $To -Force | Out-Null
    foreach ($item in $items) {
        $path = Join-Path $From $item
        if (Test-Path -LiteralPath $path) { Move-WithRetry $path (Join-Path $To $item) }
    }
}

function Test-Site([string]$Url, [int]$Seconds) {
    $deadline = (Get-Date).AddSeconds($Seconds)
    do {
        try {
            if ((Invoke-WebRequest $Url -UseBasicParsing -TimeoutSec 10).StatusCode -eq 200) { return $true }
        }
        catch { Start-Sleep -Seconds 1 }
    } while ((Get-Date) -lt $deadline)
    return $false
}

function Get-FreePort {
    $listener = New-Object Net.Sockets.TcpListener ([Net.IPAddress]::Loopback, 0)
    $listener.Start()
    $port = $listener.LocalEndpoint.Port
    $listener.Stop()
    return $port
}

function Start-Site {
    Start-Service -Name $ServiceName
    Start-Sleep -Seconds 5
    if ((Get-Service -Name $ServiceName).Status -ne 'Running') { throw "Service $ServiceName is not running" }
    if ($HealthUrl -and -not (Test-Site $HealthUrl 60)) { throw "$HealthUrl does not answer" }
}

function Stop-Site {
    Stop-Service -Name $ServiceName -Force
    Start-Sleep -Seconds 2
}

if (-not $DeployDir -or -not $ServiceName) { throw 'DEPLOY_DIR and SERVICE_NAME are required' }
if (-not (Test-Path -LiteralPath $DeployDir)) { throw "$DeployDir does not exist" }
Get-Service -Name $ServiceName | Out-Null

$DeployDir = (Resolve-Path -LiteralPath $DeployDir).Path
$release = Join-Path $DeployDir '.release'
$previous = Join-Path $DeployDir '.previous'
$copiedSettings = @()

Push-Location $source
try {
    # The backend address is built into the app, so build with the server's own settings.
    $settings = @(Get-ChildItem -LiteralPath $DeployDir -Filter '.env*' -File -Force | Where-Object { $_.Name -ne '.env.example' })
    foreach ($file in $settings) {
        $target = Join-Path $source $file.Name
        if (-not (Test-Path -LiteralPath $target)) {
            Copy-Item -LiteralPath $file.FullName -Destination $target
            $copiedSettings += $target
        }
    }
    if (-not $settings -and -not $env:API_BASE_URL) {
        Write-Warning "No .env file in $DeployDir and no API_BASE_URL variable: building with the default backend address"
    }

    Write-Host '== Install, test and build'
    Invoke-Checked 'npx.cmd' @('--yes', $pnpm, 'install', '--frozen-lockfile', $layout)
    Invoke-Checked 'npx.cmd' @('--yes', $pnpm, $layout, 'test')
    Invoke-Checked 'npx.cmd' @('--yes', $pnpm, $layout, 'build')

    Write-Host '== Prepare the release next to the running one'
    if (Test-Path -LiteralPath $release) { Remove-Item -LiteralPath $release -Recurse -Force }
    New-Item -ItemType Directory -Path $release | Out-Null
    Copy-Folder "$source\.next" "$release\.next" @("$source\.next\cache", "$source\.next\dev")
    Copy-Folder "$source\public" "$release\public"
    Copy-Folder "$source\src\i18n" "$release\src\i18n" # next.config.mjs checks for it at start
    foreach ($file in 'package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', 'next.config.mjs') {
        Copy-Item -LiteralPath (Join-Path $source $file) -Destination $release
    }
    foreach ($file in $settings) { Copy-Item -LiteralPath $file.FullName -Destination $release }
    Push-Location $release
    try { Invoke-Checked 'npx.cmd' @('--yes', $pnpm, 'install', '--prod', '--frozen-lockfile', $layout) }
    finally { Pop-Location }

    Write-Host '== Try the release on a spare port'
    $port = Get-FreePort
    $trial = Start-Process 'node.exe' -ArgumentList "node_modules/next/dist/bin/next start -p $port -H localhost" `
        -WorkingDirectory $release -PassThru -WindowStyle Hidden `
        -RedirectStandardOutput "$release\trial.log" -RedirectStandardError "$release\trial-errors.log"
    try {
        if (-not (Test-Site "http://localhost:$port/" 60)) {
            Get-Content "$release\trial.log", "$release\trial-errors.log" | Out-Host
            throw 'The new release does not start. The current one is still running, nothing was changed.'
        }
    }
    finally {
        # Through cmd, because it reports an error when the trial has already stopped by itself.
        & cmd.exe /c "taskkill /PID $($trial.Id) /T /F >nul 2>&1"
        $global:LASTEXITCODE = 0
        $trial.WaitForExit(10000) | Out-Null
    }

    Write-Host "== Switch $ServiceName to the new release"
    if (Test-Path -LiteralPath $previous) { Remove-Item -LiteralPath $previous -Recurse -Force }
    $existing = @($items | Where-Object { Test-Path -LiteralPath (Join-Path $DeployDir $_) })
    try {
        Stop-Site
        Move-Items $DeployDir $previous
        Move-Items $release $DeployDir
        Start-Site
    }
    catch {
        Write-Warning "Switching failed, putting the previous release back: $_"
        Stop-Site
        foreach ($item in $items) {
            $saved = Join-Path $previous $item
            $current = Join-Path $DeployDir $item
            $isSaved = Test-Path -LiteralPath $saved
            # Not moved yet when the switch failed, so it is still the previous one.
            if (-not $isSaved -and $existing -contains $item) { continue }
            try {
                if (Test-Path -LiteralPath $current) { Remove-Item -LiteralPath $current -Recurse -Force }
                if ($isSaved) { Move-WithRetry $saved $current }
            }
            catch { Write-Warning "Could not put back ${item}: $_" }
        }
        Start-Site
        throw 'Deployment failed. The previous release is running again.'
    }

    Remove-Item -LiteralPath $release -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "== Deployed. The previous release is kept in $previous"
}
finally {
    foreach ($file in $copiedSettings) { Remove-Item -LiteralPath $file -Force -ErrorAction SilentlyContinue }
    Pop-Location
}
