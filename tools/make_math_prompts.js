const fs = require('fs');
const path = require('path');

const videos = JSON.parse(fs.readFileSync('D:/work/竞品分析/slot_recent_filtered.json', 'utf8'));
const template = fs.readFileSync('D:/work/竞品分析/math_modules/GEMINI_MATH_EXTRACTION_PROMPT.md', 'utf8');
const dir = 'D:/work/竞品分析/gemini_reports/math_prompts';
fs.mkdirSync(dir, { recursive: true });

for (const [i, v] of videos.entries()) {
  const prompt = template
    .replaceAll('{{video_title}}', v.title)
    .replaceAll('{{channel}}', v.channel)
    .replaceAll('{{youtube_url}}', v.href)
    .replaceAll('{{published}}', v.published);
  fs.writeFileSync(path.join(dir, `${String(i + 1).padStart(2, '0')}.txt`), prompt);
}

console.log(`wrote ${videos.length} math prompts`);
