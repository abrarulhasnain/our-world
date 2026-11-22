$path = 'E:\Our-World\frontend\src\pages\KnowMe.jsx'
$content = Get-Content $path -Raw

# Current corrupted line: const newCat = { key: `custom_${Date.now()}\`/\, emoji: ... }
# Replace the entire current newCat block with correct multi-line version

$old = @'
    const newCat = { key: `custom_${Date.now()}`/`, emoji: newCustomEmoji || "⚙️",
      label: customCategoryName.trim()
    }
'@

$new = @'
    const newCat = {
      key: `custom_${Date.now()}`,
      emoji: newCustomEmoji || "⚙️",
      label: customCategoryName.trim()
    }
'@

if ($content -like "*key: `custom_${Date.now()}`#*label: customCategoryName.trim()*") {
    $content = $content -replace [regex]::Escape($old), $new
    "Fixed"
} else {
    "Pattern NOT found - checking current content"
}

Set-Content $path -Value $content -Encoding UTF8
"done"
