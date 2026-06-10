$ErrorActionPreference = "Stop"

$TermuxHost = $env:TERMUX_HOST
$TermuxPort = if ($env:TERMUX_PORT) { $env:TERMUX_PORT } else { "8022" }
$TermuxUser = $env:TERMUX_USER
$RemoteScript = if ($env:TERMUX_DEPLOY_SCRIPT) { $env:TERMUX_DEPLOY_SCRIPT } else { "~/ur-search/scripts/deploy-termux.sh" }

if (-not $TermuxHost) {
  throw "TERMUX_HOST env var is required. Example: `$env:TERMUX_HOST='192.168.x.x'"
}

if (-not $TermuxUser) {
  throw "TERMUX_USER env var is required. Example: `$env:TERMUX_USER='u0_axxx'"
}

Write-Host "Deploying to ${TermuxUser}@${TermuxHost}:${TermuxPort}"
ssh -p $TermuxPort "$TermuxUser@$TermuxHost" "chmod +x $RemoteScript && $RemoteScript"
