$content = Get-Content -Raw 'E:\Our-World\frontend\src\pages\RelationshipCare.jsx'

# Replace Tab 2 block - add conditional wrapper
$oldTab2 = '<motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem" }}>
                     <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
                       <p className="section-eyebrow">TALK REQUESTS</p>'

$newTab2 = '{activeTab === "talk" && (
                <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
                    <p className="section-eyebrow">TALK REQUESTS</p>'

if ($content -match [regex]::Escape($oldTab2)) {
  $content = $content -replace [regex]::Escape($oldTab2), $newTab2
  Write-Host "Fixed Tab 2"
} else {
  Write-Host "Tab 2 pattern not found"
}

$content | Set-Content 'E:\Our-World\frontend\src\pages\RelationshipCare.jsx' -Encoding UTF8