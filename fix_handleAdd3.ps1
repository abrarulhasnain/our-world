$path = 'E:\Our-World\frontend\src\pages\KnowMe.jsx'
$content = [System.IO.File]::ReadAllText($path)

# Fix the broken key line - remove garbage and format properly
$old = 'const newCat = { key: `custom_${Date.now()}`/\\`, emoji: newCustomEmoji || "⚙️",'
$new = '    const newCat = {
      key: `custom_${Date.now()}`,
      emoji: newCustomEmoji || "⚙️",
      label: customCategoryName.trim()
    }'

if ($content.Contains($old)) {
    $content = $content.Replace($old, $new)
    "Fixed key line"
} else {
    "Pattern NOT found"
}

[System.IO.File]::WriteAllText($path, $content)
"done"
