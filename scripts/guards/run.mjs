#!/usr/bin/env node
// npm run guard — 對「相對 pre-css-reset 有變更」的 src/**/*.js(x) 同時跑 layout-guard 與 logic-guard。
// 用法：npm run guard                 （全部變更檔）
//       npm run guard -- <file...>    （只跑指定檔）
//       GUARD_BASE=<ref> 可改比對基準。
import { spawnSync } from 'node:child_process';
import { changedFiles, ROOT } from './lib.mjs';

const given = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const flags = process.argv.slice(2).filter((a) => a.startsWith('--'));
const files = given.length ? given : changedFiles();
if (!files.length) { console.log('guard: 沒有變更檔'); process.exit(0); }
console.log(`guard: ${files.length} 個檔案\n`);
let code = 0;
for (const g of ['layout-guard.mjs', 'logic-guard.mjs']) {
  console.log(`── ${g} ──`);
  const r = spawnSync('node', [`scripts/guards/${g}`, ...flags, ...files], { cwd: ROOT, stdio: 'inherit' });
  if (r.status) code = 1;
  console.log();
}
process.exit(code);
