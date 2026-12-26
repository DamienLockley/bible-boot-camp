(()=>{'use strict';
if(window.MinistryAnalytics)return;
const cfg=window.MINISTRY_ANALYTICS_CONFIG;if(!cfg?.enabled||location.protocol!=='https:'||location.hostname!=='endtimebiblestudies.org')return;
const parts=location.pathname.split('/').filter(Boolean),sites=['teachers-guide','bible-answers','creation','daniel','revelation'],site=sites.includes(parts[0])?parts[0]:'gtkj',lang=parts.includes('tl')?'tl':'en';
const key='ministry-analytics-consent',idKey='ministry-analytics-browser';let last=Date.now(),busy=false;
// New native apps explicitly supply the installation's optional analytics choice.
// Before a choice is made, deny tracking. Never re-prompt inside individual studies.
// Browser visitors and older app versions retain their existing consent flow.
const ua=String(navigator.userAgent||'');
const appChoice=/\bETBSMobileApp\/1\b/.test(ua)?ua.match(/\bETBSAnalytics\/(yes|no|undecided)(?:\s|$)/)?.[1]:null;
let nativeDisabled=false;
function preference(){if(appChoice)return nativeDisabled?'no':appChoice==='undecided'?null:appChoice;try{return localStorage.getItem(key)}catch{return null}}
function choose(v){
 if(appChoice){if(v!=='yes'){nativeDisabled=true;try{localStorage.removeItem(idKey)}catch{}}return}
 try{localStorage.setItem(key,v);if(v!=='yes')localStorage.removeItem(idKey)}catch{}
}
async function track(event){if(preference()!=='yes'||busy||!['visit','active_minute','study_start','study_complete'].includes(event))return;
try{if(window.firebase?.apps?.length){const u=firebase.auth().currentUser;if(u&&(await u.getIdTokenResult()).claims.gtkAdmin)return;}if(sessionStorage.getItem('ministry-admin-exclude')==='yes'||localStorage.getItem('ministry-admin-exclude')==='yes')return;
let id=localStorage.getItem(idKey);if(!id){id=crypto.randomUUID();localStorage.setItem(idKey,id)}busy=true;
await fetch('https://us-central1-'+cfg.project+'.cloudfunctions.net/ministryRecord',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data:{site,lang,event,id}}),keepalive:true});}catch{}finally{busy=false}}
window.MinistryAnalytics={track,disable:()=>choose('no')};
function excluded(){try{return sessionStorage.getItem('ministry-admin-exclude')==='yes'||localStorage.getItem('ministry-admin-exclude')==='yes'}catch{return false}}
function init(){
 if(excluded())return;
 if(appChoice){
  // Native Home > Privacy settings owns this decision, including explicit decline.
  if(preference()==='yes')track('visit');
  else try{localStorage.removeItem(idKey)}catch{}
  return;
 }
 let box;
 function showChoices(){
  if(box)return;
  box=document.createElement('aside');
  box.setAttribute('aria-label',lang==='tl'?'Mga setting ng privacy':'Privacy settings');
  box.style.cssText='position:fixed;bottom:12px;left:12px;right:12px;max-width:440px;background:white;color:#20352e;border:1px solid #b7c8bf;border-radius:12px;padding:14px;z-index:1001;box-shadow:0 4px 20px #0002;font:14px system-ui';
  const p=document.createElement('p');
  p.textContent=lang==='tl'?'Payagan ang opsyonal na estadistika upang mapabuti ang mga pag-aaral? Walang pangalan o detalye ng account na kinokolekta.':'May we collect optional usage statistics to improve our Bible studies? No names or account details are collected.';
  box.append(p);
  const info=document.createElement('small');
  info.textContent=lang==='tl'?'Maaari mong baguhin ang iyong pinili anumang oras sa endtimebiblestudies.org/?privacy=analytics.':'Change your choice anytime at endtimebiblestudies.org/?privacy=analytics.';
  info.style.cssText='display:block;margin-bottom:8px;overflow-wrap:anywhere;';box.append(info);
  for(const [v,label] of [['yes',lang==='tl'?'Payagan':'Allow'],['no',preference()==='yes'?(lang==='tl'?'Huwag payagan':'Turn off analytics'):(lang==='tl'?'Hindi ngayon':'No thanks')]]){
   const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.style.cssText='padding:8px 12px;margin:4px';
   btn.onclick=()=>{const before=preference();choose(v);box.remove();box=null;updateSettings();if(v==='yes'&&before!=='yes')track('visit')};box.append(btn);
  }
  document.body.append(box);
 }
 // Offer the footer control only to visitors who declined. Accepted visitors can revisit the privacy URL above.
 const footer=document.querySelector('footer')||document.body;
 const settings=document.createElement('div');settings.style.cssText='position:static;display:block;text-align:center;padding:8px 12px;';
 const b=document.createElement('button');b.type='button';b.textContent=lang==='tl'?'Mga setting ng privacy':'Privacy settings';
 b.style.cssText='position:static;display:inline-block;background:transparent;border:0;color:inherit;font:inherit;font-size:12px;text-decoration:underline;cursor:pointer;padding:4px;';
 b.onclick=showChoices;settings.append(b);
 function updateSettings(){if(preference()==='no'){if(!settings.parentNode)footer.append(settings)}else settings.remove()}
 updateSettings();
 const privacyRequested=new URLSearchParams(location.search).get('privacy')==='analytics';
 if(preference()==='yes'&&!privacyRequested)track('visit');
 if(preference()===null||privacyRequested)showChoices();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
for(const e of ['pointerdown','keydown','scroll'])addEventListener(e,()=>last=Date.now(),{passive:true});
setInterval(()=>{if(!document.hidden&&Date.now()-last<60000)track('active_minute')},60000);
})();
