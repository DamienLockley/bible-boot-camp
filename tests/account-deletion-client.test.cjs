'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
async function harness(lang,{available=true,native=false}={}){
 const fields=new Map(),calls=[],storageRemoved=[],storage=new Map(),signals=[],writes=[];
 const key=lang==='en'?'discover-truth-v3':'discover-truth-tl-v1';
 let progress={completed:[],notes:{}};
 function element(){return {style:{},hidden:false,value:'',textContent:'',firstChild:{textContent:''},addEventListener(){},setAttribute(){},close(){this.open=false},showModal(){this.open=true},querySelector(selector){if(!fields.has(selector))fields.set(selector,element());return fields.get(selector)}}}
 const button=element(),dialog=element();let created=0;let listener;
 const user={uid:'self',email:'test@example.invalid',emailVerified:true,
  async reauthenticateWithCredential(credential){calls.push('reauth');if(credential.password!=='correct-password')throw {code:'auth/invalid-credential'}},
  async getIdToken(refresh){assert.equal(refresh,true);calls.push('refresh')}
 };
 const auth={currentUser:user,onAuthStateChanged(fn){listener=fn},async signOut(){this.currentUser=null;calls.push('signout');listener(null)}};
 const db={collection:collection=>({doc:uid=>({get:async()=>({exists:uid==='self',data:()=>({progress:{completed:['study-1'],notes:{'study-1':'private'},tagalog:{completed:['study-1'],notes:{'study-1':'private'}}}})}),set:async(data)=>{writes.push({uid,data})}})})};
 const app={auth:()=>auth,firestore:()=>db,functions:()=>({httpsCallable:(name)=>async data=>{
   assert.equal(name,'gtkDeleteAccount');
   if(data.action==='status'){calls.push('status');if(!available)throw Error('not deployed');return {data:{available:true}}}
   assert.equal(data.confirmation,'DELETE');assert.equal(Object.keys(data).length,1);calls.push('delete');return {data:{deleted:true,cleanupPending:false}}
 }})};
 const firebase={apps:[app],app:()=>app,auth:{EmailAuthProvider:{credential:(email,password)=>({email,password})}},firestore:{FieldValue:{serverTimestamp:()=>0}}};
 const window={firebase,SITE_CONFIG:{firebaseConfig:{apiKey:'fixture'}},BIBLE_PROGRESS:{get:()=>progress,replace:data=>{progress=JSON.parse(JSON.stringify(data));storage.set(key,JSON.stringify(progress));calls.push('clear-local')}},dispatchEvent(){}};
 const document={createElement:()=>[button,dialog,element()][created++],querySelector:()=>({insertBefore(){}}),body:{append(){}},head:{append(){}}};
 const context={window,document,firebase,location:{search:'?account=manage',origin:'https://endtimebiblestudies.org',pathname:lang==='tl'?'/tl/':'/',assign:url=>signals.push(url)},navigator:{userAgent:native?'ETBSMobileApp/1 ETBSAuth/2 ETBSAnalytics/no':'Browser'},URLSearchParams,history:{replaceState(){}},localStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value),removeItem:key=>{storageRemoved.push(key);storage.delete(key)}},Event:class{},console,setTimeout,clearTimeout};
 vm.runInNewContext(fs.readFileSync(path.join(root,lang==='tl'?'tl/account.js':'account.js'),'utf8'),context);
 listener(user);
 await tick();await tick();
 return {get:id=>dialog.querySelector('#'+id),button,dialog,auth,calls,storageRemoved,storage,signals,writes,progress:()=>progress,signin:async u=>{auth.currentUser=u;listener(u);await tick();await tick()}};
}
for(const lang of ['en','tl']){
 test(lang+' deletion requires password and explicit confirmation, clears own progress only on success',async()=>{
  const h=await harness(lang);
  assert.equal(h.dialog.open,true);assert.equal(h.get('accountDelete').hidden,false);
  h.get('accountDelete').onclick();h.get('accountBack').onclick();
  assert.equal(h.calls.includes('delete'),false);
  h.get('accountDelete').onclick();
  h.get('accountPassword').value='wrong-password';
  await h.get('accountForm').onsubmit({preventDefault(){}});
  assert.equal(h.calls.includes('delete'),false);
  assert.equal(h.get('accountPassword').value,'');
  h.get('accountPassword').value='correct-password';
  await h.get('accountForm').onsubmit({preventDefault(){}});
  assert.deepEqual(h.calls.filter(x=>['reauth','refresh','delete','signout'].includes(x)),['reauth','reauth','refresh','delete','signout']);
  assert.ok(h.storageRemoved.includes('discover-truth-v3'));assert.ok(h.storageRemoved.includes('discover-truth-tl-v1'));assert.ok(h.storageRemoved.includes('etbs-progress-owner-v2'));assert.ok(h.storageRemoved.includes('etbs-progress-backup-v2:self:discover-truth-v3'));
  assert.equal(h.auth.currentUser,null);
  assert.equal(h.get('accountDelete').hidden,true);
 });
 test(lang+' deletion remains hidden until deployed backend is available',async()=>{
  const h=await harness(lang,{available:false});
  assert.equal(h.get('accountDelete').hidden,true);
  assert.equal(h.calls.includes('delete'),false);
 });
}

for(const lang of ['en','tl'])test(lang+' logout clears visible progress; different verified user starts clean; original user restores their progress',async()=>{
 const h=await harness(lang,{native:true});
 assert.deepEqual(h.progress().completed,['study-1']);
 assert.equal(h.progress().notes['study-1'],'private');
 await h.get('accountLogout').onclick();
 assert.deepEqual(h.progress().completed,[]);
 assert.deepEqual(h.progress().notes,{});
 assert.equal(h.signals.at(-1),'https://endtimebiblestudies.org/?etbsNativeSession=signedout');
 assert.equal(h.storage.get('etbs-progress-owner-v2'),undefined);
 await h.signin({uid:'other',email:'other@example.invalid',emailVerified:true});
 assert.deepEqual(h.progress().completed,[]);
 assert.deepEqual(h.progress().notes,{});
 assert.equal(h.storage.get('etbs-progress-owner-v2'),'other');
 await h.get('accountLogout').onclick();
 await h.signin({uid:'self',email:'test@example.invalid',emailVerified:true});
 assert.deepEqual(h.progress().completed,['study-1']);
 assert.equal(h.progress().notes['study-1'],'private');
});
