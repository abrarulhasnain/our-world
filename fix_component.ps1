$lines = Get-Content 'E:\Our-World\frontend\src\pages\RelationshipCare.jsx'
# Find the second export default (duplicate) at line 358
$secondExport = $null
for ($i = 0; $i -lt $lines.Count; $i++) {
  if ($lines[$i] -match 'export default function RelationshipCare\(\)') {
    if ($secondExport -eq $null) {
      $secondExport = $i
    } else {
      $secondExport = $i
      break
    }
  }
}
Write-Host "First export at line: $($secondExport + 1)"
Write-Host "Total lines: $($lines.Count)"

# Keep only lines before the second export
$clean = $lines[0..($secondExport - 1)]
# Ensure the component has closing tags
$cleanedContent = $clean -join "`n"
# Remove trailing whitespace
$cleanedContent = $cleanedContent.TrimEnd()
# Add closing Fragment and component
$cleanedContent += "`n"
$cleanedContent += "            </>"
$cleanedContent += "          )"
$cleanedContent += "        </motion.div>"
$cleanedContent += "      </motion.div>"
$cleanedContent += "    </div>"
$cleanedContent += "  )"
$cleanedContent += "}"

$cleanedContent | Set-Content 'E:\Our-World\frontend\src\pages\RelationshipCare.jsx' -Encoding UTF8
Write-Host "Cleaned file written."
(Get-Content 'E:\Our-World\frontend\src\pages\RelationshipCare.jsx') | Select-Object -Last 10