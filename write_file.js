const fs = require('fs');

// Read the current file
let content = fs.readFileSync('E:\\Our-World\\frontend\\src\\pages\\RelationshipCare.jsx', 'utf8');

// Replace mangled emoji sequences
const emojiMap = {
  // Mood emojis - mangled sequences from PowerShell UTF-8 misinterpretation
  '\u00B0\u00B8\u2019\u00AD': '\u{1F4AD}',  // ðŸ’­ → 💭 (thought balloon)
  '\u00B0\u2018\u00A1': '\u{1F60A}',       // ðŸ˜Š → 😊 (happy)
  '\u00B0\u2018\u2022': '\u{1F495}',       // ðŸ’• → 💕 (two hearts)
  '\u00B0\u00C3\u0093': '\u{1F60C}',       // ðŸ˜Œ → 😌 (relieved)
  '\u00B0\u00A2': '\u{1F622}',             // ðŸ˜¢ → 😢 (crying)
  '\u00B0\u00A4': '\u{1F624}',             // ðŸ˜¤ → 😤 (frustrated)
  '\u00B0\u00B0': '\u{1F600}',             // ðŸ˜° → 😀 (grinning)
  '\u00B0\u00B4': '\u{1F614}',             // ðŸ˜´ → 😔 (pensive)
  '\u00B0\u00AC': '\u{1F644}',             // ðŸ¬' → 🤒 (unwell)
  '\u00B0\u00B6': '\u{1F636}',             // ðŸ˜¶ → 😶 (numb)
  '\u00B0\u00A9': '\u{1F929}',             // ðŸ©' → 🤩 (star-struck)
  
  // Tab emojis
  '\u00B0\u00AD': '\u{1F4AD}',            // ðŸ’­ → 💭
  '\u00B0\u00A3': '\u{1F4AC}',            // ðŸ—£ → 🗣
  '\u00C3\u0093\u00AF\u00BF\u008F': '\u{2764}\uFE0F',  // â¤ï¸ → ❤️
  '\u00B0\u00A3': '\u{270D}',              // ðŸ™ → ✍
  '\u00B0\u009D': '\u{1F93C}',            // ðŸ¤ → 🤼
  '\u00B0\u008F': '\u{1F614}',            // ðŸ˜” → 😔 (using pensive as closest)
  '\u00B0\u009D': '\u{1F4DD}',            // ðŸ“ → 📝
  '\u00B0\u0093': '\u{1F319}',            // ðŸŒ™ → 🌙
};

// Apply replacements
Object.entries(emojiMap).forEach(([mangled, correct]) => {
  const count = (content.match(new RegExp(mangled.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
  content = content.split(mangled).join(correct);
  if (count > 0) {
    console.log(`Replaced ${count} occurrence(s) of mangled emoji`);
  }
});

fs.writeFileSync('E:\\Our-World\\frontend\\src\\pages\\RelationshipCare.jsx', content, 'utf8');
console.log('Done writing file. Length:', content.length, 'chars');
