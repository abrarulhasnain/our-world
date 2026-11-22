$content = Get-Content -Raw 'E:\Our-World\frontend\src\pages\RelationshipCare.jsx'

# Fix Tab 2 Talk - add conditional wrapper
$content = $content -replace '(?<=                </p>\n                 \}\n               \}\n               \n               \s*)<motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem" }}>', 
              '{activeTab === "talk" && (\n                <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem" }}>'

# Fix Tab 3 Content - add conditional wrapper and motion.div wrapper
$content = $content -replace '(?<=               \}\n               \/\/\/\/ =============== TAB 3: CHECK-IN ================= ===\n               {activeTab === "checkin" && \(', 
              ')\n              {activeTab === "checkin" && (\n                <motion.div variants={listStagger} initial="hidden" animate="show">\n                  <motion.div variants={cardItem} className="glass-card" style={{ padding: "1.5rem", marginBottom: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>\n                    <p className="section-eyebrow">NEXT CHECK-IN</p>'

# Find the Tab 2 conditional closing
$content = $content -replace '(?<=                   </motion.div>\n                 </motion.div>\n               )\}', 
              '))}\n            </motion.div>\n          )}'

$content | Set-Content 'E:\Our-World\frontend\src\pages\RelationshipCare.jsx' -Encoding UTF8
Write-Host "Fixed. New length: $($content.Length) chars"
