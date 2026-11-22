const fs = require('fs');
let content = fs.readFileSync('src/pages/KnowMe.jsx', 'utf8');

const fixes = [
  { search: 'ðŸ§ ', replace: '🧠' },
  { search: 'ðŸ’ ', replace: '💭' },
  { search: 'ðŸ‘ ', replace: '👁' },
  { search: 'ðŸŒ™', replace: '🌙' },
  { search: 'ðŸ˜Š', replace: '😊' },
  { search: 'ðŸŒ¸', replace: '🌸' },
  { search: 'ðŸ˜¤', replace: '😤' },
  { search: 'ðŸ’', replace: '💝' },
  { search: 'ðŸŽµ', replace: '🍜' },
  { search: 'ðŸ“š', replace: '🎵' },
  { search: 'âœˆï¸', replace: '✔' },
  { search: 'ðŸ ', replace: '🏠' },
  { search: 'â­', replace: '⭐' },
  { search: 'ðŸŽ', replace: '🎬' },
  { search: 'ðŸ’Œ', replace: '🎭' },
  { search: 'ðŸ¤—', replace: '🎫' },
  { search: 'ðŸ°', replace: '☕' },
  { search: 'â˜•', replace: '🌊' },
  { search: 'ðŸŒŠ', replace: '🌈' },
  { search: 'ðŸŽˆ', replace: '🎬' },
  { search: 'ðŸŽ­', replace: '🎭' },
  { search: 'ðŸŽ¬', replace: '🎭' },
  { search: 'ðŸ“¸', replace: '🎭' },
  { search: 'ðŸŒº', replace: '🚀' },
  { search: 'ðŸ¦‹', replace: '🚀' },
  { search: 'ðŸŒˆ', replace: '🧸' },
  { search: 'â„ï¸', replace: '❄️' },
  { search: 'ðŸ”¥', replace: '🎉' },
  { search: 'ðŸ’«', replace: '🎁' },
  { search: 'ðŸŽ¯', replace: '🎯' },
  { search: 'ðŸ†', replace: '🏆' },
  { search: 'ðŸ’Ž', replace: '💎' },
  { search: 'ðŸŒ»', replace: '🌸' },
  { search: 'ðŸ“', replace: '☀️' },
  { search: 'ðŸŽ€', replace: '🌙' },
  { search: 'ðŸ§¸', replace: '🎈' },
  { search: 'ðŸŒ™', replace: '🌙' },
  { search: 'âœ¨', replace: '✨' },
  { search: 'ðŸ’–', replace: '💌' },
];

let fixedCount = 0;
for (const fix of fixes) {
  const count = (content.match(new RegExp(fix.search.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\$1'), 'g')) || []).length;
  if (count > 0) {
    content = content.split(fix.search).join(fix.replace);
    console.log('Fixed', count, 'occurrences of:', JSON.stringify(fix.search));
    fixedCount++;
  }
}
console.log('Total fixes:', fixedCount);

fs.writeFileSync('src/pages/KnowMe.jsx', content, 'utf8');
console.log('Saved successfully');