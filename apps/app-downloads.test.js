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
