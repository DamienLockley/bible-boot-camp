const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'tracker.js'),'utf8');
function storage(initial={}){
  const values=new Map(Object.entries(initial));
  return {getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)};
}
function launch({choice,oldConsent,ua,pathname='/',privacy='',excluded=false,existingId}={}){
 const calls=[],nodes=[];
 const mk=tag=>({tag,children:[],style:{},parentNode:null,append(...xs){for(const x of xs){x.parentNode=this;this.children.push(x);nodes.push(x)}},remove(){if(this.parentNode){this.parentNode.children=this.parentNode.children.filter(x=>x!==this);this.parentNode=null}},setAttribute(){}});
 const body=mk('body'),footer=mk('footer');
 const local=storage({...oldConsent&&{'ministry-analytics-consent':oldConsent},...existingId&&{'ministry-analytics-browser':existingId}});
 const context=vm.createContext({window:{MINISTRY_ANALYTICS_CONFIG:{enabled:true,project:'test'}},location:{protocol:'https:',hostname:'endtimebiblestudies.org',pathname,search:privacy},
 navigator:{userAgent:ua??(choice?'Test ETBSMobileApp/1 ETBSAnalytics/'+choice:'Browser')},
 document:{readyState:'complete',body,querySelector:()=>footer,createElement:mk},localStorage:local,sessionStorage:storage(excluded?{'ministry-admin-exclude':'yes'}:{}),
 crypto:{randomUUID:()=>'random-browser-id'},fetch:async(url,opt)=>{calls.push(JSON.parse(opt.body).data)},Date,URLSearchParams,addEventListener(){},setInterval(){}});
 vm.runInContext(source,context);
 return {calls, body,footer,nodes, local, context};
}
(async()=>{
 for(const choice of ['undecided','no']){
  for(const pathname of ['/','/tl/','/daniel/','/creation/tl/']){
   const n=launch({choice,oldConsent:'yes',existingId:'old',pathname,privacy:'?privacy=analytics'});
   assert.equal(n.body.children.length,0);
   assert.equal(n.footer.children.length,0);
   assert.equal(n.local.getItem('ministry-analytics-browser'),null);
   await n.context.window.MinistryAnalytics.track('study_start');
   assert.equal(n.calls.length,0,'no analytics before affirmative native consent');
  }
 }
 const allow=launch({choice:'yes',oldConsent:'no',pathname:'/revelation/tl/'});
 assert.equal(allow.calls.length,1);
 assert.equal(allow.calls[0].site,'revelation');
 assert.equal(allow.calls[0].lang,'tl');
 assert.equal(allow.body.children.length,0);
 assert.equal(allow.footer.children.length,0);
 await Promise.resolve();
 allow.context.window.MinistryAnalytics.disable();
 await allow.context.window.MinistryAnalytics.track('study_complete');
 assert.equal(allow.calls.length,1);
 assert.equal(launch({choice:'yes',excluded:true}).calls.length,0);
 const browser=launch();
 assert.equal(browser.body.children.length,1);
 const decline=browser.nodes.find(x=>x.textContent==='No thanks');assert(decline);
 decline.onclick(); assert.equal(browser.local.getItem('ministry-analytics-consent'),'no');
 assert.equal(browser.calls.length,0);
 assert.equal(launch({oldConsent:'no'}).footer.children.length,1);
 assert.equal(launch({oldConsent:'yes'}).calls.length,1);
 // A spoofed consent token without the app marker cannot opt a browser in.
 assert.equal(launch({ua:'Browser ETBSAnalytics/yes'}).calls.length,0);
 console.log('PASS: native consent opt-in/out, persistent choice across EN/TL studies, admin exclusion, browser consent unchanged.');
})().catch(e=>{console.error(e);process.exitCode=1});
