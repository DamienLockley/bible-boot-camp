const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const script=fs.readFileSync(path.join(root,'scripture-auto.js'),'utf8');
for(const lang of ['en','tl'])test('Bible Answers '+lang+' all listed references resolve in local Bible',()=>{
 const page=fs.readFileSync(path.join(root,'bible-answers',...(lang==='tl'?['tl']:[]),'index.html'),'utf8');
 assert.match(page,/<script[^>]+src="\/scripture-auto\.js\?v=3"/);
 const refs=[...page.matchAll(/<div class="refs"><strong>[^<]*<\/strong>(.*?)<\/div>/gs)];
 assert.equal(refs.length,38);
 const parser=script.slice(0,script.indexOf('const css=document.createElement'));
 // Extract the chapter fallback independently from the click handler.
 const chunk=script.slice(script.indexOf('const whole=/'),script.indexOf('\n   }\n }\n e.preventDefault'));
 const context={window:{},document:{documentElement:{lang}},location:{pathname:lang==='tl'?'/bible-answers/tl/':'/bible-answers/'}};
 vm.createContext(context);
 vm.runInContext(parser+'\n globalThis.resolve=function(ref){let keys;const match=find(ref,undefined)[0];if(match&&match.from===0&&match.to===ref.length)return match.verses;'+chunk+'\nreturn keys||[];};})();',context);
 const bible=lang==='en'?JSON.parse(fs.readFileSync(path.join(root,'teachers-guide/kjv-verses.json'),'utf8')):null;
 const meta=lang==='tl'?JSON.parse(fs.readFileSync(path.join(root,'tl/verses.json'),'utf8')):null;
 const cache=new Map();let total=0;
 for(const [,body] of refs){
  const links=[...body.matchAll(/<a\b[^>]*data-bible-ref="([^"]+)"[^>]*>([^<]+)<\/a>/g)];
  assert.equal(links.length,body.replace(/<[^>]+>/g,'').split(';').length);
  for(const [,ref,label] of links){total++;assert.equal(ref,label);const keys=context.resolve(ref);assert(keys?.length,'Unresolved '+ref);
   for(const key of keys){let data=bible;if(meta){const book=key.match(/^(.+?) \d+:/)[1],part=meta.bookParts[book];assert(part!==undefined,'Missing book '+book);if(!cache.has(part))cache.set(part,JSON.parse(fs.readFileSync(path.join(root,'tl/bible/part-'+part+'.json'),'utf8')));data=cache.get(part);}
    assert(data[key.replace(/^Song of Solomon /,lang==='en'?"Solomon's Song ":'Song of Solomon ')],'Missing verse '+key);
   }
  }
 }
 assert(total>=120);
});
