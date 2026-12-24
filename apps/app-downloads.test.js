const assert = require('node:assert/strict');
const {homeEdition,isApp,safeRelease,readManifest,getPortalURL,portalEdition,sourceStudy,languagePath}=require('./app-downloads.js');
const site='https://endtimebiblestudies.org';
for(const path of ['/','/tl/','/creation/','/creation/tl/index.html','/bible-answers/','/bible-answers/tl/','/steps-to-christ/','/steps-to-christ/tl/'])assert.equal(homeEdition(new URL(site+path)),'gtkj');
for(const path of ['/daniel/','/daniel/tl/','/revelation/','/teachers-guide/tl/'])assert.equal(homeEdition(new URL(site+path)),'library');
assert.equal(homeEdition(new URL(site+'/links/tl/')),'all');
for(const path of ['/creation/day-1.html','/#study-1','/teachers-guide/?study=1','/daniel/#chapter1','/apps/'])assert.equal(homeEdition(new URL(site+path)),null);
assert.equal(homeEdition(new URL(site+'/?utm_source=shared')),'gtkj');
assert(isApp('Mozilla ETBSMobileApp/1'));assert(!isApp('Mozilla Mobile Safari'));
const actual=readManifest(require('./releases.json'));
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
// The public manifest and the exact approved production binary must travel
// together. Every direct APK release must carry its byte size and checksum.
for(const edition of Object.keys(actual)){
  const release=actual[edition].android;
  if(!release||new URL(release.url).origin!==site)continue;
  const apk=path.join(__dirname,'downloads',path.basename(new URL(release.url).pathname));
  const bytes=fs.readFileSync(apk);
  assert.equal(bytes.length,release.sizeBytes,'Published APK size');
  assert.match(release.sha256,/^[a-f0-9]{64}$/,'Missing APK SHA-256');
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),release.sha256,'Published APK checksum');
  assert.match(release.signerSha256,/^[a-f0-9]{64}$/,'Missing publisher certificate fingerprint');
  if(edition==='gtkj')assert.equal(release.signerSha256,'f20cb4fec0b67ad05a4ee43964f510cb580b884505e47f7b650473706db395f4','GTKJ signing certificate must remain compatible with existing installations');
  if(edition==='library')assert.equal(release.signerSha256,'33126bcfe666c009652d7a9961ca9a71bcf6c7a24bfebf217e2fe0e7ec57f27d','ETBS-Library signing certificate must remain compatible with existing installations');
}
const none={status:'pending'};const pending=readManifest({schemaVersion:1,apps:{gtkj:{android:none,ios:none},library:{android:none,ios:none}}});assert.equal(pending.gtkj.android,null);assert.equal(pending.library.ios,null);
const ready={status:'released',version:'1.0.0',build:10,url:site+'/apps/downloads/gtkj-1.0.0.apk'};
assert(safeRelease(ready,'gtkj','android'));
assert(safeRelease({...ready,url:'https://play.google.com/store/apps/details?id=org.endtimebiblestudies.gtkj'},'gtkj','android'));
assert(safeRelease({...ready,url:'https://apps.apple.com/au/app/get-to-know-jesus/id123456789'},'gtkj','ios'));
for(const url of ['http://endtimebiblestudies.org/apps/downloads/app.apk','https://evil.test/app.apk',site+'/apps/downloads/app.apk?x=1',site+'/apps/downloads/../app.apk','https://play.google.com/store/apps/details?id=another'])assert(!safeRelease({...ready,url},'gtkj','android'),url);
assert(!safeRelease({...ready,build:-1},'gtkj','android'));
assert(!safeRelease({...ready,version:'0.1.3-preview'},'gtkj','android'));
assert.throws(()=>readManifest({schemaVersion:1,apps:{gtkj:{android:ready,ios:{status:'pending'}}}}));
assert.equal(getPortalURL('gtkj','android',true),site+'/apps/gtkj/?platform=android&lang=tl');
assert.equal(getPortalURL('library',null,false),site+'/apps/library/?lang=en');
assert.equal(getPortalURL('gtkj',null,true,'creation'),site+'/apps/gtkj/?lang=tl&from=creation');
assert.equal(getPortalURL('gtkj',null,false,'https://evil.test'),site+'/apps/gtkj/?lang=en');
assert.equal(portalEdition(new URL(site+'/apps/?edition=library')),'library');
assert.equal(portalEdition(new URL(site+'/apps/gtkj/?edition=library')),'gtkj');
assert.equal(portalEdition(new URL(site+'/apps/library/')),'library');
assert.equal(sourceStudy('gtkj','/creation/tl/index.html'),'creation');
assert.equal(sourceStudy('gtkj','/tl/'),'gtkj');
assert.equal(sourceStudy('library','/daniel/index.html'),'daniel');
assert.equal(sourceStudy('library','/creation/'),null);
assert.equal(languagePath('/',true),'/tl/');
assert.equal(languagePath('/creation/',true),'/creation/tl/');
assert.equal(homeEdition(new URL(site+'/daniel/?_refresh=123')),'library');
console.log('PASS: all 16 home routes, study-only exclusions, embedded-reader detection, pending-release and trusted-download validation.');

