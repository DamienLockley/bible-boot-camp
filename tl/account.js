/* Pagkilala kay Hesus: Firebase Authentication and Firestore account sync.
   Firebase client configuration is public; never place service-account or Resend
   secrets in browser code. */
(()=>{'use strict';
const conf=window.SITE_CONFIG||{};
let auth=null,db=null,current=null,hydrating=false,authFlow=false,view='signin',syncTimer=null;
let actionCode='',actionMode='';
// The raw study keys are shared by every user of this browser. Associate
// them with the verified Firebase UID and stash progress before changing users.
const progressKeys=['discover-truth-v3','discover-truth-tl-v1'];
const activeProgressKey='discover-truth-tl-v1';
const progressOwnerKey='etbs-progress-owner-v2';
const nativeApp=/ETBSMobileApp\//.test(typeof navigator!=='undefined'?navigator.userAgent||'':'');
const nativeSessionV2=nativeApp&&/ETBSAuth\/2(?:\s|$)/.test(typeof navigator!=='undefined'?navigator.userAgent||'':'');
// Only an updated native app advertises its own return route. A normal browser
// or an older installed app keeps the existing, unmodified verification URL.
const nativeReturnEdition=nativeApp?(typeof navigator!=='undefined'?navigator.userAgent||'':'').match(/(?:^|\s)ETBSReturn\/(gtkj(?:\.preview)?|library(?:\.preview)?)(?:\s|$)/)?.[1]:null;
function verificationContinueUrl(){
 return nativeReturnEdition
   ? location.origin+'/apps/verify/?app='+nativeReturnEdition+'&lang=tl'
   : EMAIL_ACTION_URL;
}
function approvedMobileReturn(raw){
 try{
   const u=new URL(raw),app=u.searchParams.get('app'),lang=u.searchParams.get('lang');
   if(u.origin!==location.origin||u.pathname!=='/apps/verify/'||u.username||u.password||
      !['gtkj','library','gtkj.preview','library.preview'].includes(app)||!['en','tl'].includes(lang))return null;
   return location.origin+'/apps/verify/?app='+app+'&lang='+lang;
 }catch(_){return null}
}

const emptyProgress=()=>({completed:[],notes:{},read:{},quizPassed:{}});
function readLocal(key){try{return localStorage.getItem(key)}catch(_){return null}}
function writeLocal(key,value){try{localStorage.setItem(key,value)}catch(_){}}
function removeLocal(key){try{localStorage.removeItem(key)}catch(_){}}
function backupKey(uid,key){return 'etbs-progress-backup-v2:'+uid+':'+key}
function stashProgress(uid){
 for(const key of progressKeys){
  const raw=key===activeProgressKey&&window.BIBLE_PROGRESS?.get
     ?JSON.stringify(window.BIBLE_PROGRESS.get()):readLocal(key);
  if(raw!==null&&raw!==undefined){
   if(uid)writeLocal(backupKey(uid,key),raw);
   // Legacy data has no verified owner; retain it without assigning it to
   // a different account or uploading it to the cloud.
   else if(!readLocal('etbs-progress-unassigned-v2:'+key))writeLocal('etbs-progress-unassigned-v2:'+key,raw);
  }
 }
}
function clearDisplayedProgress(){
 // replace() writes through the existing progress API; callers set hydrating
 // before clearing so blank progress cannot be synced to the departing user.
 try{window.BIBLE_PROGRESS?.replace(emptyProgress())}finally{
  for(const key of progressKeys)removeLocal(key);
  removeLocal(progressOwnerKey);
 }
}
function restoreOwnedProgress(uid){
 for(const key of progressKeys){
  const raw=readLocal(backupKey(uid,key));
  if(raw===null)continue;
  try{
   const data=JSON.parse(raw);
   if(!data||typeof data!=='object')continue;
   if(key===activeProgressKey)window.BIBLE_PROGRESS?.replace(data);
   else writeLocal(key,raw);
  }catch(_){}
 }
}
function changeProgressOwner(nextUid){
 const oldUid=readLocal(progressOwnerKey)||current?.uid||null;
 if(oldUid===nextUid&&oldUid)return;
 // In the mobile app there is no guest journey. On migration, keep
 // unowned legacy data separate instead of assigning it to a test account.
 if(oldUid||nativeApp||(nextUid&&progressKeys.some(key=>readLocal(backupKey(nextUid,key))!==null))){
  stashProgress(oldUid);
  clearDisplayedProgress();
  if(nextUid)restoreOwnedProgress(nextUid);
 }
 if(nextUid)writeLocal(progressOwnerKey,nextUid);
}
function clearDeletedProgress(uid){
 for(const key of progressKeys)removeLocal(backupKey(uid,key));
 clearDisplayedProgress();
}
function signalNativeExit(reason){
 if(!nativeSessionV2)return;
 window.__etbsAccountExit=reason;
 // Same-origin main-frame navigation is intercepted by the native app.
 // A local flag is also available to the account-management polling script.
 try{location.assign(location.origin+'/?etbsNativeSession='+reason)}catch(_){}
}

let deletionAvailable=false,deleting=false,syncInFlight=null,accountOpened=false;
const EMAIL_ACTION_URL='https://endtimebiblestudies.org/tl/';
const query=new URLSearchParams(location.search);
const requestedAction=query.get('mode')||'';
const openAccountOnLoad=query.get('account')==='manage';
const requestedCode=query.get('oobCode')||'';
const button=document.createElement('button');
button.type='button';button.className='btn btn-outline';button.textContent='Aking account';
button.style.cssText='padding:9px 13px;white-space:nowrap;font-size:.83rem';
document.querySelector('.header-actions')?.insertBefore(button,document.querySelector('.header-actions').firstChild);
const dialog=document.createElement('dialog');dialog.className='account-dialog';
dialog.setAttribute('aria-label','Aking account sa pag-aaral ng Biblia');
dialog.innerHTML=`<div class="account-inner">
  <h2 id="accountHeading" style="margin:0">Aking account sa pag-aaral ng Biblia</h2>
  <p id="accountDescription" style="margin:0"></p>
  <form id="accountForm" autocomplete="on" novalidate>
    <label id="accountEmailLabel">Iyong email<input id="accountEmail" type="email" autocomplete="email" required></label>
    <label id="accountPasswordLabel">Password<input id="accountPassword" type="password" autocomplete="current-password" minlength="8"></label>
    <label id="accountConfirmLabel" hidden>Kumpirmahin ang bagong password<input id="accountConfirmPassword" type="password" autocomplete="new-password" minlength="8"></label>
    <button id="accountPrimary" type="submit" class="btn btn-dark">Mag-sign in</button>
  </form>
  <div id="accountLinks" class="account-links">
    <button type="button" id="accountForgot">Nakalimutan ang password?</button>
    <button type="button" id="accountRegister">Gumawa ng account</button>
    <button type="button" id="accountBack" hidden>Bumalik sa pag-sign in</button>
  </div>
  <button type="button" id="accountLogout" class="btn btn-outline" hidden>Mag-sign out</button>
  <button type="button" id="accountDelete" class="btn btn-outline" style="color:#a32929;border-color:#a32929" hidden>Burahin ang account</button>
  <a href="/apps/gtkj/?lang=tl#privacy-support" style="font-size:.88rem">Privacy at suporta</a>
  <p id="accountStatus" role="status" aria-live="polite" style="margin:0;overflow-wrap:anywhere"></p>
  <button type="button" id="accountClose" class="btn btn-outline">Isara</button>
</div>`;
document.body.append(dialog);
const css=document.createElement('style');css.textContent=`
.account-dialog [hidden]{display:none!important}
.account-dialog{width:min(450px,94vw);max-height:min(86vh,760px);overflow:auto}
.account-dialog .account-inner{display:grid;gap:14px}
.account-dialog form{display:grid;gap:13px;margin:0}
.account-dialog label{display:grid;gap:5px;font-weight:600;font-size:.92rem}
.account-dialog input{width:100%;padding:12px;font-size:1rem;box-sizing:border-box}
.account-dialog .account-links{display:flex;gap:10px;flex-wrap:wrap;justify-content:space-between}
.account-dialog .account-links button{border:0;background:none;color:#18594b;text-decoration:underline;font:inherit;cursor:pointer;padding:6px 0}
.account-dialog .account-links button:hover{text-decoration-thickness:2px}
.account-dialog #accountPrimary{width:100%;justify-content:center}
`;document.head.append(css);
const $=id=>dialog.querySelector('#'+id),msg=text=>{$('accountStatus').textContent=text||''};
const waitFor=(promise,ms=12000)=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('Progress check timed out')),ms);Promise.resolve(promise).then(value=>{clearTimeout(timer);resolve(value)},error=>{clearTimeout(timer);reject(error)})});
function open(){if(!dialog.open)dialog.showModal()}
function cleanActionUrl(){history.replaceState(null,'',location.pathname+location.hash)}
function mode(next,keepMessage=false){
 view=next;const signed=!!current;
 const titles={delete:"Burahin ang iyong account",signin:'Maligayang pagbabalik',signup:'Gumawa ng iyong account',forgot:'Nakalimutan mo ba ang password?',recovery:'Pumili ng bagong password',signed:'Aking account sa pag-aaral ng Biblia'};
 $('accountHeading').textContent=titles[next]||titles.signin;
 $('accountDescription').textContent=({
   delete:"Permanenteng buburahin ang iyong account sa ministeryo, naka-sync na progreso, mga tala at espesyal na access sa pag-aaral. Hindi na ito maibabalik. Ilagay ang password at piliin ang Permanenteng burahin ang account. Buburahin din ang progreso ng website sa device na ito.",
   signin:'Mag-sign in upang maipagpatuloy ang pag-aaral sa alinmang device.',
   signup:'Gumawa ng libreng account upang i-save ang iyong progreso.',
   forgot:'Ilagay ang iyong email at padadalhan ka namin ng link upang palitan ang password.',
   recovery:'Ilagay at kumpirmahin ang bagong password upang matapos ang pagpapalit.',
   signed:`Naka-sign in bilang ${current?.email||''}. Naka-save sa account mo ang iyong progreso.`
 })[next];
 $('accountForm').hidden=next==='signed';$('accountLogout').hidden=next!=='signed';$('accountDelete').hidden=next!=='signed'||!deletionAvailable;
 $('accountEmailLabel').hidden=next==='recovery'||next==='delete';
 $('accountPasswordLabel').hidden=next==='forgot';$('accountConfirmLabel').hidden=next!=='recovery';
 $('accountPasswordLabel').firstChild.textContent=next==='recovery'?'Bagong password':'Password';
 $('accountPassword').autocomplete=next==='signin'||next==='delete'?'current-password':'new-password';
 $('accountPrimary').style.background=next==='delete'?'#a32929':'';
 $('accountPrimary').textContent=({delete:"Permanenteng burahin ang account",signin:'Mag-sign in',signup:'Gumawa ng account',forgot:'Ipadala ang email sa pagpapalit',recovery:'I-save ang bagong password'})[next]||'Mag-sign in';
 $('accountLinks').hidden=next==='signed'||next==='recovery';
 $('accountForgot').hidden=next!=='signin';$('accountRegister').hidden=next!=='signin';
 $('accountBack').hidden=next==='signin';
 $('accountBack').textContent=next==='delete'?"Kanselahin":"Bumalik sa pag-sign in";
 if(next==='signed'&&dialog.open&&!deletionAvailable)void checkDeletionAvailability();
 if(!keepMessage)msg('');
 button.textContent=signed?'Aking account ✓':'Aking account';
}
function showNormal(){mode(current?'signed':'signin');open();if(current&&!deletionAvailable)void checkDeletionAvailability()}
button.onclick=()=>{if(actionMode==='resetPassword')mode('recovery',true);else showNormal();open()};
$('accountClose').onclick=()=>{if(!deleting)dialog.close()};
$('accountForgot').onclick=()=>mode('forgot');$('accountRegister').onclick=()=>mode('signup');$('accountBack').onclick=()=>{if(deleting)return;$('accountPassword').value='';mode(view==='delete'&&current?'signed':'signin')};
$('accountDelete').onclick=()=>{if(!current||!deletionAvailable||deleting)return;$('accountPassword').value='';mode('delete')};
dialog.addEventListener('cancel',e=>{if(deleting)e.preventDefault()});
function deleteCallable(){return firebase.app().functions('us-central1').httpsCallable('gtkDeleteAccount')}
async function checkDeletionAvailability(){
 const uid=current?.uid;if(!uid||deleting)return;
 try{
  const result=await deleteCallable()({action:'status'});
  if(current?.uid!==uid)return;
  deletionAvailable=result?.data?.available===true;
  $('accountDelete').hidden=view!=='signed'||!deletionAvailable;
 }catch(_){if(current?.uid===uid){deletionAvailable=false;$('accountDelete').hidden=true}}
}
async function deleteSignedInAccount(password){
 if(deleting||!deletionAvailable||!current||!auth?.currentUser)return;
 if(!password){msg("Ilagay ang password upang kumpirmahin ang pagbura ng account.");return}
 const user=auth.currentUser,uid=user.uid;
 if(uid!==current.uid)return;
 deleting=true;authFlow=true;window.__etbsAccountExitPending=true;clearTimeout(syncTimer);
 $('accountPrimary').disabled=true;$('accountBack').disabled=true;$('accountClose').disabled=true;
 msg("Kinukumpirma ang password at binubura ang iyong account…");
 let deleted=false;
 try{
   if(syncInFlight)await syncInFlight.catch(()=>{});
   await user.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(user.email,password));
   await user.getIdToken(true);
   if(auth.currentUser?.uid!==uid)throw Error('Account changed');
   const result=await deleteCallable()({confirmation:'DELETE'});
   if(result?.data?.deleted!==true)throw Error('Deletion not confirmed');
   deleted=true;
   try{await auth.signOut()}catch(_){}
   current=null;deletionAvailable=false;hydrating=true;
   window.BIBLE_SELECTED_STUDIES=[];window.BIBLE_ALL_UNLOCKED=false;
   clearDeletedProgress(uid);
   hydrating=false;
   window.dispatchEvent(new Event('bible-access-changed'));
   signalNativeExit('deleted');
   mode('signin',true);
   msg(result.data.cleanupPending?"Nabura na ang iyong account. Kinukumpleto ang natitirang paglilinis ng data ng account.":"Nabura na ang iyong account at naka-sync na data ng pag-aaral.");
 }catch(error){
   if(deleted){current=null;hydrating=true;try{clearDeletedProgress(uid)}catch(_){}hydrating=false;signalNativeExit('deleted');mode('signin',true);msg("Nabura na ang iyong account.")}
   else msg(firebaseError(error));
 }finally{
   $('accountPassword').value='';$('accountPrimary').disabled=false;$('accountBack').disabled=false;$('accountClose').disabled=false;
   authFlow=false;deleting=false;window.__etbsAccountExitPending=false;
 }
}
function firebaseError(error){
 const messages={
  'auth/invalid-credential':'Mali ang email o password.',
  'auth/invalid-email':'Maglagay ng wastong email address.',
  'auth/user-disabled':'Hindi aktibo ang account. Makipag-ugnayan sa may-ari ng website.',
  'auth/too-many-requests':'Napakaraming pagsubok. Maghintay muna at subukan muli.',
  'auth/weak-password':'Pumili ng mas matibay na password na may hindi bababa sa 8 karakter.',
  'auth/email-already-in-use':'May account na ang email na ito. Subukang mag-sign in o palitan ang password.',
  'auth/expired-action-code':'Paso na ang link sa email. Humiling ng bago.',
  'auth/invalid-action-code':'Hindi wasto o nagamit na ang link. Humiling ng bago kung kailangan.'
 };
 return messages[error?.code]||error?.message||'Hindi natuloy ang kahilingan. Subukan muli.';
}
$('accountForm').onsubmit=async e=>{
 e.preventDefault();if(!auth||!db){msg('Hindi pa nakaayos ang serbisyo ng account. Makipag-ugnayan sa may-ari ng website.');return}
 const email=$('accountEmail').value.trim(),password=$('accountPassword').value;
 if(view==='delete'){await deleteSignedInAccount(password);return}
 if(view!=='recovery'&&!email){msg('Ilagay ang iyong email address.');return}
 if(view!=='forgot'&&password.length<8){msg('Kailangan ng hindi bababa sa 8 karakter ang password.');return}
 if(view==='recovery'&&password!==$('accountConfirmPassword').value){msg('Hindi magkatugma ang mga bagong password.');return}
 $('accountPrimary').disabled=true;msg('Isinasagawa…');
 try{
   if(view==='signin'){
     authFlow=true;
     const credential=await auth.signInWithEmailAndPassword(email,password);
     if(!credential.user.emailVerified){
       await credential.user.sendEmailVerification({url:verificationContinueUrl(),handleCodeInApp:false});
       await auth.signOut();current=null;authFlow=false;await onSession(null);
       mode('signin',true);$('accountEmail').value=email;
       msg(nativeReturnEdition?'Nagpadala kami ng bagong email. Kumpirmahin ito, pindutin ang Continue, at bumalik sa app para mag-sign in.':'Kumpirmahin ang email gamit ang link na ipinadala namin. Nagpadala kami ngayon ng bagong email sa pagkumpirma.');open();return;
     }
     authFlow=false;
     await onSession(credential.user);
     mode('signed',true);
   }
   if(view==='signup'){
     authFlow=true;
     const credential=await auth.createUserWithEmailAndPassword(email,password);
     await credential.user.sendEmailVerification({url:verificationContinueUrl(),handleCodeInApp:false});
     await auth.signOut();current=null;authFlow=false;await onSession(null);
     mode('signin',true);$('accountEmail').value=email;
     msg(nativeReturnEdition?'Tingnan ang inbox. Kumpirmahin ang email, pindutin ang Continue, at bumalik sa app para mag-sign in.':'Handa na ang account mo. Tingnan ang inbox at kumpirmahin ang email bago mag-sign in.');
   }
   if(view==='forgot'){
     await auth.sendPasswordResetEmail(email,{url:EMAIL_ACTION_URL,handleCodeInApp:false});
     msg('Kung may account ang address na iyon, padadalhan ka ng link upang palitan ang password.');
   }
   if(view==='recovery'){
     if(!actionCode)throw new Error('Hindi makumpirma ang link. Humiling ng bagong email sa pagpapalit ng password.');
     await auth.confirmPasswordReset(actionCode,password);
     actionCode='';actionMode='';cleanActionUrl();
     $('accountPassword').value='';$('accountConfirmPassword').value='';
     mode('signin',true);msg('Napalitan na ang password. Maaari ka nang mag-sign in.');open();
   }
 }catch(error){authFlow=false;msg(firebaseError(error))}
 finally{$('accountPrimary').disabled=false}
};
$('accountLogout').onclick=async()=>{
 if(!auth)return;window.__etbsAccountExitPending=true;authFlow=true;try{clearTimeout(syncTimer);await auth.signOut();await onSession(null);mode('signin');msg('Naka-sign out ka na.');}
 catch(error){msg(firebaseError(error))}
 finally{authFlow=false;window.__etbsAccountExitPending=false}
};
function mergeData(cloud){const app=window.BIBLE_PROGRESS;if(!app)return;if(cloud&&typeof cloud==='object')app.replace(cloud);else scheduleSync()}
async function loadCloud(user){
 if(!db||!user)return 'skipped';hydrating=true;
 let hasCloudProgress=false,readSucceeded=false;
 try{
   const snap=await waitFor(db.collection('study_progress').doc(user.uid).get());
   // A previous account's request may finish after logout or another login.
   if(current?.uid!==user.uid)return 'superseded';
   readSucceeded=true;
   const cloud=snap.exists?snap.data()?.progress?.tagalog:null;
   if(cloud&&typeof cloud==='object'){window.BIBLE_PROGRESS?.replace(cloud);hasCloudProgress=true}
   return hasCloudProgress?'loaded':'empty';
 }
 catch(error){console.warn('Could not load online progress:',error);return 'failed'}
 finally{if(current?.uid===user.uid){hydrating=false;if(readSucceeded&&!hasCloudProgress)scheduleSync()}}
}
async function flush(){
 if(!db||!current||hydrating||deleting)return;const data=window.BIBLE_PROGRESS?.get();if(!data)return;
 try{const pending=db.collection('study_progress').doc(current.uid).set({progress:{tagalog:data},updated_at:firebase.firestore.FieldValue.serverTimestamp()},{mergeFields:['progress.tagalog','updated_at']});syncInFlight=pending;await pending}
 catch(error){console.warn('Account save failed',error);msg('Hindi na-save online. Nananatili ang progreso sa device na ito.')}
 finally{syncInFlight=null}
}
function scheduleSync(){if(hydrating||!current||deleting)return;clearTimeout(syncTimer);syncTimer=setTimeout(flush,800)}
window.BIBLE_ACCOUNT={save:scheduleSync,isSignedIn:()=>!!current};
async function onSession(user){
 const nextUser=user?.emailVerified?user:null;
 const previousUid=current?.uid||readLocal(progressOwnerKey);
 const changed=current?.uid!==nextUser?.uid;
 if(changed||!nextUser||readLocal(progressOwnerKey)!==nextUser.uid){
   clearTimeout(syncTimer);hydrating=true;deletionAvailable=false;
   changeProgressOwner(nextUser?.uid||null);
 }
 current=nextUser;
 if(current)window.__etbsAccountExit='';
 window.BIBLE_SELECTED_STUDIES=[];window.BIBLE_ALL_UNLOCKED=false;window.dispatchEvent(new Event('bible-access-changed'));
 if(actionMode!=='resetPassword')mode(current?'signed':'signin',true);
 if(openAccountOnLoad&&!accountOpened&&!actionMode){accountOpened=true;showNormal()}
 if(!current){hydrating=false;if(previousUid)signalNativeExit('signedout');return 'signed-out'}
 const requestedUid=current.uid;
 const progressState=changed?await loadCloud(current):'already-loaded';
 if(current?.uid!==requestedUid)return 'superseded';
 try{
   const snap=await waitFor(db.collection('study_access').doc(requestedUid).get());
   if(current?.uid!==requestedUid)return 'superseded';
   window.BIBLE_ALL_UNLOCKED=snap.exists&&snap.data()?.all_studies_unlocked===true;
   window.BIBLE_SELECTED_STUDIES=Array.isArray(snap.data()?.selected_studies)?snap.data().selected_studies:[];
   window.dispatchEvent(new Event('bible-access-changed'));
 }catch(error){console.warn('Could not check special study access:',error)}
 finally{
   if(current?.uid===requestedUid)hydrating=false;
   if(current?.uid===requestedUid&&view==='signed'){
     msg(progressState==='failed'
       ?'Naka-sign in ka na, pero hindi pa masuri ang online na progreso. Nananatiling ligtas ang progreso sa device na ito.'
       :progressState==='empty'
         ?'Naka-sign in ka na. Walang nahanap na naka-save na progreso; ise-save ang progreso sa device na ito sa account mo.'
         :'Naka-sign in ka na. Nasuri na ang na-save mong progreso.');
   }
 }
 return progressState;
}
async function handleEmailAction(){
 if(!requestedAction||!requestedCode)return;
 actionMode=requestedAction;actionCode=requestedCode;open();
 try{
   if(requestedAction==='verifyEmail'){
     await auth.applyActionCode(requestedCode);actionCode='';actionMode='';cleanActionUrl();
     const appReturn=approvedMobileReturn(query.get('continueUrl'));
     if(appReturn){location.replace(appReturn);return;}
     mode('signin',true);msg('Nakumpirma ang email. Maaari ka nang mag-sign in.');return;
   }
   if(requestedAction==='resetPassword'){
     const email=await auth.verifyPasswordResetCode(requestedCode);
     $('accountEmail').value=email;mode('recovery');msg('Maglagay ng bagong password upang matapos ang pagpapalit.');return;
   }
   actionCode='';actionMode='';cleanActionUrl();mode('signin',true);
   msg('Hindi sinusuportahan ang uri ng link na ito. Bumalik sa website at humiling ng bago.');
 }catch(error){
   actionCode='';actionMode='';cleanActionUrl();mode('signin',true);msg(firebaseError(error));
 }
}
if(window.firebase&&conf.firebaseConfig?.apiKey){
 try{
   const app=window.firebase.apps.length?window.firebase.app():window.firebase.initializeApp(conf.firebaseConfig);
   auth=app.auth();db=app.firestore();
   auth.onAuthStateChanged(user=>{if(authFlow)return;if(user&&!user.emailVerified){auth.signOut();return}onSession(user)});
   if(requestedAction&&requestedCode)handleEmailAction();
 }catch(error){console.error('Firebase account startup failed:',error);msg('Hindi masimulan ang serbisyo ng account. I-reload o makipag-ugnayan sa may-ari ng website.')}
}else{console.error('Firebase SDK or public configuration is missing.')}
})();
