@echo off
setlocal
title SWC-SIDP Offline Server
set "SWC_APP_DIR=%~dp0"
set "SWC_BAT_PATH=%~f0"

powershell -NoProfile -ExecutionPolicy Bypass -Command "$code = ((Get-Content -LiteralPath $env:SWC_BAT_PATH -Raw) -split '(?m)^#__SWC_PS__\r?$')[1]; Invoke-Expression $code"
if errorlevel 1 (
  echo.
  echo Gagal menjalankan server lokal SWC-SIDP.
  pause
)
exit /b %errorlevel%

#__SWC_PS__
$ErrorActionPreference = 'Stop'

$appDir = $env:SWC_APP_DIR.TrimEnd('\')
$distDir = Join-Path $appDir 'dist'
$indexFile = Join-Path $distDir 'index.html'

if (-not (Test-Path -LiteralPath $indexFile)) {
  Write-Host ''
  Write-Host '[ERROR] Folder "dist" atau file "dist\index.html" tidak ditemukan.' -ForegroundColor Red
  Write-Host "Lokasi yang dicek: $distDir"
  Write-Host 'Pastikan buka-app.bat berada satu folder dengan folder dist.'
  Write-Host ''
  exit 1
}

$distFull = [System.IO.Path]::GetFullPath($distDir).TrimEnd('\') + '\'

$mimeTypes = @{
  '.html'  = 'text/html; charset=utf-8'
  '.htm'   = 'text/html; charset=utf-8'
  '.js'    = 'application/javascript; charset=utf-8'
  '.mjs'   = 'application/javascript; charset=utf-8'
  '.css'   = 'text/css; charset=utf-8'
  '.json'  = 'application/json; charset=utf-8'
  '.png'   = 'image/png'
  '.jpg'   = 'image/jpeg'
  '.jpeg'  = 'image/jpeg'
  '.gif'   = 'image/gif'
  '.svg'   = 'image/svg+xml'
  '.ico'   = 'image/x-icon'
  '.webp'  = 'image/webp'
  '.woff'  = 'font/woff'
  '.woff2' = 'font/woff2'
  '.ttf'   = 'font/ttf'
  '.wasm'  = 'application/wasm'
  '.txt'   = 'text/plain; charset=utf-8'
  '.xml'   = 'application/xml; charset=utf-8'
}

$listener = $null
$port = $null

foreach ($candidate in 8080..8099) {
  $testListener = New-Object System.Net.HttpListener
  $prefix = "http://localhost:$candidate/"
  $testListener.Prefixes.Add($prefix)
  try {
    $testListener.Start()
    $listener = $testListener
    $port = $candidate
    break
  } catch {
    $testListener.Close()
  }
}

if (-not $listener) {
  Write-Host ''
  Write-Host '[ERROR] Tidak ada port kosong di rentang 8080-8099.' -ForegroundColor Red
  exit 1
}

$url = "http://localhost:$port/"

Write-Host '========================================================' -ForegroundColor Cyan
Write-Host '  SWC-SIDP Offline Local Server' -ForegroundColor Green
Write-Host '========================================================' -ForegroundColor Cyan
Write-Host "  Alamat aplikasi : $url"
Write-Host "  Folder sumber   : $distDir"
Write-Host ''
Write-Host '  Biarkan jendela ini tetap terbuka selama dipakai.' -ForegroundColor Yellow
Write-Host '  Tutup jendela ini (atau tekan Ctrl+C) untuk berhenti.' -ForegroundColor Yellow
Write-Host '========================================================' -ForegroundColor Cyan
Write-Host ''

if ($env:SWC_NO_BROWSER -ne '1') {
  Start-Process $url
}

try {
  while ($listener.IsListening) {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response

    try {
      $rawPath = [System.Uri]::UnescapeDataString($request.Url.AbsolutePath)
      $relPath = $rawPath.TrimStart('/').Replace('/', '\')
      if ([string]::IsNullOrWhiteSpace($relPath)) {
        $relPath = 'index.html'
      }

      $candidatePath = [System.IO.Path]::GetFullPath((Join-Path $distFull $relPath))
      $insideDist = $candidatePath.StartsWith($distFull, [System.StringComparison]::OrdinalIgnoreCase)

      if (-not $insideDist) {
        $response.StatusCode = 403
        $response.Close()
        continue
      }

      if (Test-Path -LiteralPath $candidatePath -PathType Container) {
        $candidatePath = Join-Path $candidatePath 'index.html'
      }

      if (-not (Test-Path -LiteralPath $candidatePath -PathType Leaf)) {
        $extCheck = [System.IO.Path]::GetExtension($relPath)
        if ([string]::IsNullOrEmpty($extCheck)) {
          $candidatePath = $indexFile
        } else {
          $response.StatusCode = 404
          $notFound = [System.Text.Encoding]::UTF8.GetBytes('Not Found')
          $response.ContentLength64 = $notFound.Length
          $response.OutputStream.Write($notFound, 0, $notFound.Length)
          $response.Close()
          continue
        }
      }

      $ext = [System.IO.Path]::GetExtension($candidatePath).ToLowerInvariant()
      $contentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { 'application/octet-stream' }
      $response.ContentType = $contentType

      if ($ext -eq '.html' -or $ext -eq '.htm') {
        $response.Headers['Cache-Control'] = 'no-cache'
      } else {
        $response.Headers['Cache-Control'] = 'public, max-age=3600'
      }

      $fileInfo = New-Object System.IO.FileInfo($candidatePath)
      $response.StatusCode = 200
      $response.ContentLength64 = $fileInfo.Length

      if ($request.HttpMethod -ne 'HEAD') {
        $stream = [System.IO.File]::OpenRead($candidatePath)
        try {
          $stream.CopyTo($response.OutputStream)
        } finally {
          $stream.Dispose()
        }
      }

      $response.OutputStream.Close()
      $response.Close()
    } catch {
      try { $response.Abort() } catch {}
    }
  }
} finally {
  if ($listener) {
    try { $listener.Stop() } catch {}
    try { $listener.Close() } catch {}
  }
}
