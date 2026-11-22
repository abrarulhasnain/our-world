const fs = require('fs');
const c = fs.readFileSync('frontend/src/pages/RelationshipCare.jsx', 'utf8');
const lines = c.split('\n');
let fixedCount = 0;
for (let i = 0; i < lines.length; i++) {
  let line = lines[i];
  const newLine = line.replace(/\}\}">/g, '}}>');
  if (newLine !== line) {
    lines[i] = newLine;
    fixedCount++;
    console.log('Fixed line', i + 1);
  }
}
if (fixedCount > 0) {
  fs.writeFileSync('frontend/src/pages/RelationshipCare.jsx', lines.join('\n'), 'utf8');
  console.log('Total fixes:', fixedCount);
} else {
  console.log('No stray quotes found');
}
