const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const node = 'C:/Users/StarL/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe';
const helper = 'D:/work/竞品分析/tools/cdp_helper.mjs';
const promptDir = process.argv[2] || 'D:/work/竞品分析/gemini_reports/prompts';
const outDir = 'D:/work/竞品分析/gemini_reports';
const prefix = process.argv[3] || 'raw';
const start = Number(process.argv[4] || 2);
const end = Number(process.argv[5] || 18);

for (let i = start; i <= end; i++) {
  const n = String(i).padStart(2, '0');
  const prompt = path.join(promptDir, `${n}.txt`);
  const out = path.join(outDir, `${prefix}_${n}.json`);
  if (fs.existsSync(out)) {
    console.log(`skip ${n}`);
    continue;
  }
  console.log(`running ${n}`);
  const res = spawnSync(node, [helper, 'gemini-prompt', prompt, out], {
    stdio: 'inherit',
    timeout: 8 * 60 * 1000
  });
  if (res.status !== 0) {
    console.error(`failed ${n}`, res.status, res.signal);
    process.exit(res.status || 1);
  }
}
