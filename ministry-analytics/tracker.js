(()=>{'use strict';
if(window.MinistryAnalytics)return;
const cfg=window.MINISTRY_ANALYTICS_CONFIG;if(!cfg?.enabled||location.protocol!=='https:'||location.hostname!=='endtimebiblestudies.org')return;
const parts=location.pathname.split('/').filter(Boolean),sites=['teachers-guide','bible-answers','creation','daniel','revelation'],site=sites.includes(parts[0])?parts[0]:'gtkj',lang=parts.includes('tl')?'tl':'en';
const key='ministry-analytics-consent',idKey='ministry-analytics-browser';let last=Date.now(),busy=false;
function preference(){try{return localStorage.getItem(key)}catch{return null}}
function choose(v){try{localStorage.setItem(key,v);if(v!=='yes')localStorage.removeItem(idKey)}catch{}}
async function track(event){if(preference()!=='yes'||busy||!['visit','active_minute','study_start','study_complete'].includes(event))return;
try{if(window.firebase?.apps?.length){const u=firebase.auth().currentUser;if(u&&(await u.getIdTokenResult()).claims.gtkAdmin)return;}if(sessionStorage.getItem('ministry-admin-exclude')==='yes'||localStorage.getItem('ministry-admin-exclude')==='yes')return;
let id=localStorage.getItem(idKey);if(!id){id=crypto.randomUUID();localStorage.setItem(idKey,id)}busy=true;
await fetch('https://us-central1-'+cfg.project+'.cloudfunctions.net/ministryRecord',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data:{site,lang,event,id}}),keepalive:true});}catch{}finally{busy=false}}
window.MinistryAnalytics={track,disable:()=>choose('no')};
function init(){const b=document.createElement('button');b.textContent='Privacy / analytics';b.type='button';b.style.cssText='position:fixed;bottom:8px;left:8px;z-index:1000;font-size:12px';b.onclick=()=>{if(confirm('Allow anonymous ministry usage statistics? No names, messages or account details are collected. Cancel disables collection.')){choose('yes');track('visit')}else choose('no')};document.body.append(b);if(preference()==='yes')track('visit');else if(preference()===null&&!localStorage.getItem('ministry-admin-exclude')){const box=document.createElement('aside');box.style.cssText='position:fixed;bottom:42px;left:12px;right:12px;max-width:440px;background:white;color:#20352e;border:1px solid #b7c8bf;border-radius:12px;padding:14px;z-index:1001;box-shadow:0 4px 20px #0002;font:14px system-ui';const p=document.createElement('p');p.textContent=lang==='tl'?'Payagan ang opsyonal na estadistika upang mapabuti ang mga pag-aaral? Walang pangalan o detalye ng account na kinokolekta.':'May we collect optional usage statistics to improve our Bible studies? No names or account details are collected.';box.append(p);for(const [v,label] of [['yes',lang==='tl'?'Payagan':'Allow'],['no',lang==='tl'?'Hindi ngayon':'No thanks']]){const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.style.cssText='padding:8px 12px;margin:4px';btn.onclick=()=>{choose(v);box.remove();if(v==='yes')track('visit')};box.append(btn)}document.body.append(box)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
for(const e of ['pointerdown','keydown','scroll'])addEventListener(e,()=>last=Date.now(),{passive:true});
setInterval(()=>{if(!document.hidden&&Date.now()-last<60000)track('active_minute')},60000);
})();
