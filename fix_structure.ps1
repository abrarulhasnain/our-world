$lines = Get-Content 'E:\Our-World\frontend\src\pages\RelationshipCare.jsx'
for ($i = 0; $i -lt $lines.Count; $i++) {
  if ($lines[$i] -match '^\s*<>$' -and $i -gt 800) {
    Write-Host "Fragment at line $($i+1)"
    $start = $i
    break
  }
}
$before = @()
for ($i = 0; $i -lt $start; $i++) { $before += $lines[$i] }
$after = @()
for ($i = $start; $i -lt $lines.Count; $i++) { $after += $lines[$i] }
Write-Host "Before count: $($before.Count)"
Write-Host "After count: $($after.Count)"
$before | Set-Content 'E:\Our-World\frontend\src\pages\RelationshipCare.jsx' -Encoding UTF8
(Get-Content 'E:\Our-World\frontend\src\pages\RelationshipCare.jsx') | Select-Object -Last 8