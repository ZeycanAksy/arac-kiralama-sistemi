# baslat.ps1 ile acilan her seyi kapatir: Vite (5173), Django (8000) ve PostgreSQL.
# Kullanim:  powershell -ExecutionPolicy Bypass -File .\durdur.ps1

foreach ($port in 5173, 8000) {
    $listeners = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    foreach ($l in $listeners) {
        $p = Get-Process -Id $l.OwningProcess -ErrorAction SilentlyContinue
        if ($p) {
            Write-Host "Port $port kapatiliyor ($($p.ProcessName), pid $($p.Id))"
            Stop-Process -Id $p.Id -Force
        }
    }
}

& (Join-Path $PSScriptRoot 'scripts\stop-db.ps1')
Write-Host 'Hepsi durduruldu. (Acik kalan PowerShell pencerelerini kapatabilirsiniz.)'
