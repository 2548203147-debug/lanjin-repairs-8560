'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=k=>fs.readFileSync(path.join(__dirname,k),'utf8');
const args=process.argv.slice(2);
if(args.length>1||args.length===1&&args[0]!=='--check')throw Error('仅支持 --check 或无参数');
const bank={CSS:read('src/site.css'),BAY:JSON.stringify(JSON.parse(read('input/bay.json'))).replace(/</g,'\\u003c'),MODEL:read('src/civic.js'),MAP:read('src/harbour.js'),VIEW:read('src/ui.js')};
const out=read('src/index.html').replace(/\/\*([A-Z]+)\*\//g,(_,k)=>bank[k]);
if(out.includes('/*MODEL*/')||/(\bsrc\s*=|@import|https?:\/\/(?!www.w3.org\/2000\/svg)|fetch\s*\(|XMLHttpRequest)/i.test(out))throw Error('入口检查失败');
if(args.length){if(out!==read('index.html'))throw Error('入口与源文件不一致');}
else fs.writeFileSync(path.join(__dirname,'index.html'),out);
console.log('岚津入口已'+(args.length?'核对':'构建'));
