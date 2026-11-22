const fs = require('fs');
let c = fs.readFileSync('src/pages/KnowMe.jsx', 'utf8');
const lines = c.split('\n');
let line = lines[587];
console.log('BEFORE:', JSON.stringify(line));
// Remove the garbage backslash before backtick and after )
line = line.replace(new RegExp('`custom_\${Date.now()}`' + '\\\`' , 'g'), '`custom_${Date.now()}`');
lines[587] = line;
fs.writeFileSync('src/pages/KnowMe.jsx', lines.join('\n'));
console.log('AFTER:', JSON.stringify(lines[587]));
