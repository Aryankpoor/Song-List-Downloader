param([string] $Python = 'python', [string] $DependencyPath)

$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath $PSScriptRoot
$originalPythonPath = $env:PYTHONPATH
try {
    if ($DependencyPath) {
        $env:PYTHONPATH = (Resolve-Path -LiteralPath $DependencyPath).Path
    }
    $node = (Get-Command node.exe -CommandType Application | Select-Object -First 1).Source
    $ffmpeg = & $Python -c 'from imageio_ffmpeg import get_ffmpeg_exe; print(get_ffmpeg_exe())'
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $ffmpeg -PathType Leaf)) {
        throw 'The FFmpeg binary is missing. Install requirements.txt first.'
    }
    # yt-dlp and FFmpeg must both find the application-owned executables in the bundle.
    $staging = Join-Path $PSScriptRoot 'build\binaries'
    New-Item -ItemType Directory -Path $staging -Force | Out-Null
    $bundledFfmpeg = Join-Path $staging 'ffmpeg.exe'
    Copy-Item -LiteralPath $ffmpeg -Destination $bundledFfmpeg -Force

    $bundleOptions = @(
        '--noconfirm', '--onefile', '--windowed', '--name', 'Downloader', '--distpath', 'dist/windows',
        '--icon', 'downloader/icon.ico', '--add-data', 'downloader/icon.ico:downloader',
        '--collect-all', 'yt_dlp', '--collect-all', 'yt_dlp_ejs',
        '--collect-data', 'certifi', '--hidden-import', 'openpyxl',
        '--exclude-module', 'imageio_ffmpeg', '--exclude-module', 'numpy', '--exclude-module', 'PIL',
        '--add-binary', ($node + ':bin'), '--add-binary', ($bundledFfmpeg + ':bin')
    )
    & $Python -m PyInstaller @bundleOptions app.py
    if ($LASTEXITCODE -ne 0) { throw 'PyInstaller failed.' }
} finally {
    $env:PYTHONPATH = $originalPythonPath
    Pop-Location
}