/* Execute the actual browser renderer and the delegated Links share handler in
   a minimal DOM harness. The production native share sheet is OS-managed. */
const vm=require('node:vm');
async function testQrSharing(tl){
  class Node{
    constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.className='';this.attributes={};this.textContent='';this.isConnected=true;this.classList={add(){},remove(){}};}
    append(...nodes){this.children.push(...nodes);for(const node of nodes)node.parentNode=this;}
    setAttribute(key,value){this.attributes[key]=value;}
    remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(n=>n!==this);this.isConnected=false;}
    closest(selector){return selector.includes('.app-qr-share')&&this.className==='app-qr-share'?this:null;}
  }
  const listeners={},head=new Node('head'),header=new Node('header'),main=new Node('main'),body=new Node('body');
  body.append(main);main.append(header);main.querySelector=selector=>selector==='header'?header:null;
  const doc={head,body,createElement:tag=>new Node(tag),createTextNode:text=>Object.assign(new Node('#text'),{textContent:text}),
    querySelector:selector=>selector==='main'?main:selector==='header'?header:null,
    getElementById:id=>head.children.find(n=>n.id===id)||null,
    addEventListener:(type,fn)=>(listeners[type]??=[]).push(fn)};
  const shared=[],copied=[],prompts=[];let mode='native';
  const navigator={userAgent:'Mobile Safari',share:async data=>{shared.push(data);if(mode==='cancel')throw Object.assign(Error('cancelled'),{name:'AbortError'});if(mode==='fallback')throw Error('unavailable');},
    clipboard:{writeText:async url=>copied.push(url)}};
  const pathname=tl?'/links/tl/':'/links/';
  const win={document:doc,navigator,location:{pathname,href:site+pathname},addEventListener(){},setTimeout(){},isSecureContext:true,prompt:(label,url)=>prompts.push(url)};
  const context=vm.createContext({window:win,document:doc,navigator,URL,fetch:async()=>({ok:false}),setTimeout(){}});
  const html=fs.readFileSync(path.join(__dirname,'..','links',...(tl?['tl']:[]),'index.html'),'utf8');
  const shareScript=Array.from(html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g),match=>match[1]).find(source=>source.includes('async function copyLink(url)'));
  assert(shareScript,'Links share handler must be present');
  vm.runInContext(shareScript,context);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'app-downloads.js'),'utf8'),context);
  const panel=header.children.find(node=>node.className.includes('app-qr-panel'));
  assert(panel&&panel.children.length===2);
  for(const [i,id] of ['gtkj','library'].entries()){
    const card=panel.children[i],open=card.children[0],actions=card.children[1],button=actions.children[1];
    const expected=site+'/apps/'+id+'/?lang='+(tl?'tl':'en');
    assert.equal(open.tagName,'a');assert.equal(open.href,expected);
    assert.equal(button.tagName,'button');assert.equal(button.type,'button');
    assert.equal(button.dataset.shareUrl,expected);
    assert.equal(button.textContent,tl?'Ibahagi':'Share');
    const click=()=>listeners.click[0]({target:button,preventDefault(){},stopPropagation(){}});
    mode='native';await click();assert.equal(shared.at(-1).url,expected);
    mode='fallback';await click();assert.equal(copied.at(-1),expected);
    assert.equal(button.textContent,tl?'Nakopya!':'Copied!');
    const count=copied.length;mode='cancel';await click();assert.equal(copied.length,count);
  }
}
(async()=>{
  await testQrSharing(false);await testQrSharing(true);
  console.log('PASS: both QR cards share the matching language-specific portal, use clipboard fallback, and respect cancellation.');
})().catch(error=>{console.error(error);process.exitCode=1;});
