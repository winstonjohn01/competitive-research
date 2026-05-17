(async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 18; i++) {
    window.scrollTo(0, document.documentElement.scrollHeight);
    await wait(700);
  }
  const seen = new Map();
  for (const a of document.querySelectorAll('a[href*="/@"] , a[href*="/channel/"]')) {
    const href = a.href.split('?')[0];
    const text = (a.innerText || a.textContent || '').replace(/\s+/g, ' ').trim();
    if (!seen.has(href) || text.length > seen.get(href).text.length) {
      seen.set(href, { href, text });
    }
  }
  const channels = [...seen.values()].filter(x => x.text && !x.href.includes('/watch'));
  return JSON.stringify(channels, null, 2);
})()
