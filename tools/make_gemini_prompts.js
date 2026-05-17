const fs = require('fs');
const path = require('path');

const videos = JSON.parse(fs.readFileSync('D:/work/竞品分析/slot_recent_filtered.json', 'utf8'));
const dir = 'D:/work/竞品分析/gemini_reports/prompts';
fs.mkdirSync(dir, { recursive: true });

const base = '分析该youtube视频中所有的游戏名称，提供商，发布时间，玩法特色，从视频本身的内容中，结合互联网已有的信息，交叉验证，给出产品的相关数学机制，波动率，RTP以及核心玩法。';

videos.forEach((v, i) => {
  const prompt = [
    '请开启 Thinking/思考模式，逐步分析下面这个 YouTube 视频。',
    '',
    `视频标题：${v.title}`,
    `频道：${v.channel}`,
    `YouTube 链接：${v.href}`,
    `YouTube 显示发布时间：${v.published}`,
    '',
    base,
    '',
    '输出要求：',
    '1. 用中文输出。',
    '2. 明确列出识别到的游戏名称、提供商、发布时间、玩法特色。',
    '3. 对数学机制、波动率、RTP、核心玩法给出来源判断：来自视频内容、游戏官网/公开资料、或推断。',
    '4. 如果无法确认，请写“无法确认”，不要编造。',
    '5. 最后给一个“可复核来源/关键词”小节。'
  ].join('\n');
  fs.writeFileSync(path.join(dir, `${String(i + 1).padStart(2, '0')}.txt`), prompt);
});

console.log(`wrote ${videos.length} prompts`);
