'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
async function harness(lang,{available=true}={}){
 const fields=new Map(),calls=[],storageRemoved=[];
 function element(){return {style:{},hidden:false,value:'',textContent:'',firstChild:{textContent:''},addEventListener(){},setAttribute(){},close(){this.open=false},showModal(){this.open=true},querySelector(selector){if(!fields.has(selector))fields.set(selector,element());return fields.get(selector)}}}
 const button=element(),dialog=element();let created=0;let listener;
 const user={uid:'self',email:'test@example.invalid',emailVerified:true,
  async reauthenticateWithCredential(credential){calls.push('reauth');if(credential.password!=='correct-password')throw {code:'auth/invalid-credential'}},
  async getIdToken(refresh){assert.equal(refresh,true);calls.push('refresh')}
 };
 const auth={currentUser:user,onAuthStateChanged(fn){listener=fn},async signOut(){this.currentUser=null;calls.push('signout');listener(null)}};
 const db={collection:()=>({doc:()=>({get:async()=>({exists:true,data:()=>({progress:{completed:[]}})}),set:async()=>{}})})};
 const app={auth:()=>auth,firestore:()=>db,functions:()=>({httpsCallable:(name)=>async data=>{
   assert.equal(name,'gtkDeleteAccount');
   if(data.action==='status'){calls.push('status');if(!available)throw Error('not deployed');return {data:{available:true}}}
   assert.equal(data.confirmation,'DELETE');assert.equal(Object.keys(data).length,1);calls.push('delete');return {data:{deleted:true,cleanupPending:false}}
 }})};
 const firebase={apps:[app],app:()=>app,auth:{EmailAuthProvider:{credential:(email,password)=>({email,password})}},firestore:{FieldValue:{serverTimestamp:()=>0}}};
 const window={firebase,SITE_CONFIG:{firebaseConfig:{apiKey:'fixture'}},BIBLE_PROGRESS:{get:()=>({}),replace:()=>calls.push('clear-local')},dispatchEvent(){}};
 const document={createElement:()=>[button,dialog,element()][created++],querySelector:()=>({insertBefore(){}}),body:{append(){}},head:{append(){}}};
 const context={window,document,firebase,location:{search:'?account=manage',origin:'https://endtimebiblestudies.org',pathname:lang==='tl'?'/tl/':'/'},URLSearchParams,history:{replaceState(){}},localStorage:{removeItem:key=>storageRemoved.push(key)},Event:class{},console,setTimeout,clearTimeout};
 vm.runInNewContext(fs.readFileSync(path.join(root,lang==='tl'?'tl/account.js':'account.js'),'utf8'),context);
 listener(user);
 await tick();await tick();
 return {get:id=>dialog.querySelector('#'+id),button,dialog,auth,calls,storageRemoved};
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
  assert.deepEqual(h.storageRemoved,['discover-truth-v3','discover-truth-tl-v1']);
  assert.equal(h.auth.currentUser,null);
  assert.equal(h.get('accountDelete').hidden,true);
 });
 test(lang+' deletion remains hidden until deployed backend is available',async()=>{
  const h=await harness(lang,{available:false});
  assert.equal(h.get('accountDelete').hidden,true);
  assert.equal(h.calls.includes('delete'),false);
 });
}
