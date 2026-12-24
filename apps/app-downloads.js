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
    for(const k of url.searchParams.keys())if(!/^utm_|^(fbclid|gclid)$/i.test(k))return null;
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
  function getPortalURL(edition,platform,tl){
    const url=new URL('/apps/',HOST);
    if(edition!=='all')url.searchParams.set('edition',edition);
    if(platform)url.searchParams.set('platform',platform);
    url.searchParams.set('lang',tl?'tl':'en');
    return url.href;
  }
  if(typeof module==='object'&&module.exports){module.exports={homeEdition,isApp,safeRelease,readManifest,getPortalURL};return}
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
    const link=el('link');link.id='etbs-app-downloads-css';link.rel='stylesheet';link.href='/apps/app-downloads.css?v=1';doc.head.append(link);
  }
  async function home(){
    // Native readers identify themselves before any page script runs.
    if(isApp(root.navigator.userAgent))return;
    if(!HOME_ROUTES[normalize(root.location.pathname)])return;
    let releases;
    try{releases=await load()}catch(_){return}
    const tl=/\/tl\/?$/.test(normalize(root.location.pathname))||normalize(root.location.pathname)==='/tl/';
    let panel=null, renderedEdition=null;
    function refresh(){
      const edition=homeEdition(new URL(root.location.href));
      if(edition===renderedEdition&&panel?.isConnected)return;
      if(panel){panel.remove();panel=null}
      renderedEdition=null;
      if(!edition)return;
      const ids=edition==='all'?Object.keys(EDITIONS):[edition];
      const available=ids.filter(id=>Object.keys(PLATFORMS).some(p=>releases[id][p]));
      if(!available.length)return;
      const main=doc.querySelector('main');
      if(!main||!main.parentNode)return;
      injectCss();
      panel=el('aside','etbs-app-downloads');
      panel.setAttribute('aria-label',text(tl,'Mobile app downloads','Mga app para sa mobile'));
      for(const id of available){
        const group=el('div','app-download-edition'),title=el('span','app-download-title');
        const logo=el('img');logo.src='/etbs-official-header-icon.png';logo.alt='';logo.width=34;logo.height=34;
        title.append(logo,doc.createTextNode(EDITIONS[id].name));group.append(title);
        for(const platform of Object.keys(PLATFORMS)){
          if(!releases[id][platform])continue;
          const link=el('a','app-download-link');link.href=getPortalURL(id,platform,tl);
          link.append(platformIcon(),doc.createTextNode(platform==='android'?text(tl,'Get Android app','Kunin ang Android app'):text(tl,'Get iPhone app','Kunin ang iPhone app')));
          group.append(link);
        }
        panel.append(group);
      }
      main.parentNode.insertBefore(panel,main);
      renderedEdition=edition;
    }
    // The current catalog has no releases until explicitly enabled. Avoid
    // attaching UI or observers when no platform is ready.
    if(!Object.values(releases).some(row=>Object.values(row).some(Boolean)))return;
    refresh();
    root.addEventListener('hashchange',refresh);
    root.addEventListener('popstate',refresh);
    // Some dynamic study sites change history through pushState without a
    // hashchange event. Observe their main content and handle user navigation.
    const main=doc.querySelector('main');
    if(main&&root.MutationObserver)new root.MutationObserver(refresh).observe(main,{childList:true,subtree:true});
    doc.addEventListener('click',()=>root.setTimeout(refresh,0),true);
  }
  async function portal(){
    const params=new URL(root.location.href).searchParams;
    const tl=params.get('lang')==='tl';
    const selected=Object.prototype.hasOwnProperty.call(EDITIONS,params.get('edition'))?params.get('edition'):'all';
    const picked=Object.prototype.hasOwnProperty.call(PLATFORMS,params.get('platform'))?params.get('platform'):null;
    doc.documentElement.lang=tl?'tl':'en';
    doc.title=text(tl,'Mobile apps | EndTimeBibleStudies','Mga mobile app | EndTimeBibleStudies');
    doc.getElementById('apps-heading').textContent=text(tl,'Mobile apps','Mga mobile app');
    doc.getElementById('apps-intro').textContent=text(tl,'Keep your Bible studies just one tap away.','Buksan ang iyong mga pag-aaral sa Bibliya sa isang pindot lamang.');
    for(const id of ['en','tl']){
      const link=doc.getElementById('app-lang-'+id);
      link.href=getPortalURL(selected,picked,id==='tl');
      if(id===(tl?'tl':'en'))link.setAttribute('aria-current','page');
    }
    const back=doc.getElementById('apps-back');back.href=tl?'/links/tl/':'/links/';back.textContent=text(tl,'Return to the study websites','Bumalik sa mga website ng pag-aaral');
    const list=doc.getElementById('apps-list');
    try{
      const releases=await load();
      list.replaceChildren();
      for(const id of selected==='all'?Object.keys(EDITIONS):[selected]){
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
