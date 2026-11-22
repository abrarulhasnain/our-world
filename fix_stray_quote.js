const fs = require('fs');
const c = fs.readFileSync('frontend/src/pages/RelationshipCare.jsx', 'utf8');
const lines = c.split('\n');
const line = lines[358];
const idx = line.indexOf('lineHeight: 1 }}');
if (idx >= 0) {
  const after = line.substring(idx + 16);
  if (after.startsWith('" >')) {
    lines[358] = line.substring(0, idx + 16) + '>' + after.substring(3);
    fs.writeFileSync('frontend/src/pages/RelationshipCare.jsx', lines.join('\n'), 'utf8');
    console.log('Fixed: removed stray quote');
  } else if (after.startsWith('"') && after[1] === '>') {
    lines[358] = line.substring(0, idx + 16) + '>' + after.substring(2);
    fs.writeFileSync('frontend/src/pages/RelationshipCare.jsx', lines.join('\n'), 'utf8');
    console.log('Fixed: removed stray quote (no space)');
  } else {
    console.log('Pattern not found, after }}:', JSON.stringify(after.substring(0, 10)));
  }
} else {
  console.log('lineHeight: 1 }} not found');
}
