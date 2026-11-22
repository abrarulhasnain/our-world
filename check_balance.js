const fs = require('fs');
const s = fs.readFileSync('E:\\Our-World\\frontend\\src\\pages\\RelationshipCare.jsx', 'utf8');
const lines = s.split('\n');
let depth = 0;
const opens = '{([';
const closes = ')]}';
const match = {')':'(', ']':'[', '}':'{'};
const stack = [];
for (let i = 0; i < lines.length; i++) {
  let line = lines[i];
  // remove string literals (double and single quoted), template literals
  line = line.replace(/`[^`]*`/g, '""');
  line = line.replace(/"([^"\\]|\\.)*"/g, '""');
  line = line.replace(/'([^'\\]|\\.)*'/g, "''");
  for (let c of line) {
    if (opens.includes(c)) { stack.push(c); depth++; }
    else if (closes.includes(c)) {
      if (stack.length === 0 || stack[stack.length-1] !== match[c]) {
        console.log('MISMATCH at line', (i+1), 'col expecting', match[c], 'got', c, '::', line.slice(0,90));
        stack.length = 0; depth = 0;
      } else { stack.pop(); depth--; }
    }
  }
}
console.log('final depth:', depth, 'stack:', stack);
