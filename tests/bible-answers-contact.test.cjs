const {JSDOM}=require('jsdom'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
for(const tl of [false,true]){
 const file=path.join(__dirname,'..','bible-answers',...(tl?['tl']:[]),'index.html');
 const url='https://endtimebiblestudies.org/bible-answers/'+(tl?'tl/':'');
 const dom=new JSDOM(fs.readFileSync(file,'utf8'),{url,runScripts:'outside-only'});
 const w=dom.window,d=w.document;const dialog=d.querySelector('#ba-help-dialog'),form=d.querySelector('#ba-help-form'),frame=d.querySelector('#ba-help-response');
 w.SITE_CONFIG={contactWebAppUrl:'https://script.google.com/macros/s/mock/exec'};
 dialog.showModal=()=>dialog.setAttribute('open','');dialog.close=()=>dialog.removeAttribute('open');
 let submitted;form.reportValidity=()=>true;
 form.submit=()=>{const fd=new w.FormData(form);const event=new w.Event('formdata');Object.defineProperty(event,'formData',{value:fd});form.dispatchEvent(event);submitted=Object.fromEntries(fd);};
 w.eval(d.querySelector('#ba-help-script').textContent);
 d.querySelector('#ba-help-trigger').click();assert(dialog.open);assert.equal(w.location.href,url);
 d.querySelector('#ba-help-cancel').click();assert(!dialog.open);
 d.querySelector('[data-ba-help-open]').click();assert(dialog.open);
 form.elements.email.value='test@example.invalid';form.elements.country.value='PH';form.elements.postcode.value='1000';form.elements.message.value='Mock test only';
 form.dispatchEvent(new w.Event('submit',{cancelable:true}));
 assert.equal(submitted.study,tl?'Bible Answers TL':'Bible Answers');
 assert.equal(submitted.location,'Philippines, 1000');
 assert.equal(form.target,frame.name);assert.equal(form.action,w.SITE_CONFIG.contactWebAppUrl);
 assert.equal(w.location.href,url);
 const status=d.querySelector('#ba-help-status');
 w.dispatchEvent(new w.MessageEvent('message',{origin:'https://untrusted.example',data:{source:'rooted-hope-contact',nonce:submitted.nonce,ok:true}}));
 assert(form.querySelector('[type=submit]').disabled);
 w.dispatchEvent(new w.MessageEvent('message',{origin:'https://script.google.com',data:{source:'rooted-hope-contact',nonce:submitted.nonce,ok:true}}));
 assert(!form.querySelector('[type=submit]').disabled);assert.match(status.textContent,tl?/Naipadala/:/sent/);
 assert.equal(w.location.href,url);w.close();
 console.log('PASS '+(tl?'TL':'EN')+' local popup, footer trigger, form data, iframe submit and simulated confirmation');
}
