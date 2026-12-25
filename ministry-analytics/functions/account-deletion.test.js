'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {deleteOwnAccount,cleanupDeletedAccount}=require('./account-deletion');
const now=1700000000;
const own='verified-user',other='another-user';
function fixture(){
 const docs=new Map([
  ['study_progress/'+own,{notes:'test'}],['study_access/'+own,{all_studies_unlocked:true}],
  ['study_progress/'+other,{notes:'keep'}],['study_access/'+other,{all_studies_unlocked:true}]
 ]),calls=[];
 const db={
  collection:name=>({doc:id=>({key:name+'/'+id,get:async()=>({exists:docs.has(name+'/'+id)})})}),
  batch:()=>{const ops=[];return {delete:ref=>ops.push(['delete',ref.key]),set:(ref,v)=>ops.push(['set',ref.key,v]),commit:async()=>{calls.push('batch');for(const [op,k,v] of ops){if(op==='delete')docs.delete(k);else docs.set(k,v)}}}}
 };
 const auth={
  getUser:async uid=>({uid,emailVerified:true,disabled:false}),
  revokeRefreshTokens:async uid=>{assert.equal(uid,own);calls.push('revoke')},
  deleteUser:async uid=>{assert.equal(uid,own);calls.push('auth-delete')}
 };
 const request={auth:{uid:own,token:{email_verified:true,auth_time:now-10}},data:{confirmation:'DELETE'}};
 return {docs,calls,db,auth,request,deps:{db,auth,now:()=>now,serverTimestamp:()=>now}};
}
test('reject unsigned, unverified, stale and cross-account requests before any write',async()=>{
 const f=fixture();
 for(const request of [
  {data:{confirmation:'DELETE'}},
  {...f.request,auth:{uid:own,token:{email_verified:false,auth_time:now}}},
  {...f.request,auth:{uid:own,token:{email_verified:true,auth_time:now-301}}},
  {...f.request,data:{confirmation:'DELETE',uid:other}},
  {...f.request,data:{confirmation:'KEEP'}}
 ]) await assert.rejects(deleteOwnAccount(request,f.deps));
 assert.equal(f.calls.length,0);assert.equal(f.docs.size,4);
});
test('status check is read-only',async()=>{
 const f=fixture();
 assert.deepEqual(await deleteOwnAccount({...f.request,data:{action:'status'}},f.deps),{available:true});
 assert.equal(f.calls.length,0);assert.equal(f.docs.size,4);
});
test('delete only caller records; retryable cleanup is idempotent',async()=>{
 const f=fixture();
 assert.deepEqual(await deleteOwnAccount(f.request,f.deps),{deleted:true,cleanupPending:false});
 assert.deepEqual(f.calls,['revoke','batch','auth-delete','batch']);
 assert.equal(f.docs.has('study_progress/'+own),false);
 assert.equal(f.docs.has('study_access/'+own),false);
 assert.equal(f.docs.has('study_progress/'+other),true);
 assert.equal(f.docs.has('study_access/'+other),true);
 assert.equal(f.docs.has('gtk_account_deletions/'+own),true);
 assert.equal(await cleanupDeletedAccount(f.db,own),true);
 assert.equal(await cleanupDeletedAccount(f.db,own),false);
 assert.equal(await cleanupDeletedAccount(f.db,other),false);
 assert.equal(f.docs.size,2);
});
test('do not remove identity if Firestore commit fails',async()=>{
 const f=fixture();f.db.batch=()=>({delete:()=>{},set:()=>{},commit:async()=>{throw Error('database unavailable')}});
 await assert.rejects(deleteOwnAccount(f.request,f.deps));
 assert.deepEqual(f.calls,['revoke']);
 assert.equal(f.docs.size,4);
});
