/* Public app catalogue and browser-only home-page download links.
   No credentials, app installs, tracking, or background update checks. */
(function(root){
  'use strict';
  const HOST='https://endtimebiblestudies.org';
  const UA_MARKER='ETBSMobileApp/';
  const EDITIONS={
    gtkj:{name:'Get to Know Jesus',en:'For people getting to know Jesus and the foundations of Bible truth.',tl:'Para sa mga nais makilala si Hesus at ang mga saligan ng katotohanan sa Bibliya.',id:'org.endtimebiblestudies.gtkj'},
    library:{name:'ETBS-Library',en:'The complete Bible study library.',tl:'Ang kumpletong library ng mga pag-aaral sa Bibliya.',id:'org.endtimebiblestudies.library'}
  };
  const PLATFORMS={android:'Android',ios:'iPhone / iPad'};
  const HOME_ROUTES={'/':'gtkj','/tl/':'gtkj','/creation/':'gtkj','/creation/tl/':'gtkj','/bible-answers/':'gtkj','/bible-answers/tl/':'gtkj','/steps-to-christ/':'gtkj','/steps-to-christ/tl/':'gtkj','/daniel/':'library','/daniel/tl/':'library','/revelation/':'library','/revelation/tl/':'library','/teachers-guide/':'library','/teachers-guide/tl/':'library','/links/':'all','/links/tl/':'all'};
  const normalize=raw=>raw.replace(/index\.html$/i,'').replace(/\/?$/,'/');
  function homeEdition(url){
    const path=normalize(url.pathname);
    if(!Object.prototype.hasOwnProperty.call(HOME_ROUTES,path))return null;
    if(!['','#home','#main','#sections','#top','#pagetop','#chapters','#book-overview'].includes(url.hash.toLowerCase()))return null;
    for(const k of url.searchParams.keys())if(!/^utm_|^(fbclid|gclid|_refresh)$/i.test(k))return null;
    return HOME_ROUTES[path];
  }
  function isApp(ua){return String(ua).includes(UA_MARKER)}
  function safeRelease(value,edition,platform){
    if(!value||value.status!=='released'||!Number.isSafeInteger(value.build)||value.build<1||typeof value.version!=='string'||!/^\d+(\.\d+){1,3}$/.test(value.version)||typeof value.url!=='string'||!EDITIONS[edition]||!PLATFORMS[platform])return null;
    try{
      const url=new URL(value.url);
      if(url.protocol!=='https:'||url.username||url.password||url.port||url.hash)return null;
      if(platform==='android'){
        const direct=url.origin===HOST&&/^\/apps\/downloads\/[A-Za-z0-9._-]+\.apk$/.test(url.pathname)&&!url.search;
        const play=url.origin==='https://play.google.com'&&url.pathname==='/store/apps/details'&&url.searchParams.get('id')===EDITIONS[edition].id;
        if(!direct&&!play)return null;
      } else if(url.origin!=='https://apps.apple.com'||!/(?:^|\/)id\d+\/?$/.test(url.pathname))return null;
      return {...value,url:url.href};
    }catch(_){return null}
  }
  function readManifest(data){
    if(!data||data.schemaVersion!==1||!data.apps||typeof data.apps!=='object')throw Error('Invalid app release catalogue');
    const releases={};
    for(const edition of Object.keys(EDITIONS)){
      if(!data.apps[edition]||typeof data.apps[edition]!=='object')throw Error('Missing app edition');
      releases[edition]={};
      for(const platform of Object.keys(PLATFORMS)){
        const record=data.apps[edition][platform];
        if(record?.status==='pending')releases[edition][platform]=null;
        else{
          const release=safeRelease(record,edition,platform);
          if(!release)throw Error('Invalid release');
          releases[edition][platform]=release;
        }
      }
    }
    return releases;
  }
  const STUDIES={
    gtkj:[['gtkj','Get to Know Jesus','Kilalanin si Hesus','/'],['creation','Creation','Paglikha','/creation/'],['answers','Bible Answers','Mga Sagot sa Bibliya','/bible-answers/'],['steps','Steps to Christ','Steps to Christ','/steps-to-christ/']],
    library:[['daniel','Daniel','Daniel','/daniel/'],['revelation','Revelation','Apocalipsis','/revelation/'],['teachers','Teachers Guide','Gabay ng Guro','/teachers-guide/'],['links','All study websites','Lahat ng website ng pag-aaral','/links/']]
  };
  function languagePath(path,tl){return tl?path+'tl/':path}
  function portalEdition(url){
    const path=normalize(url.pathname);
    if(path==='/apps/library/')return 'library';
    if(path==='/apps/gtkj/')return 'gtkj';
    return url.searchParams.get('edition')==='library'?'library':'gtkj';
  }
  function sourceStudy(edition,path){
    const enPath=normalize(path).replace(/tl\/$/,'');
    return STUDIES[edition]?.find(entry=>entry[3]===enPath)?.[0]||null;
  }
  function getPortalURL(edition,platform,tl,from){
    const id=edition==='library'?'library':'gtkj';
    const url=new URL('/apps/'+id+'/',HOST);
    if(PLATFORMS[platform])url.searchParams.set('platform',platform);
    url.searchParams.set('lang',tl?'tl':'en');
    if(STUDIES[id].some(entry=>entry[0]===from))url.searchParams.set('from',from);
    return url.href;
  }
  if(typeof module==='object'&&module.exports){module.exports={homeEdition,isApp,safeRelease,readManifest,getPortalURL,portalEdition,sourceStudy,languagePath};return}
  if(!root.document||root.__ETBS_APP_DOWNLOADS__)return;
  root.__ETBS_APP_DOWNLOADS__=true;
  const doc=root.document;
  const el=(tag,cls,text)=>{const node=doc.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node};
  const text=(tl,en,fil)=>tl?fil:en;
  function platformIcon(){const i=el('span','app-platform-icon');i.setAttribute('aria-hidden','true');return i}
  async function load(){
    const response=await fetch('/apps/releases.json',{cache:'no-store',credentials:'omit',redirect:'error'});
    if(!response.ok)throw Error('Unable to load releases');
    return readManifest(await response.json());
  }
  function injectCss(){
    if(doc.getElementById('etbs-app-downloads-css'))return;
    const link=el('link');link.id='etbs-app-downloads-css';link.rel='stylesheet';link.href='/apps/app-downloads.css?v=4';doc.head.append(link);
  }
  function titleFor(id,tl){return id==='library'?'Daniel & Revelation':text(tl,'New Believers','Mga Bagong Mananampalataya')}
  function home(){
    // Native readers identify themselves before any page script runs.
    if(isApp(root.navigator.userAgent))return;
    if(!HOME_ROUTES[normalize(root.location.pathname)])return;
    const tl=/\/tl\/$/.test(normalize(root.location.pathname));
    let panel=null, renderedEdition=null, releases=null, releaseChecked=false;
    function refresh(force=false){
      const edition=homeEdition(new URL(root.location.href));
      if(!force&&edition===renderedEdition&&panel?.isConnected)return;
      if(panel){panel.remove();panel=null}
      renderedEdition=null;
      if(!edition)return;
      const main=doc.querySelector('main');
      const header=edition==='all'?main?.querySelector('header'):doc.querySelector('header');
      if(!main||!main.parentNode)return;
      injectCss();
      panel=el('aside','etbs-app-downloads'+(edition==='all'?' app-qr-panel':''));
      panel.setAttribute('aria-label',text(tl,'Mobile app downloads','Mga app para sa mobile'));
      if(edition==='all'){
        // QR images are local and contain the exact bilingual portal URL.
        for(const id of ['gtkj','library']){
          const card=el('div','app-qr-card');
          const url=getPortalURL(id,null,tl);
          const open=el('a','app-qr-open');open.href=url;
          open.setAttribute('aria-label',text(tl,'Open ','Buksan ang ')+EDITIONS[id].name+' '+text(tl,'app download page','download page ng app'));
          const img=el('img','app-qr-image');img.src='/apps/qr-'+id+'-'+(tl?'tl':'en')+'.png';img.width=112;img.height=112;img.alt='';
          const copy=el('div','app-qr-copy');
          copy.append(el('strong',null,titleFor(id,tl)),el('span',null,EDITIONS[id].name));
          open.append(img,copy);
          const actions=el('div','app-qr-actions');
          const share=el('button','app-qr-share',text(tl,'Share','Ibahagi'));
          share.type='button';share.dataset.shareUrl=url;share.dataset.shareTitle=EDITIONS[id].name+' | EndTimeBibleStudies';
          share.setAttribute('aria-label',text(tl,'Share ','Ibahagi ang ')+EDITIONS[id].name+' '+text(tl,'app download page','download page ng app'));
          actions.append(el('span','app-qr-action',text(tl,'Open','Buksan')+' ›'),share);
          card.append(open,actions);panel.append(card);
        }
      } else {
        const group=el('div','app-download-edition'),title=el('span','app-download-title');
        const logo=el('img');logo.src='/etbs-official-header-icon.png';logo.alt='';logo.width=36;logo.height=36;
        const name=el('span','app-download-name');
        name.append(el('strong',null,EDITIONS[edition].name+' '+text(tl,'app','app')),el('small',null,text(tl,'Keep your studies one tap away','Isang pindot lang sa iyong mga pag-aaral')));
        title.append(logo,name);group.append(title);
        const actions=el('div','app-download-actions');
        const from=sourceStudy(edition,root.location.pathname);
        const available=Object.keys(PLATFORMS).filter(p=>releases?.[edition]?.[p]);
        if(available.length){
          for(const platform of available){
            const link=el('a','app-download-link');link.href=getPortalURL(edition,platform,tl,from);
            link.append(platformIcon(),doc.createTextNode(platform==='android'?text(tl,'Get Android app','Kunin ang Android app'):text(tl,'Get iPhone app','Kunin ang iPhone app')));
            actions.append(link);
          }
          if(available.length!==2){const more=el('a','app-download-other',text(tl,'Other devices','Iba pang device'));more.href=getPortalURL(edition,null,tl,from);actions.append(more)}
        } else {
          const link=el('a','app-download-link',text(tl,'App downloads','Mga download ng app'));
          link.href=getPortalURL(edition,null,tl,from);actions.append(link);
          if(releaseChecked&&releases)actions.append(el('small','app-download-status',text(tl,'Coming soon','Malapit nang ilabas')));
        }
        const continueButton=el('button','app-continue',text(tl,'Continue to studies','Magpatuloy sa pag-aaral'));
        continueButton.type='button';
        continueButton.addEventListener('click',()=>main.scrollIntoView({behavior:'smooth',block:'start'}));
        actions.append(continueButton);group.append(actions);panel.append(group);
      }
      // Put the choice above the study content, but below the site header.
      // Links has its header inside main; Daniel has a sidebar/main grid.
      // Do not insert an extra child into that grid.
      if(edition==='all'&&header){header.classList.add('app-qr-heading');header.append(panel);}
      else if(header&&header.parentNode)header.parentNode.insertBefore(panel,header.nextSibling);
      else main.parentNode.insertBefore(panel,main);
      renderedEdition=edition;
    }
    refresh();
    // Pending or offline still offers the portal and the original website.
    // Availability only controls actual store/APK links.
    load().then(data=>{releases=data;releaseChecked=true;refresh(true)}).catch(()=>{releaseChecked=true});
    root.addEventListener('hashchange',()=>refresh());
    root.addEventListener('popstate',()=>refresh());
    const main=doc.querySelector('main');
    if(main&&root.MutationObserver)new root.MutationObserver(()=>refresh()).observe(main,{childList:true,subtree:true});
    doc.addEventListener('click',()=>root.setTimeout(()=>refresh(),0),true);
  }
  async function portal(){
    const params=new URL(root.location.href).searchParams;
    const tl=params.get('lang')==='tl';
    const selected=portalEdition(new URL(root.location.href));
    const from=STUDIES[selected].find(entry=>entry[0]===params.get('from'))||STUDIES[selected][0];
    const picked=Object.prototype.hasOwnProperty.call(PLATFORMS,params.get('platform'))?params.get('platform'):null;
    doc.documentElement.lang=tl?'tl':'en';
    doc.title=EDITIONS[selected].name+' | EndTimeBibleStudies';
    doc.getElementById('apps-heading').textContent=selected==='library'?'Daniel & Revelation':EDITIONS[selected].name;
    doc.getElementById('apps-intro').textContent=text(tl,'Choose the app for your phone, or continue studying on the website.','Piliin ang app para sa iyong telepono, o magpatuloy sa pag-aaral sa website.');
    for(const id of ['en','tl']){
      const link=doc.getElementById('app-lang-'+id);
      link.href=getPortalURL(selected,picked,id==='tl',from[0]);
      if(id===(tl?'tl':'en'))link.setAttribute('aria-current','page');
    }
    const back=doc.getElementById('apps-back');back.href=tl?'/links/tl/':'/links/';back.textContent=text(tl,'Return to the study websites','Bumalik sa mga website ng pag-aaral');
    const continueLink=doc.getElementById('apps-continue');
    continueLink.href=languagePath(from[3],tl);
    continueLink.textContent=text(tl,'Continue to ','Magpatuloy sa ')+from[tl?2:1];
    const studyLinks=doc.getElementById('apps-study-links');
    studyLinks.replaceChildren();
    for(const study of STUDIES[selected]){
      const link=el('a','portal-study-link',study[tl?2:1]);link.href=languagePath(study[3],tl);studyLinks.append(link);
    }
    doc.getElementById('apps-study-heading').textContent=text(tl,'Open a study website','Magbukas ng website ng pag-aaral');
    const list=doc.getElementById('apps-list');
    try{
      const releases=await load();
      list.replaceChildren();
      for(const id of [selected]){
        const card=el('article','portal-card'),heading=el('h2',null,EDITIONS[id].name);
        card.append(heading,el('p',null,tl?EDITIONS[id].tl:EDITIONS[id].en));
        const platforms=el('div','portal-platforms');
        const order=picked?[picked,...Object.keys(PLATFORMS).filter(p=>p!==picked)]:Object.keys(PLATFORMS);
        for(const p of order){
          const box=el('section','portal-platform');box.append(el('h3',null,PLATFORMS[p]));
          const release=releases[id][p];
          if(!release){box.append(el('p',null,text(tl,'Not yet available.','Hindi pa available.')))}
          else{
            box.append(el('p',null,text(tl,'Latest version: ','Pinakabagong bersyon: ')+release.version));
            const direct=p==='android'&&new URL(release.url).origin===HOST;
            const link=el('a','portal-download');link.href=release.url;
            if(direct)link.setAttribute('download','');
            link.append(platformIcon(),doc.createTextNode(p==='ios'?text(tl,'Open App Store','Buksan ang App Store'):direct?text(tl,'Download Android app','I-download ang Android app'):text(tl,'Open Google Play','Buksan ang Google Play')));
            box.append(link);
            if(direct)box.append(el('p',null,text(tl,'Open the downloaded file and follow Android’s install prompts. Only install the official app from this page.','Buksan ang na-download na file at sundin ang mga tagubilin ng Android. I-install lamang ang opisyal na app mula sa pahinang ito.')));
            const notes=tl?release.notesTL:release.notesEN;
            if(typeof notes==='string'&&notes.trim())box.append(el('p',null,notes));
          }
          platforms.append(box);
        }
        card.append(platforms);list.append(card);
      }
    }catch(_){list.replaceChildren(el('p',null,text(tl,'App availability could not be checked. Please reload or try again later.','Hindi masuri ang availability ng app. I-reload o subukan muli mamaya.')))}
  }
  if(doc.getElementById('apps-list'))portal();else home();
})(typeof window==='undefined'?globalThis:window);
