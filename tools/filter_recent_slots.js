const fs = require('fs');

const vids = JSON.parse(fs.readFileSync('D:/work/竞品分析/subscription_videos.json', 'utf8'));
const channels = JSON.parse(fs.readFileSync('D:/work/竞品分析/slot_channels.json', 'utf8'));
const slotChannels = new Set(channels.map(c => {
  const m = c.text.match(/^(.+?)\s@/);
  return (m ? m[1] : c.text.split('@')[0].trim()).toLowerCase();
}));

const kw = /slot|slots|casino|gambl|jackpot|bonus buy|bonus buys|老虎机|老虎|打虎|dragon link|handpay|rtp|keno|roulette|blackjack|sweet bonanza|crypt/i;
const dateOk = /^(\d+\s+(minutes?|hours?) ago|Streamed \d+\s+hours? ago|1 day ago|Streamed 1 day ago|昨天|今天|今日|\d+\s*小时前|\d+\s*分钟前)$/i;
const map = new Map();

for (const v of vids) {
  const meta = v.meta || [];
  const title = meta[0] || v.title;
  const channel = meta[1] || v.channel || '';
  const published = v.published || meta.find(x => /ago|Streamed|昨天|今天|今日|小时前|分钟前/.test(x)) || '';
  const href = (v.href || '').replace(/&pp=.*$/, '').replace(/&t=.*$/, '');
  if (!href.includes('/watch') && !href.includes('/shorts')) continue;
  const isSlot = kw.test([title, channel, v.text, href].join(' ')) || slotChannels.has(channel.toLowerCase());
  if (!isSlot || !dateOk.test(published)) continue;
  if (!map.has(href)) map.set(href, { title, channel, published, href, raw: v });
}

const hits = [...map.values()];
fs.writeFileSync('D:/work/竞品分析/slot_recent_filtered.json', JSON.stringify(hits, null, 2));
console.log('hits', hits.length);
console.log(hits.map(x => `${x.published} | ${x.channel} | ${x.title} | ${x.href}`).join('\n'));
