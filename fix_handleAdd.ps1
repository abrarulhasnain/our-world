$path = 'E:\Our-World\frontend\src\pages\KnowMe.jsx'
$content = [System.IO.File]::ReadAllText($path)

# Fix line 588: remove .replace() from key
$old1 = 'key: `custom_${Date.now()}`.replace(/\\s+/g, "_"),'
$new1 = 'key: `custom_${Date.now()}`,'

# Fix line 589: add .trim() to label
$old2 = 'label: customCategoryName'
$new2 = 'label: customCategoryName.trim()'

if ($content.Contains($old1)) {
    $content = $content.Replace($old1, $new1)
    "Fixed key line"
} else {
    "Key line NOT found"
}

if ($content.Contains($old2)) {
    $content = $content.Replace($old2, $new2)
    "Fixed label line"
} else {
    "Label line NOT found"
}

[System.IO.File]::WriteAllText($path, $content)
"done"
