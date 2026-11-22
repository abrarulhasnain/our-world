const fs = require('fs');
let content = fs.readFileSync('E:\\Our-World\\frontend\\src\\pages\\RelationshipCare.jsx', 'utf8');

// Replace mangled emoji sequences - these are Latin-1 chars that resulted from
// PowerShell misinterpreting UTF-8 bytes
const replacements = [
  ['ðŸ’­', '💭'],   // Mood
  ['ðŸ˜Š', '😊'],   // happy
  ['ðŸ’•', '💕'],   // loved
  ['ðŸ˜Œ', '😌'],   // peaceful
  ['ðŸ˜¢', '😢'],   // sad
  ['ðŸ˜¤', '😤'],   // frustrated
  ['ðŸ˜°', '😰'],   // anxious
  ['ðŸ˜´', '😴'],   // tired
  ['ðŸ¤’', '🤒'],   // unwell
  ['ðŸ˜¶', '😶'],   // numb
  ['ðŸ¤©', '🤩'],   // excited
  ['ðŸ—£', '🗣'],   // Talk
  ['â¤ï¸', '❤️'], // Check-in
  ['ðŸ™', '🙏'],   // Appreciation
  ['ðŸ¤', '🤝'],   // Misunderstanding
  ['ðŸ˜”', '😔'],   // Bothered Me
  ['ðŸ“', '📝'],   // Apology
  ['ðŸŒ™', '🌙'],   // Invisible Mode
];

let totalReplacements = 0;
replacements.forEach(([from, to]) => {
  const count = (content.split(from)).length - 1;
  content = content.split(from).join(to);
  totalReplacements += count;
  if (count > 0) console.log('Replaced', count, 'of:', from);
});

fs.writeFileSync('E:\\Our-World\\frontend\\src\\pages\\RelationshipCare.jsx', content, 'utf8');
console.log('Total replacements:', totalReplacements);
