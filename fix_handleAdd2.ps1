$path = 'E:\Our-World\frontend\src\pages\KnowMe.jsx'
$content = [System.IO.File]::ReadAllText($path)

# Remove the garbage /s+/g, "_") that got left behind
$old = '/s+/g, "_"),'
$new = '`,'

if ($content.Contains($old)) {
    $content = $content.Replace($old, $new)
    "Fixed: removed garbage replace() remnant"
} else {
    "Pattern NOT found"
}

# Now fix the structure: put emoji and label on separate lines with proper indentation
# Current: { key: `custom_${Date.now()}`, emoji: newCustomEmoji || "⚙️",
#           label: customCategoryName.trim()
#         }
$old2 = '{ key: `custom_${Date.now()}`, emoji: newCustomEmoji || "⚙️",'
$new2 = '{\n      key: `custom_${Date.now()}`,\n      emoji: newCustomEmoji || "⚙️",'

if ($content.Contains($old2)) {
    $content = $content.Replace($old2, $new2)
    "Fixed: restructured object"
} else {
    "Object pattern NOT found"
}

[System.IO.File]::WriteAllText($path, $content)
"done"
