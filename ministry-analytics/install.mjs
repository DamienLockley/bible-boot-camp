import fs from 'node:fs';import path from 'node:path';
const roots=['index.html','tl','teachers-guide','bible-answers','creation','daniel','revelation'];
const tag='<script src="/ministry-analytics/config.js"></script><script src="/ministry-analytics/tracker.js" defer></script>';
function walk(p){if(!fs.existsSync(p))return;const s=fs.statSync(p);if(s.isDirectory()){for(const n of fs.readdirSync(p))if(!n.startsWith('_')&&!['assets','editor-backgrounds'].includes(n))walk(path.join(p,n));return}if(!p.endsWith('.html')||p.includes('review'))return;let h=fs.readFileSync(p,'utf8');if(h.includes('/ministry-analytics/tracker.js'))return;if(!/<\/body>/i.test(h))return;fs.writeFileSync(p,h.replace(/<\/body>/i,tag+'\n</body>'));console.log(p)}
for(const p of roots)walk(p);
