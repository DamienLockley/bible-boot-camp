'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const script=fs.readFileSync(path.join(__dirname,'../apps/verify/return.js'),'utf8');
function run(search,agent='iPhone',visible=true) {
 const elements=new Map(),nav=[];
 const document={documentElement:{},visibilityState:visible?'visible':'hidden',
   getElementById(id){if(!elements.has(id))elements.set(id,{hidden:true});return elements.get(id)}};
 vm.runInNewContext(script,{document,navigator:{userAgent:agent},location:{search,assign:url=>nav.push(url)},URLSearchParams,setTimeout:f=>f()});
 return {button:elements.get('open-app'),nav,document};
}
for(const app of ['gtkj','library','gtkj.preview','library.preview'])test('correct app only: '+app,()=>{
 const target='org.endtimebiblestudies.'+app+'://account/verified';
 const result=run('?app='+app+'&lang=tl&token=never-forward');
 assert.equal(result.button.href,target);
 assert.equal(result.button.hidden,false);
 assert.equal(result.document.documentElement.lang,'tl');
 assert.deepEqual(result.nav,[target]);
 assert.deepEqual(run('?app='+app,'Desktop browser').nav,[]);
 assert.deepEqual(run('?app='+app,'Android',false).nav,[]);
});
test('reject invalid or missing app without navigation',()=>{
 for(const q of ['','?app=toString','?app=__proto__','?app=javascript%3Aalert(1)','?app=outside']){
   const r=run(q);assert.equal(r.button,undefined);assert.deepEqual(r.nav,[]);
 }
});
