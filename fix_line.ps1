$content = Get-Content -Raw 'E:\Our-World\frontend\src\pages\RelationshipCare.jsx'
$lines = $content -split "`n"

# Find line with TALK REQUESTS p tag
for ($i = 0; $i -lt $lines.Count; $i++) {
  if ($lines[$i] -match "TALK REQUESTS") {
    $lineNum = $i + 1  # 1-based
    Write-Host "Found TALK REQUESTS at line $lineNum"
    Write-Host "Line content: $($lines[$i])"
    
    # Check if previous line is empty or has </p>
    $prevLine = if ($i -gt 0) { $lines[$i-1] } else { $null }
    Write-Host "Previous line: $prevLine"
    break
  }
}

# Insert conditional wrapper before TALK REQUESTS line
$newContent = @()
for ($i = 0; $i -lt $lines.Count; $i++) {
  $newContent += $lines[$i]
  if ($lines[$i] -match "TALK REQUESTS") {
    # Insert conditional wrapper before this line
    $newContent += ''
    $newContent += '{activeTab === "talk" && ('
    $newContent += '  <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem" }}>'
    # Insert blank line after to maintain formatting
    $newContent += ''
  }
}

$content = $newContent -join "`n"
$content | Set-Content 'E:\Our-World\frontend\src\pages\RelationshipCare.jsx' -Encoding UTF8
Write-Host "Done"