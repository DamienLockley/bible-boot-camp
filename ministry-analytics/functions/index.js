const {initializeApp}=require('firebase-admin/app');const {getFirestore,FieldValue}=require('firebase-admin/firestore');const {onCall,HttpsError}=require('firebase-functions/v2/https');const {onSchedule}=require('firebase-functions/v2/scheduler');const {defineSecret,defineString}=require('firebase-functions/params');const {createHash}=require('node:crypto');initializeApp();const db=getFirestore(),days=db.collection('ministryAnalyticsDays'),zone='Australia/Sydney',sites=['gtkj','teachers-guide','bible-answers','creation','daniel','revelation'],events=['visit','active_minute','study_start','study_complete'];
const key=defineSecret('MINISTRY_REPORT_KEY'),from=defineString('MINISTRY_REPORT_FROM'),to=defineString('MINISTRY_REPORT_TO');
function localDay(d=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(d)}
function bounds(period){const today=new Date(localDay()+'T00:00:00Z'),end=new Date(today),start=new Date(today);if(period==='today'){end.setUTCDate(end.getUTCDate()+1)}else if(period==='thisweek'){start.setUTCDate(start.getUTCDate()-((start.getUTCDay()+6)%7));end.setUTCDate(end.getUTCDate()+1)}else if(period==='thismonth'){start.setUTCDate(1);end.setUTCDate(end.getUTCDate()+1)}else if(period==='day')start.setUTCDate(start.getUTCDate()-1);else if(period==='week'){end.setUTCDate(end.getUTCDate()-((end.getUTCDay()+6)%7));start.setTime(+end);start.setUTCDate(start.getUTCDate()-7)}else if(period==='month'){end.setUTCDate(1);start.setTime(+end);start.setUTCMonth(start.getUTCMonth()-1)}else throw new HttpsError('invalid-argument','Invalid period');return [start.toISOString().slice(0,10),end.toISOString().slice(0,10)]}
exports.ministryRecord=onCall({region:'us-central1',cors:['https://endtimebiblestudies.org'],maxInstances:2},async r=>{const {site,lang,event,id}=r.data||{};if(r.auth?.token.gtkAdmin)return {ok:true};if(!sites.includes(site)||!['en','tl'].includes(lang)||!events.includes(event)||typeof id!=='string'||!/^[0-9a-f-]{36}$/i.test(id))throw new HttpsError('invalid-argument','Invalid event');
const day=localDay(),ref=days.doc(day),hash=createHash('sha256').update(day+':'+id).digest('hex'),visitor=ref.collection('ministryAnalyticsVisitors').doc(hash+'_'+site+'_'+lang);await db.runTransaction(async t=>{const s=await t.get(visitor),old=s.data()||{},now=Date.now(),last=old[event]||0;if(now-last<(event==='active_minute'?50000:10000))return;const field=site+'_'+lang+'_'+event,updates={[field]:FieldValue.increment(1)};if(!s.exists)updates[site+'_'+lang+'_unique']=FieldValue.increment(1);t.set(ref,updates,{merge:true});t.set(visitor,{[event]:now,expiresAt:new Date(now+8*86400000)},{merge:true})});return {ok:true}});
async function report(period){const [a,b]=bounds(period),snap=await days.where('__name__','>=',a).where('__name__','<',b).get(),tot={};for(const d of snap.docs)for(const [k,v] of Object.entries(d.data()))if(typeof v==='number')tot[k]=(tot[k]||0)+v;let text='Ministry analytics | '+a+' to '+b+' (exclusive)\nConsenting browsers only. Uniques are summed visitor-days per site/language.\n';for(const site of sites)for(const lang of ['en','tl']){const get=k=>tot[site+'_'+lang+'_'+k]||0;text+='\n'+site+' / '+lang+': '+get('unique')+' visitor-days, '+get('visit')+' visits, '+get('active_minute')+' active minutes, '+get('study_start')+' starts, '+get('study_complete')+' completions';}return {text}}
exports.ministryReport=onCall({region:'us-central1'},async r=>{if(!r.auth?.token.gtkAdmin)throw new HttpsError('permission-denied','Administrator required');return report(r.data?.period)});
async function send(period){const data=await report(period),res=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+key.value(),'Content-Type':'application/json','Idempotency-Key':'ministry-'+period+'-'+localDay()},body:JSON.stringify({from:from.value(),to:[to.value()],subject:'Ministry analytics — '+period,text:data.text})});if(!res.ok)throw Error('Email delivery failed: '+res.status)}
for(const [name,period,schedule] of [['ministryDaily','day','0 7 * * *'],['ministryWeekly','week','0 7 * * 1'],['ministryMonthly','month','0 7 1 * *']])exports[name]=onSchedule({region:'us-central1',schedule,timeZone:zone,secrets:[key]},()=>send(period));

// Account deletion: authorized only by the caller's verified Firebase identity.
const {getAuth}=require('firebase-admin/auth');
const functionsV1=require('firebase-functions/v1');
const {DeletionError,deleteOwnAccount,cleanupDeletedAccount}=require('./account-deletion');
exports.gtkDeleteAccount=onCall({region:'us-central1',cors:['https://endtimebiblestudies.org'],maxInstances:2},async request=>{
 try{
   return await deleteOwnAccount(request,{auth:getAuth(),db,serverTimestamp:()=>FieldValue.serverTimestamp()});
 }catch(error){
   if(error instanceof DeletionError)throw new HttpsError(error.code,error.message);
   console.error('Account deletion request did not complete:',String(error?.code||'unknown'));
   throw new HttpsError('internal','Account deletion did not complete. Try again, or contact support.');
 }
});
exports.gtkAccountDeletionCleanup=functionsV1.region('us-central1').runWith({failurePolicy:true}).auth.user().onDelete(async user=>{
 await cleanupDeletedAccount(db,user.uid);
});
