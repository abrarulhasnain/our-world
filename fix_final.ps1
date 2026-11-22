$content = Get-Content -Raw 'E:\Our-World\frontend\src\pages\RelationshipCare.jsx'

# Fix 1: Add Tab 2 Talk conditional wrapper
$oldTab2 = '"padding: 1.5rem" }}>
                     <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
                       <p className="section-eyebrow">TALK REQUESTS</p>'
$newTab2 = '{activeTab === "talk" && (
                <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", flexWrap: "wrap" }}>
                    <p className="section-eyebrow">TALK REQUESTS</p>'
$content = $content -replace [regex]::Escape($oldTab2), $newTab2

# Fix 2: Close Tab 2 conditional
$content = $content -replace '(?<=                  </motion.div>\n                </motion.div>\n              )\n]', ')')

$content | Set-Content 'E:\Our-World\frontend\src\pages\RelationshipCare.jsx' -Encoding UTF8
Write-Host "Fixed Tab 2"
