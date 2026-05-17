(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const harvest = () => {
    const items = [];
    const selectors = ['ytd-rich-item-renderer', 'ytd-video-renderer', 'ytd-grid-video-renderer'];
    for (const node of document.querySelectorAll(selectors.join(','))) {
      const titleA = node.querySelector('a#video-title-link, a#video-title, a[href*="/watch"], a[href*="/shorts/"]');
      if (!titleA) continue;
      const title = (titleA.getAttribute('title') || titleA.textContent || '').replace(/\s+/g, ' ').trim();
      const href = titleA.href;
      const channelA = node.querySelector('a.yt-simple-endpoint[href^="/@"], a.yt-simple-endpoint[href^="/channel/"], ytd-channel-name a');
      const channel = (channelA?.textContent || '').replace(/\s+/g, ' ').trim();
      const channelHref = channelA?.href || '';
      const text = (node.innerText || '').replace(/\s+/g, ' ').trim();
      const meta = [...node.querySelectorAll('#metadata-line span, .inline-metadata-item, span')]
        .map(x => (x.textContent || '').replace(/\s+/g, ' ').trim()).filter(Boolean);
      const published = meta.find(x => /ago|Streamed|Premiered|minutes?|hours?|days?|weeks?|months?|years?|秒前|分钟前|小时前|天前|周前|个月前|年前|昨天|今日|今天/i.test(x)) || '';
      if (title && href) items.push({ title, href, channel, channelHref, published, meta, text });
    }
    return items;
  };
  const byHref = new Map();
  for (let i = 0; i < 20; i++) {
    for (const item of harvest()) byHref.set(item.href, item);
    window.scrollBy(0, 1100);
    await wait(600);
  }
  return JSON.stringify([...byHref.values()], null, 2);
})()
