$Port = if ($args.Count -gt 0) { [int]$args[0] } else { 8080 }

$ErrorActionPreference = "Stop"

$buildDir = Join-Path $env:TEMP "imdb-java-build"
New-Item -ItemType Directory -Force $buildDir | Out-Null
$sources = Get-ChildItem -Path src -Recurse -Filter *.java | ForEach-Object { $_.FullName }

if (-not $sources) {
    throw "No Java source files found under src."
}

Write-Host "Compiling Java sources..."
javac -d $buildDir $sources
Write-Host "Starting app on http://localhost:$Port"
java -cp $buildDir imdb.app.ImdbMovieApp $Port
