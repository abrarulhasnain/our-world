const fs = require('fs');
const c = fs.readFileSync('frontend/src/pages/RelationshipCare.jsx', 'utf8');
const lines = c.split('\n');
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('}}" >') || lines[i].includes('}}">')) {
    console.log('Line', i + 1, 'has stray quote pattern');
  }
}
console.log('Done checking');
