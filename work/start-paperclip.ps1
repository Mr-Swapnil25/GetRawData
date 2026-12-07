$ErrorActionPreference = 'Stop'
$toolsDirectory = Join-Path $env:LOCALAPPDATA 'GetRawData\engineering-961fa305'
$runtimeBin = Join-Path $toolsDirectory 'node_modules\node\bin'
$instanceDirectory = Join-Path $toolsDirectory 'paperclip-data'
$env:Path = "$runtimeBin;$env:Path"
Set-Location -LiteralPath $toolsDirectory
& (Join-Path $runtimeBin 'node.exe') 'C:\Program Files\nodejs\node_modules\npm\bin\npx-cli.js' --yes paperclipai@2026.1117.0 run --data-dir $instanceDirectory
exit $LASTEXITCODE
