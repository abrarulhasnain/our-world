$content = Get-Content -Raw 'E:\Our-World\frontend\src\pages\RelationshipCare.jsx'
$lines = $content -split "`n"
$newContent = @()

for ($i = 0; $i -lt $lines.Count; $i++) {
  # Insert conditional before TALK REQUESTS line
  if ($lines[$i] -match "TALK REQUESTS") {
    # Insert blank line and conditional before this line
    if ($i -gt 0 -and $newContent[-1] -ne '') {
      $newContent += ''
    }
    $newContent += '{activeTab === "talk" && ('
    $newContent += '  <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem" }}>'
    $newContent += ''
  }
  $newContent += $lines[$i]
}

$content = $newContent -join "`n"
$content | Set-Content 'E:\Our-World\frontend\src\pages\RelationshipCare.jsx' -Encoding UTF8
Write-Host "Done"