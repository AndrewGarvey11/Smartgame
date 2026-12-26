// Bundle the same mission into one self-contained, offline review HTML.
// This is a private review artifact; it never includes the city scene or external assets.
import {build} from 'vite';
import {writeFile,mkdir} from 'node:fs/promises';
const result=await build({
 configFile:false,
 logLevel:'warn',
 build:{write:false,lib:{entry:'scripts/wafer-preview.js',name:'WaferPreview',formats:['iife'],fileName:'wafer-preview'},minify:true,cssMinify:true}
});
const items=(Array.isArray(result)?result:[result]).flatMap(r=>r.output);
const js=items.find(o=>o.type==='chunk'&&o.fileName.endsWith('.js'))?.code;
const css=items.find(o=>o.type==='asset'&&o.fileName.endsWith('.css'))?.source;
if(!js||!css)throw new Error('Missing preview bundle output');
const cover=`<style>body{background:#102a38;color:#fff;display:grid;place-items:center;padding:20px;text-align:center}main{width:min(100%,490px);border:1px solid #49707a;background:#153d48;padding:28px;border-radius:18px}main p{color:#c5d9db;line-height:1.5;font-size:15px;margin-bottom:20px}main h1{margin:8px 0;font-size:35px}.wd-primary#launch-review{min-height:49px}</style><main><p>CHIP CITY · PRIVATE STANDALONE REVIEW</p><h1>Wafer Detective</h1><p>Explore the original lab mission offline. The 3D city is not included in this single-file review. No account is required.</p><button class="wd-primary" id="launch-review">Open Wafer Detective</button></main>`;
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Wafer Detective — Standalone Review</title><style>${String(css).replace(/<\/style/gi,'<\\/style')}</style></head><body>${cover}<script>${js.replace(/<\/script/gi,'<\\/script')}</script></body></html>`;
await mkdir('review',{recursive:true});await writeFile('review/wafer-detective.html',html);
console.log('Generated review/wafer-detective.html ('+Buffer.byteLength(html)+' bytes)');
