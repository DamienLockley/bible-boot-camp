(()=>{
'use strict';

const STORAGE='discover-truth-tl-v1';
const CONNECT_ENDPOINT=(window.SITE_CONFIG && window.SITE_CONFIG.contactWebAppUrl)||''; // Public Apps Script endpoint, never an email address.
const main=document.getElementById('main');
const modal=document.getElementById('connectModal');
const connectForm=document.getElementById('connectForm');
const connectStatus=document.getElementById('connectStatus');

const saved=(()=>{try{return JSON.parse(localStorage.getItem(STORAGE))||{}}catch{return {}}})();
const user={
  completed:Array.isArray(saved.completed)?saved.completed:[],
  notes:(saved.notes&&typeof saved.notes==='object')?saved.notes:{},
  read:(saved.read&&typeof saved.read==='object')?saved.read:{},
  quizPassed:(saved.quizPassed&&typeof saved.quizPassed==='object')?saved.quizPassed:{},
  theme:saved.theme||'light',
  font:Number(saved.font)||0
};
const state={search:''};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
window.GTKJ_STUDY_CHOICES=STUDIES.map(s=>({id:s.id,title:s.title}));
const COURSE_ORDER_IDS=["word","history","controversy","salvation","spirit","sanctuary","blue-stone","law","sabbath","prayer","baptism","living","health","stewardship","nature","second-coming","millennium","hell","seventy-weeks","judgement","1844","antichrist","america","mark","prophecy-gift","godhead","remnant","witnessing"];
const ORDER=COURSE_ORDER_IDS.map(id=>STUDIES.find(s=>s.id===id)).filter(Boolean);
const STUDY_ART={
 word:'word', controversy:'controversy', spirit:'spirit', sanctuary:'sanctuary',
 salvation:'salvation',law:'law',antichrist:'antichrist','seventy-weeks':'seventy-weeks',
 history:'history',judgement:'judgement','1844':'1844',america:'america','blue-stone':'blue-stone',
 sabbath:'sabbath','second-coming':'second-coming',nature:'nature',mark:'mark',
 millennium:'millennium',hell:'hell','prophecy-gift':'prophecy-gift',remnant:'remnant',
 living:'living',prayer:'prayer',health:'health',baptism:'baptism',godhead:'godhead',
 stewardship:'stewardship',witnessing:'witnessing'
};

function completed(id){return user.completed.includes(id)}
function checkedCount(id){return new Set(user.read[id]||[]).size}
function allRead(id){return checkedCount(id)>=(DEPTH[id]?.steps?.length||0)}
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(user));window.BIBLE_ACCOUNT?.save?.()}catch{toast('Hindi magamit ang imbakan sa browser na ito.')}}
let toastTimer;
function toast(msg){const e=document.getElementById('toast');e.textContent=msg;e.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('visible'),3000)}

function firstIncompleteIndex(){
  for(let i=0;i<ORDER.length;i++) if(!completed(ORDER[i].id)) return i;
  return ORDER.length;
}
function unlockedIndex(){return Math.min(firstIncompleteIndex(), ORDER.length-1)}
function isUnlocked(id){
  const ix=ORDER.findIndex(s=>s.id===id);
  if(ix===-1) return false;
  if(completed(id)) return true;
  if(window.BIBLE_ALL_UNLOCKED===true) return true;
  if(Array.isArray(window.BIBLE_SELECTED_STUDIES)&&window.BIBLE_SELECTED_STUDIES.includes(id)) return true;
  return ix<=unlockedIndex();
}
function nextStudy(){
  const ix=firstIncompleteIndex();
  if(ix>=ORDER.length) return null;
  return ORDER[ix];
}
function completionPercent(){return Math.round((user.completed.length/ORDER.length)*100)}

function applyTheme(){
  document.documentElement.dataset.theme=user.theme;
  document.documentElement.style.setProperty('--reading',(1.05+user.font*.085)+'rem');
  document.getElementById('themeButton').textContent=user.theme==='light'?'☾':'☼';
}

function nav(section){
  location.hash=section==='home'?'':section==='progress'?'#journey':'#about';
  route();
  window.scrollTo({top:0,behavior:'instant'});
}

function goStudy(id){
  if(!isUnlocked(id)){
    const current=nextStudy();
    toast(current?`Tapusin muna ang “${current.title}”; magiging handa ang kasunod na aralin.`:'Magiging handa ang araling ito kapag natapos mo ang mga naunang aralin.');
    return;
  }
  location.hash='#study='+encodeURIComponent(id);
  route();
  window.scrollTo({top:0,behavior:'instant'});
}

function progressBanner(){
  const n=user.completed.length;
  return `<div class="progress-banner"><div class="progress-circle" style="--pct:${completionPercent()}%"><span>${completionPercent()}%</span></div><div class="progress-caption"><strong>${n} sa ${ORDER.length} araling natapos</strong><p>${n===0?'Magsimula sa Aralin 1 at magpatuloy nang sunod-sunod.':n===ORDER.length?'Natapos mo na ang lahat ng aralin.':`Ang kasunod mong aralin ay <b>${esc(nextStudy()?.title||'complete')}</b>.`}</p></div><button class="btn btn-outline" data-action="journey">Aking Paglalakbay</button></div>`
}

const CARD_SUMMARIES = {
  "1844": "Ano ang kaugnayan ng isang hula sa Daniel, ng sinaunang Araw ng Pagtubos, at ng taong 1844? Sundan ang takbo ng panahon sa hula at tuklasin ang itinuturo ng santuwaryo tungkol sa patuloy na gawain ni Cristo sa langit at kung bakit mahalaga ito sa mga mananampalataya ngayon.",
  "word": "Sa buong kasaysayan, ipinagbawal, sinunog at tinangkang lipulin ang Biblia, ngunit nananatili itong pinakamabiling aklat sa lahat ng panahon. Siyasatin ang panaginip ng isang sinaunang hari sa Daniel at ihambing ang mga hula nito sa kasaysayan ng mga bansa. May dahilan ba upang maniwalang alam ng Diyos ang hinaharap?",
  "history": "Si Jesus ba ay isang alamat lamang? Siyasatin ang patotoo ng mga manunulat ng Ebanghelyo at ang mga sinaunang sulating Romano at Judio tungkol kay Jesus at sa unang mga Kristiyano. Tuklasin kung ano ang ipinahihiwatig ng ebidensiya tungkol sa Kanyang buhay at kung bakit mahalaga ang Kanyang pagkabuhay na mag-uli.",
  "controversy": "Kung kayang wakasan ng Diyos ang pagdurusa, bakit hindi pa Niya ito ginagawa? Alamin kung paano nagsimula ang paghihimagsik sa langit, kung bakit mahalaga ang kalayaan sa tunay na pag-ibig, at kung paano inihahayag ng krus ang katangian ng Diyos sa tunggalian ng mabuti at masama.",
  "salvation": "Nais mo na bang maitama ang nakaraan o makalaya mula sa isang nakasanayang gawain? Tuklasin kung bakit naparito si Jesus, kung ano ang kahulugan ng Kanyang sakripisyo para sa iyo, at kung paano nag-aalok ang Kanyang biyaya hindi lamang ng kapatawaran kundi ng pagkakataong magsimula ng bagong buhay.",
  "spirit": "Bakit kung minsan ay patuloy nating ginagawa ang mga bagay na nais na nating tigilan? Nangako si Jesus ng isang Katulong na gagabay sa atin sa katotohanan at babago sa ating puso. Tuklasin kung paano kumikilos ang Espiritu Santo sa araw-araw at nagdudulot ng pagbabagong hindi kayang gawin ng sariling pagsisikap lamang.",
  "sanctuary": "Bakit iniutos ng Diyos sa Kanyang bayan na magtayo ng santuwaryo na may natatanging kagamitan, mga seremonya at mga handog? Tuklasin kung paano inihahayag ng mga sinaunang sagisag na ito ang bigat ng kasalanan, ang hangarin ng Diyos na mapalapit sa atin, at ang gawaing isinakatuparan ni Jesus.",
  "blue-stone": "Ano kaya ang kaugnayan ng mga kulay ng kasuotan ng sinaunang saserdote sa isang mahiwagang babae sa Apocalipsis? Siyasatin ang mga sagisag sa Biblia, lalo na ang kulay asul, at pag-isipan ang itinuturo ng mga ito tungkol sa kaugnayan ng pagsamba at mga utos ng Diyos.",
  "law": "Maraming tao ang nag-aakalang inaalis ng mga utos ang ating kalayaan. Ngunit ano kaya ang buhay kung tunay na iniibig ng lahat ang Diyos at ang kapwa? Alamin kung paano inihahayag ng Sampung Utos ang katangian ng Diyos at kung bakit ang pagsunod ay tugon sa Kanyang biyaya, hindi paraan upang makamit ito.",
  "sabbath": "Sa mundong halos walang pahinga, isipin ang isang buong araw na inilaan para sa pagpapahinga, pakikipag-ugnayan sa kapwa at panahon kasama ang Diyos. Balikan ang Paglikha, tuklasin kung bakit pinagpala ng Diyos ang ikapitong araw, at alamin kung paano ipinakita ni Jesus ang tunay na layunin nito.",
  "prayer": "Nanalangin ka na ba at naisip kung may nakikinig sa iyo? Alamin kung paano nanalangin si Jesus, kung bakit naiiba minsan ang mga sagot sa ating inaasahan, at kung paano mapapalalim ng tapat na pakikipag-usap sa Diyos ang ating pagtitiwala sa Kanya sa masaya man o mahirap na panahon.",
  "baptism": "Bakit pinili mismo ni Jesus na magpabautismo? Tuklasin ang kahulugan ng paglubog sa tubig at muling pag-ahon, at kung ano ang ipinahahayag ng hayagang pagpapasyang ito tungkol sa pagtalikod sa dating buhay at pagsisimula ng bagong buhay kasama si Cristo.",
  "living": "Binabago ba ng pagsunod kay Jesus ang ating pananamit, paggastos at paghahangad ng pagsang-ayon ng iba? Siyasatin ang kaugnayan ng panlabas na mga pagpapasya sa ating panloob na pagkatao, at tuklasin ang pagpapahalaga sa sarili na hindi nakasalalay sa anyo, ari-arian o opinyon ng ibang tao.",
  "health": "Bakit naglaan si Jesus ng maraming panahon sa pag-aalaga sa mga maysakit? Siyasatin ang malasakit ng Biblia sa buong pagkatao, kabilang ang pang-araw-araw na mga gawi, kalusugan ng katawan at pananagutan nating ingatan ang buhay na ipinagkaloob ng Diyos.",
  "stewardship": "Paano kung ang ating oras, salapi at kakayahan ay hindi lamang mga pag-aari kundi mga kaloob na ipinagkatiwala sa atin? Alamin ang mga prinsipyo ng Biblia tungkol sa ikapu, pagkabukas-palad at matalinong pamamahala, at kung paano mababago ng pasasalamat at pagtitiwala sa Diyos ang ating mga prayoridad.",
  "nature": "Kapag namatay ang isang tao, binabantayan pa ba niya tayo, nagdurusa sa ibang lugar, o nagpapahinga hanggang sa pagkabuhay na mag-uli? Siyasatin ang sinasabi ng Kasulatan tungkol sa pinagmulan ng buhay ng tao, kalagayan ng mga patay, at pag-asang iniaalok ni Jesus sa kabila ng libingan.",
  "second-coming": "Marami nang hula tungkol sa katapusan ng mundo. Ngunit ano ba talaga ang sinabi ni Jesus tungkol sa Kanyang pagbabalik? Siyasatin ang paglalarawan ng Biblia sa Kanyang hayag at maluwalhating pagparito at tuklasin kung bakit ang Kanyang pangako ay dahilan ng pag-asa sa halip na takot.",
  "millennium": "Ano ang mangyayari sa lupa, sa mga naligtas at sa mga napahamak pagkatapos bumalik ni Jesus? Sundan ang mga pangyayaring inilalarawan sa Apocalipsis 20 at tuklasin ang kaugnayan ng isang libong taon sa katarungan ng Diyos at sa ganap na pagwawakas ng kasamaan.",
  "hell": "Maaari bang pagtugmain ang walang katapusang pagdurusa at ang isang Diyos ng pag-ibig? Siyasatin ang mga salita ng Biblia tungkol sa apoy, kamatayan at huling paghuhukom, at pag-isipan kung ang parusa sa kasalanan ay walang hanggang pagpapahirap o ang ganap na paglipol sa kasamaan.",
  "seventy-weeks": "Maaari bang tukuyin ng isang sinaunang hula ang panahon ng Mesiyas maraming siglo bago isinilang si Jesus? Siyasatin ang pitumpung sanlinggo ni Daniel, simula sa utos na muling itayo ang Jerusalem, at sundan ang kaugnayan nito sa ministeryo at sakripisyo ni Cristo.",
  "judgement": "Kung alam na ng Diyos ang lahat, bakit kailangan pa ng paghuhukom? Tuklasin ang inihahayag ng Biblia tungkol sa katarungan, pananagutan at gawain ni Jesus para sa atin. Pag-isipan kung paano ipinakikita ng paghuhukom ang pagiging makatarungan ng Diyos at nagbibigay ng katiyakan sa mga nagtitiwala sa Kanya.",
  "antichrist": "Maaari bang magkubli sa relihiyon mismo ang pagsalungat kay Cristo? Siyasatin ang mga paglalarawan ng hula sa isang kapangyarihang nag-aangkin ng awtoridad sa relihiyon at alamin kung paano makikilala ang mga turong humahalili kay Jesus sa halip na akayin tayo sa Kanya.",
  "america": "Paano maiuugnay ang isang bansang kilala sa kalayaan sa isang hula tungkol sa sapilitang pagsamba? Siyasatin ang ikalawang halimaw sa Apocalipsis 13, ang mga pahiwatig sa kasaysayan upang makilala ito, at ang kahalagahan ng pagtatanggol sa kalayaan ng budhi.",
  "mark": "Ang tanda ba ng halimaw ay isang pisikal na bagay lamang, o may mas malalim na usaping ipinakikita ang Apocalipsis? Siyasatin ang pagkakaiba ng pagsamba sa Manlilikha at sapilitang pagpapasakop, at tuklasin kung bakit mahalaga ang mga utos ng Diyos at kalayaan ng budhi.",
  "prophecy-gift": "Paano natin makikilala ang tunay na mensahero ng Diyos mula sa isang gumagawa ng maling pag-aangkin? Alamin ang layunin ng kaloob ng hula sa iglesiang Kristiyano at ang mga pamantayan ng Biblia sa pagsusuri ng mga pahayag na propetiko nang hindi isinasantabi ang Kasulatan.",
  "godhead": "Ano ba talaga ang katangian ng Diyos, at paano Siya ipinakikilala sa atin ni Jesus? Siyasatin ang itinuturo ng Kasulatan tungkol sa Ama, Anak at Espiritu Santo, at pag-isipan ang kahulugan ng kanilang pagkakaisa sa pag-ibig at layunin para sa ating kaugnayan sa Diyos.",
  "remnant": "Sa dami ng mga iglesya at magkakaibang paniniwala, paano natin makikilala ang isang pamayanang tapat na sumusunod kay Jesus? Siyasatin ang paglalarawan ng Biblia sa bayan ng Diyos sa huling panahon, ang kanilang misyon, at kung bakit mas mahalaga ang katapatan kay Cristo kaysa sa isang katawagan sa relihiyon.",
  "witnessing": "Nais mo na bang ibahagi ang iyong pananampalataya ngunit nag-alalang baka lumayo ang kausap mo? Tuklasin kung paano nilapitan ni Jesus ang mga tao nang may malasakit, at kung paano natin maibabahagi ang ginawa Niya para sa atin habang iginagalang ang kalayaan ng iba."
};
function card(s,index){
  const locked=!isUnlocked(s.id);
  const isNext=nextStudy()?.id===s.id;
  return `<article class="course-card ${locked?'is-locked':''}"><div class="card-inside"><div class="card-top"><span class="eyebrow">ARALIN ${String(index+1).padStart(2,'0')} · ${esc(s.tag)}</span>${completed(s.id)?'<span class="done-mark">✓ Tapos na</span>':locked?'<span class="lock-mark">↗ Sa susunod</span>':isNext?'<span class="next-mark">Susunod</span>':''}</div><div class="card-title">${esc(s.title)}</div><p class="card-lead">${bibleRef(esc(s.lead))}</p>${CARD_SUMMARIES[s.id]?`<p class="card-summary">${esc(CARD_SUMMARIES[s.id])}</p>`:""}</div><div class="card-footer"><span>${locked?'MAGIGING BUKAS SA PAGPAPATULOY':'30–45 MINUTONG PAG-AARAL'}</span><button type="button" ${locked?'disabled':''} data-study="${esc(s.id)}" aria-label="${locked?'Sa susunod: ':'Buksan '}${esc(s.title)}">${locked?'Sa susunod':'Buksan ang aralin →'}</button></div></article>`;
}

function renderCards(){
  const q=state.search.trim().toLowerCase();
  const results=ORDER.filter(s=>!q||[s.title,s.lead,CARD_SUMMARIES[s.id],s.intro,s.tag,...s.verses].join(' ').toLowerCase().includes(q));
  const el=document.getElementById('courseGrid');
  if(!el) return;
  el.innerHTML=results.length?results.map((s,i)=>card(s,ORDER.indexOf(s))).join(''):`<div class="empty" style="grid-column:1/-1"><h3>Walang katugmang aralin</h3><p class="muted">Subukan ang mas simpleng paghahanap.</p><button class="btn btn-outline" data-action="clear-search">Burahin ang paghahanap</button></div>`;
}

function renderStartHere(){
  const items=(START_HERE.sections||[]).map(s=>`<section class="panel"><h2>${esc(s.heading)}</h2>${(s.paragraphs||[]).map(p=>`<p>${bibleRef(esc(p))}</p>`).join('')}</section>`).join('');
  main.innerHTML=`<header class="detail-head"><a class="back-button" href="#">← Bumalik sa mga Aralin</a><span class="kicker">MALIGAYANG PAGDATING • MAGSIMULA DITO</span><h1>Pagkilala kay Hesus</h1><p class="lead">Panimula sa iyong paglalakbay sa pag-aaral ng Biblia</p></header><div class="detail-main">${items}<div class="foot-actions"><a class="btn btn-primary" href="#study=${esc(ORDER[0].id)}">Simulan ang Aralin 1 →</a></div></div>`;
}

function renderBasics(){
  const basics=START_HERE.basics||[];
  const items=basics.map(item=>`<details class="basics-question"><summary>${esc(item.question)}</summary><div class="basics-answers">${(item.answers||[]).map(answer=>`<p>${bibleRef(esc(answer))}</p>`).join('')}</div></details>`).join('');
  main.innerHTML=`<header class="detail-head"><a class="back-button" href="#">← Bumalik sa mga Aralin</a><span class="kicker">MGA PANGUNAHING TANONG</span><h1>Mga Pangunahing Tanong</h1><p class="lead">Mga panimulang tanong tungkol kay Hesus, sa Biblia, sa propesiya at sa pananampalataya.</p></header><div class="detail-main"><section class="basics-list" aria-label="Mga Pangunahing Tanong">${items}</section>${(START_HERE.basicsClosing||[]).map(text=>`<p class="basics-closing">${esc(text)}</p>`).join('')}<div class="foot-actions"><a class="btn btn-primary" href="#study=${esc(ORDER[0].id)}">Simulan ang Aralin 1 →</a></div></div>`;
}

function renderHome(){
  const next=nextStudy()||ORDER[0];
  main.innerHTML=`<section class="hero"><div class="hero-copy"><span class="kicker">MGA PAG-AARAL SA BIBLIA UPANG MATUKLASAN ANG KATOTOHANAN</span><h1>Kilalanin ang Diyos.<br>Tuklasin ang katotohanan.</h1><p>Malinaw na mga pag-aaral sa Biblia para sa mga nais umunawa sa Kasulatan nang sunod-sunod. Mabubuksan ang susunod na aralin kapag natapos ang nauna.</p><a class="btn btn-primary" href="#the-basics">Mga Pangunahing Tanong <span aria-hidden="true">→</span></a><div class="hero-stats"><span>✦ ${ORDER.length} aralin</span><i class="dot"></i><span>Batay sa Biblia</span><i class="dot"></i><span>Isang aralin sa bawat pagkakataon</span></div></div><div class="hero-art"><div class="verse">“At inyong makikilala ang katotohanan, at ang katotohana'y magpapalaya sa inyo.”<span>JUAN 8:32</span></div></div></section>
    <div class="welcome-guide-grid">
      <section class="panel how-guide-panel"><span class="kicker">BAGO KA MAGSIMULA</span><h2>Paano Mag-aral ng Biblia?</h2><p>Sampung praktikal na prinsipyo sa pagbabasa at pag-unawa sa Kasulatan at sa pagtuklas ng katotohanan. Ito ay libreng gabay, hindi isang bilang na aralin.</p><a class="btn btn-primary" href="how-to-study-the-bible.html">Basahin ang Gabay →</a></section>
      <section class="panel how-guide-panel reliability-guide-panel"><span class="kicker">KARAGDAGANG PANIMULANG GABAY</span><h2>${esc(window.BIBLE_RELIABILITY_HOME?.title || 'Mapagkakatiwalaan ba ang Biblia?')}</h2><p>${esc(window.BIBLE_RELIABILITY_HOME?.lead || 'Suriin ang mga sinaunang manuskrito, mga patotoo, at arkeolohiya bago magpasya.')}</p><a class="btn btn-primary" href="bible-reliability.html">Suriin ang Ebidensiya →</a></section>
    </div>
    <section class="panel creation-promo" aria-label="Mga pag-aaral tungkol sa Paglikha"><img src="/creation/assets/cards/creation-week.jpg" alt="Magandang tanawin ng nilikha" loading="lazy"><div class="creation-promo-copy"><span class="kicker">IBA PANG PAG-AARAL SA BIBLIA</span><h2>Paglikha Hanggang sa Muling Paglikha</h2><p>Pag-aralan ang pitong araw ng Paglikha, ang Baha, at ang pagtubos.</p><div class="creation-promo-actions"><a class="btn btn-primary" href="/creation/tl/">Paglikha</a></div></div></section>
    <section class="feature-row" aria-label="Paano gamitin ang mga aralin"><div class="feature"><div class="glyph">📖</div><div><strong>Payak na pagtuturo ng Biblia</strong><p>Ipinapaliwanag ng bawat aralin ang paksa sa malinaw na pananalita.</p></div></div><div class="feature"><div class="glyph">💬</div><div><strong>Mga tanong sa buhay</strong><p>Sinasagot ng bawat aralin ang mga karaniwang tanong tungkol sa pananampalataya.</p></div></div><div class="feature"><div class="glyph">🔓</div><div><strong>Gabay na sunod-sunod</strong><p>Sunod-sunod ang mga aralin upang maging pundasyon ang naunang aralin sa kasunod.</p></div></div></section>
    <div id="library" class="section-head"><div><span class="kicker">IYONG GABAY SA PAG-AARAL</span><h2>Mag-aral nang sunod-sunod</h2><p>Maghanap ng paksa sa ibaba. Mabubuksan ang mga susunod na aralin kapag natapos ang nauna.</p></div><button class="btn btn-outline" data-action="connect">Humingi ng Tulong</button></div>
    <div class="library-control"><div class="search-wrap"><span class="search-icon" aria-hidden="true">⌕</span><input type="search" id="searchInput" placeholder="Maghanap ng paksa o tanong..." aria-label="Maghanap ng paksa sa Biblia" value="${esc(state.search)}" /></div></div>
    <div class="course-grid" id="courseGrid"></div>`;
  renderCards();
  document.getElementById('searchInput').addEventListener('input',e=>{state.search=e.target.value;renderCards()});
}

function bibleRef(text){return String(text||'').replace(new RegExp("(?:Awit\\ ng\\ mga\\ Awit|1\\ Thessalonians|Song\\ of\\ Solomon|2\\ Thessalonians|2\\ Corinthians|1\\ Corinthians|Deuteronomio|Lamentations|Mga\\ Kawikaan|Mga\\ Panaghoy|1\\ Tesalonica|Ecclesiastes|1\\ Chronicles|2\\ Tesalonica|2\\ Chronicles|Deuteronomy|Philippians|Apocalipsis|Mga\\ Bilang|Colossians|Revelation|Zechariah|Zephaniah|2\\ Timoteo|1\\ Corinto|2\\ Cronica|Galatians|Ephesians|2\\ Corinto|1\\ Timoteo|2\\ Timothy|1\\ Timothy|Mga\\ Hukom|1\\ Cronica|Leviticus|Jeremias|Mga\\ Awit|Panaghoy|2\\ Samuel|Philemon|Levitico|Zacarias|Zefanias|Nehemiah|1\\ Samuel|Proverbs|Nehemias|Santiago|Mga\\ Gawa|Jeremiah|Malakias|Habakkuk|Kawikaan|Obadias|Malachi|Filemon|1\\ Peter|Hebrews|Colosas|2\\ Pedro|Obadiah|Numbers|Matthew|Ezekiel|2\\ Peter|2\\ Kings|Genesis|Habacuc|Filipos|1\\ Pedro|1\\ Kings|Galacia|1\\ Hari|Esther|Judges|3\\ Juan|Marcos|Isaiah|1\\ John|Bilang|Haggai|Psalms|2\\ Juan|Hebreo|2\\ Hari|Isaias|Daniel|Exodus|Joshua|2\\ John|1\\ Juan|Romans|3\\ John|James|Mikas|Jonah|Exodo|Judas|Mateo|Hosea|Micah|Oseas|Titus|Hagai|Hukom|Jonas|Lucas|Efeso|Nahum|Josue|Joel|Luke|Roma|Awit|Mark|Tito|Amos|Acts|Ruth|John|Ezra|Juan|Gawa|Jude|Job)\\s+\\d{1,3}(?::\\s*\\d+(?:\\s*[\u2013\u2212-]\\s*\\d+)?(?:\\s*[,;]\\s*\\d+(?::\\d+)?(?:\\s*[\u2013\u2212-]\\s*\\d+)?)*)?",'g'),raw=>`<button type="button" class="verse-link" data-bible-ref="${esc(raw.trim())}">${esc(raw)}</button>`)}
function addedPics(id,section,index){
  const pics=(STUDY_INLINE_IMAGES[id]||[]).filter(p=>p.section===section&&p.index===index);
  if(!pics.length)return '';
  const blocks=[];
  let gallery=[];let galleryTitle='';
  function flush(){if(gallery.length){blocks.push(`<div class="study-gallery"><h4>${esc(galleryTitle)}</h4><div class="study-gallery-grid">${gallery.join('')}</div></div>`);gallery=[];galleryTitle='';}}
  for(const p of pics){
    const figure=`<figure class="inserted-larawan"><button type="button" class="image-zoom-button" data-image-zoom="${esc(p.src)}" data-image-alt="${esc(p.caption||'Larawan ng aralin sa Biblia')}" aria-label="Palakihin ${esc(p.caption||'larawan')}"><img src="${esc(p.src)}" loading="lazy" alt="${esc(p.caption||'Larawan ng aralin sa Biblia')}"/><span class="image-zoom-hint">⤢ Palakihin</span></button>${p.caption?`<figcaption>${esc(p.caption)}</figcaption>`:''}</figure>`;
    if(p.gallery){if(gallery.length&&galleryTitle!==p.gallery)flush();galleryTitle=p.gallery;gallery.push(figure);}
    else{flush();blocks.push(figure);}
  }
  flush();return blocks.join('');
}

function media(s){
  const image=BIBLEWORLD_IMAGES[STUDY_ART[s.id]||s.art];
  if(!image) return '';
  return `<div class="media-box"><button type="button" class="image-zoom-button" data-image-zoom="${esc(image.src)}" data-image-alt="${esc(s.title)}"><img src="${esc(image.src)}" loading="lazy" alt="${esc(image.alt||image.credit||s.title)}" onerror="this.closest('.media-box').style.display='none'"></button></div>`;
}

function renderStudy(s){
  const ix=ORDER.findIndex(x=>x.id===s.id);
  const next=ORDER[ix+1];
  const previous=ORDER[ix-1];
  const nextLocked=next && !isUnlocked(next.id);
  main.innerHTML=`<header class="detail-head"><button class="back-button" data-action="home">← Bumalik sa mga Aralin</button><div><span class="kicker">ARALIN SA BIBLIA ${String(ix+1).padStart(2,'0')} · ${esc(s.tag)}</span> ${completed(s.id)?'<span class="pill">✓ Natapos</span>':''}</div><h1>${esc(s.title)}</h1><p class="lead">${bibleRef(esc(s.lead))}</p></header>
  <div class="detail-grid"><div class="detail-main">
  <section class="panel intro-panel"><span class="kicker">PANGKALAHATANG PANANAW · HUMIGIT-KUMULANG 30–45 MINUTO</span><p>${bibleRef(esc(s.intro))}</p></section>${media(s)}${addedPics(s.id,'intro',0)}
  <section class="panel"><div class="panel-header"><span class="small-round">01</span><h2>Unawain ang mensahe</h2></div>${s.ideas.map(p=>`<article class="idea"><h3>${esc(p[0])}</h3><p>${bibleRef(esc(p[1]))}</p><div class="scripture">Basahin: ${bibleRef(p[2])}</div>${addedPics(s.id,'idea',s.ideas.indexOf(p))}</article>`).join('')}</section>

  <section class="panel connection-panel"><div class="panel-header"><span class="small-round">✦</span><h2>Unawain ang mahahalagang ugnayan</h2></div><p class="reading-guidance">Ang mga karagdagang paliwanag na ito ay nagpapalalim sa aralin. Basahin ang mga talata at pag-isipan ang pagkakaugnay ng mga ito sa mga naunang aralin.</p>
    ${(CONNECTIONS[s.id]||[]).map((c,i)=>`<article class="connection-item"><div class="connection-top"><span class="step-number">${String(i+1).padStart(2,'0')}</span><h3>${esc(c[0])}</h3></div><div class="scripture">Basahin nang magkasama: ${bibleRef(c[1])}</div><p>${bibleRef(esc(c[2]))}</p>${addedPics(s.id,'connection',i)}</article>`).join('')}
  </section>
  <section class="panel depth-panel">
    <div class="panel-header"><span class="small-round">02</span><h2>Pag-aralan ang Biblia nang sunod-sunod</h2></div>
    <p class="reading-guidance">Maglaan ng mga 3–5 minuto sa bawat pagbasa. Basahin sa konteksto, pag-isipan ang paliwanag, at saka tingnan ang iminungkahing sagot.</p>
    <div class="principle-box"><span class="kicker">PRINSIPYONG DAPAT MAUNAWAAN</span><p>${bibleRef(esc(DEPTH[s.id]?.principle||s.intro))}</p>${addedPics(s.id,'principle',0)}</div>
    ${((DEPTH[s.id]&&DEPTH[s.id].steps)||[]).map((st,i)=>`<article class="bible-stop" id="stop-${i}"><div class="stop-head"><span class="step-number">${String(i+1).padStart(2,'0')}</span><div><div class="stop-ref">BASAHIN · ${bibleRef(st[0])}</div><h3>${esc(st[1])}</h3></div></div><p>${bibleRef(esc(st[2]))}</p>${addedPics(s.id,'step',i)}<div class="look-closer"><strong>Pag-isipan ito</strong><p>${bibleRef(esc(st[3]))}</p><details class="answer-reveal"><summary>Tingnan ang iminungkahing sagot</summary><p>${bibleRef(esc(st[4]))}</p></details></div></article>`).join('')}
    
  </section>
  <section class="panel"><div class="panel-header"><span class="small-round">03</span><h2>Mga tanong sa buhay</h2></div><p class="muted">Pindutin ang tanong upang makita ang iminungkahing sagot.</p>${s.qa.map(({0:q,1:a})=>`<details class="qitem"><summary>${bibleRef(esc(q))}</summary><div class="answer"><strong>Sagot na batay sa Biblia:</strong> ${bibleRef(esc(a))}</div>${addedPics(s.id,'qa',s.qa.findIndex(z=>z[0]===q))}</details>`).join('')}</section>
  <section class="panel"><div class="panel-header"><span class="small-round">04</span><h2>Isabuhay ang aralin</h2></div><div class="prompt">${bibleRef(esc(s.act))}</div><div class="prompt" style="margin-top:12px"><strong>Karagdagang personal na gawain:</strong> ${bibleRef(esc(DEPTH[s.id]?.practice||s.act))}</div>${addedPics(s.id,'end',0)}<div class="journal-title" style="margin-top:21px"><strong>Aking pribadong pagninilay</strong><span>Naka-save sa iyong account kung naka-sign in; kung hindi, sa device na ito</span></div><textarea id="studyNotes" placeholder="Ano ang tumatak sa iyo? Anong mga tanong ang mayroon ka pa?" aria-label="Pribadong tala ng pagninilay"></textarea><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><span class="study-notice" id="notesStatus">Naka-save sa browser na ito</span><button class="mini-link" type="button" data-action="save-notes">I-save ang tala</button></div></section>
  ${window.GTKJ_RENDER_COURSE_ADDONS?window.GTKJ_RENDER_COURSE_ADDONS(s,ix):''}
  <div class="foot-actions"><button class="btn btn-dark" id="completeStudyBtn" data-action="complete" data-id="${esc(s.id)}" ${completed(s.id)||(!window.GTKJ_HAS_NO_QUIZ?.(s.id) && !user.quizPassed[s.id])?'disabled':''}>${completed(s.id)?'✓ Natapos ang aralin':(!window.GTKJ_HAS_NO_QUIZ?.(s.id) && !user.quizPassed[s.id])?'Sagutan muna ang mga tanong':'✓ Tapusin at buksan ang kasunod'}</button><button class="btn btn-outline" data-action="share" data-id="${esc(s.id)}">Ibahagi ang araling ito ↗</button></div>
  <div class="study-notice" id="finishHint">${completed(s.id)?'Maaari mong balikan ang araling ito anumang oras.':(!window.GTKJ_HAS_NO_QUIZ?.(s.id) && !user.quizPassed[s.id])?'Sagutin nang tama ang mga tanong upang matapos ang aralin.':'Maaari mo nang tapusin ang aralin.'}</div>
  <div class="foot-actions">${previous?`<button class="btn btn-outline" data-study="${esc(previous.id)}">← Nakaraan</button>`:'<span></span>'}${next?`<button class="btn btn-outline" ${nextLocked?'disabled':''} data-study="${esc(next.id)}">${nextLocked?'Magiging handa ang kasunod pagkatapos nito':'Susunod na aralin →'}</button>`:`<button class="btn btn-outline" data-action="journey">Tingnan ang paglalakbay →</button>`}</div>
  <p class="study-notice">Tinutulungan ka ng mga araling ito na maunawaan ang katotohanan ng Biblia. Suriin ang bawat turo ayon sa konteksto ng Kasulatan.</p>
  </div></div>`;
  const field=document.getElementById('studyNotes');
  field.value=user.notes[s.id]||'';
  let savedTimer;
  field.addEventListener('input',()=>{user.notes[s.id]=field.value;save();document.getElementById('notesStatus').textContent='Nai-save ✓';clearTimeout(savedTimer);savedTimer=setTimeout(()=>document.getElementById('notesStatus')&&(document.getElementById('notesStatus').textContent='Naka-save sa browser na ito'),2000)});
}

function renderJourney(){
  const current=nextStudy();
  main.innerHTML=`<header class="article-hero"><span class="kicker">IYONG PAGLALAKBAY SA PAG-AARAL</span><h1>Isa-isang hakbang.</h1><p>Naka-save ang progreso at tala mo sa iyong online account kapag naka-sign in; kung hindi, sa browser na ito.</p></header>${progressBanner()}<section class="reading-card"><h3>Magpatuloy sa huli mong aralin</h3><p>${current?`Ang kasunod mong aralin ay <b>${esc(current.title)}</b>.`:'Natapos mo na ang lahat ng aralin. Maaari mong balikan ang alinmang paksa.'}</p>${current?`<button class="btn btn-dark" data-study="${esc(current.id)}">Magpatuloy sa ${esc(current.title)} →</button>`:''}</section><div class="section-head"><div><h2>Lahat ng aralin</h2><p>${user.completed.length} natapos · ${ORDER.length-user.completed.length} natitira</p></div><button class="btn btn-outline" data-action="connect">Humingi ng Tulong</button></div><div class="my-list">${ORDER.map((s,index)=>{const locked=!isUnlocked(s.id);const label=completed(s.id)?'✓ Natapos':locked?'↗ Sa susunod':'▶ Kasalukuyan';return `<div class="my-item ${locked?'is-locked-row':''}"><div><strong>${label} · Aralin ${String(index+1).padStart(2,'0')} — ${esc(s.title)}</strong><small>${user.notes[s.id]?'Nai-save ang personal na pagninilay':'Wala pang naitalang pagninilay'}</small></div><button ${locked?'disabled':''} data-study="${esc(s.id)}">${locked?'Sa susunod':'Buksan ang aralin →'}</button></div>`}).join('')}</div><section class="reading-card"><h3>Magtago ng kopya ng mga pagninilay</h3><p>I-export ang iyong mga tala at progreso bilang JSON file. Maaari mo itong i-import muli, kahit sa ibang device.</p><div class="foot-actions" style="justify-content:start"><button class="btn btn-outline" data-action="export">I-export ang progreso</button><button class="btn btn-outline" data-action="import">I-import ang na-save na progreso</button><input id="importFile" type="file" accept="application/json,.json" hidden></div></section><div class="privacy"><b>Ang iyong pribasiya:</b> Hindi kailangang gumawa ng account. Kapag naka-sign in, naka-save ang progreso at mga tala sa iyong pribadong account; kung hindi, sa browser na ito. Maaaring mawala ang lokal na progreso kapag binura ang datos ng browser.</div>`;
}

function renderAbout(){
  main.innerHTML=`<header class="article-hero"><span class="kicker">TUNGKOL SA WEBSITE NA ITO</span><h1>Pagkilala kay Hesus</h1><p>Layunin ng website na ito na tulungan ang mga tao na matuklasan ang katotohanan ng Biblia nang malinaw at sunod-sunod. Para ito sa mga nagnanais ng payak na paliwanag, tapat na mga tanong at praktikal na gabay mula sa Biblia.</p></header><div class="reading-card"><h3>Layunin</h3><p>Ipinapakilala ng mga araling ito ang mahahalagang turo ng Biblia sa payak na wika, na nakasentro sa Kasulatan.</p><p>Batay sa Biblia ang mga aralin. Hinihikayat ang mga mambabasa na ihambing mismo ang bawat aralin sa Biblia.</p><button class="btn btn-dark" data-action="home">Tuklasin ang mga aralin →</button></div>`;
}


function renderSharedStudyNotice(id){
  const shared=STUDIES.find(s=>s.id===id),current=nextStudy();
  if(!shared||!current){renderHome();return}
  const currentIndex=ORDER.findIndex(s=>s.id===current.id)+1;
  const sharedIndex=ORDER.findIndex(s=>s.id===shared.id)+1;
  main.innerHTML='<header class="article-hero"><span class="kicker">MAY NAGBAHAGI SA IYO NG ISANG ARALIN</span><h1>Unahin muna ang mga pundasyon.</h1><p>Ibinahagi sa iyo ng isang tao ang Aralin '+String(sharedIndex).padStart(2,'0')+' — <strong>'+esc(shared.title)+'</strong>. Nakabatay ang araling ito sa mga naunang pag-aaral ng Biblia. Upang matuklasan ang mga katotohanang ito nang sunod-sunod, magsimula sa Aralin '+String(currentIndex).padStart(2,'0')+' at magpatuloy ayon sa pagkakasunod. Magiging handa ang Aralin '+String(sharedIndex).padStart(2,'0')+' kapag narating mo ito.</p></header><section class="reading-card"><h3>Ang susunod mong aralin: Aralin '+String(currentIndex).padStart(2,'0')+' — '+esc(current.title)+'</h3><p>Tapusin ang mga aralin ayon sa pagkakasunod upang mabuo ang iyong pagkaunawa, isa-isang hakbang.</p><div class="foot-actions" style="justify-content:start"><button class="btn btn-dark" data-study="'+esc(current.id)+'">Magsimula sa Aralin '+String(currentIndex).padStart(2,'0')+'</button><button class="btn btn-outline" data-action="journey">Tingnan ang landas ng pag-aaral</button></div></section>';
}

function route(){
  const hash=decodeURIComponent(location.hash||'');
  const study=hash.startsWith('#study=')?hash.slice(7):null;
  const sharedStudy=new URLSearchParams(location.search).get('sharedStudy');
  ['homeTab','progressTab','aboutTab'].forEach(x=>document.getElementById(x).classList.remove('active'));
  if(study&&STUDIES.some(x=>x.id===study)){
    if(!isUnlocked(study)){document.getElementById('homeTab').classList.add('active');if(sharedStudy===study)renderSharedStudyNotice(study);else{renderHome();toast('Tapusin muna ang mga naunang aralin upang mabuksan ang araling iyon.')}}
    else{document.getElementById('homeTab').classList.add('active');renderStudy(STUDIES.find(s=>s.id===study));}
  }else if(hash==='#the-basics'){
    document.getElementById('homeTab').classList.add('active');renderBasics();
  }else if(hash==='#start-here'){
    document.getElementById('homeTab').classList.add('active');renderStartHere();
  }else if(hash==='#journey'){
    document.getElementById('progressTab').classList.add('active');renderJourney();
  }else if(hash==='#about'){
    document.getElementById('aboutTab').classList.add('active');renderAbout();
  }else{
    document.getElementById('homeTab').classList.add('active');renderHome();
  }
  document.title=(study&&isUnlocked(study)?`${STUDIES.find(s=>s.id===study)?.title} — `:'')+'Pagkilala kay Hesus';
}

function shareStudy(id){
  const sharedUrl=new URL(location.href);sharedUrl.searchParams.set('sharedStudy',id);sharedUrl.hash='study='+encodeURIComponent(id);const link=sharedUrl.toString();
  if(navigator.share){navigator.share({title:STUDIES.find(s=>s.id===id)?.title||'Bible study',url:link}).catch(()=>{});return}
  if(navigator.clipboard?.writeText){navigator.clipboard.writeText(link).then(()=>toast('Nakopya ang link ng aralin')).catch(()=>fallbackCopy(link))}
  else fallbackCopy(link);
}
function fallbackCopy(t){const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch{}ta.remove();toast(ok?'Nakopya ang link':'Piliin ang address ng pahina upang ibahagi ang aralin')}
function exportProgress(){const blob=new Blob([JSON.stringify({application:'Rooted in Hope',version:2,exported:new Date().toISOString(),...user},null,2)],{type:'application/json'});const objectUrl=URL.createObjectURL(blob);const a=document.createElement('a');a.href=objectUrl;a.download='my-bible-study-journey.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(objectUrl),1000);toast('Handa na ang file ng progreso')}
function importProgress(file){if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const dat=JSON.parse(reader.result);if(!dat||!Array.isArray(dat.completed)||typeof dat.notes!=='object')throw Error();const received=new Set(dat.completed);user.completed=ORDER.map(s=>s.id).filter((id,i)=>ORDER.slice(0,i+1).every(x=>received.has(x.id)));user.read=(dat.read&&typeof dat.read==='object')?Object.fromEntries(Object.entries(dat.read).filter(([id,v])=>ORDER.some(s=>s.id===id)&&Array.isArray(v)).map(([id,v])=>[id,v.filter(n=>Number.isInteger(n)&&n>=0&&n<6)])):{};user.notes=Object.fromEntries(Object.entries(dat.notes).filter(([key,val])=>STUDIES.some(s=>s.id===key)&&typeof val==='string').map(([k,v])=>[k,v.slice(0,50000)]));save();route();toast('Na-import ang na-save na progreso')}catch{toast('Hindi wastong file ng progreso ang napili')}};reader.readAsText(file)}

function openConnect(){clearTimeout(window.contactSuccessTimer);document.getElementById('contactStarted').value=Date.now();modal.hidden=false;document.body.classList.add('modal-open');setTimeout(()=>document.getElementById('connectEmail')?.focus(),25)}
function closeConnect(){clearTimeout(window.contactSuccessTimer);modal.hidden=true;document.body.classList.remove('modal-open');connectStatus.textContent='';}

function submitConnectForm(e){
  e.preventDefault();
  if(window.pendingContact){connectStatus.textContent='Hinihintay pa ang kumpirmasyon ng naunang mensahe.';return;}
  if(!CONNECT_ENDPOINT){
    connectStatus.textContent='Hindi pa nakakonekta ang form. Kailangang i-activate ng may-ari ang ligtas na pagpapadala.';
    return;
  }
  if(!connectForm.reportValidity())return;
  const nonce=String(Date.now())+'-'+Math.random().toString(36).slice(2);
  document.getElementById('contactNonce').value=nonce;
  connectForm.action=CONNECT_ENDPOINT;
  connectForm.method='POST';
  connectForm.target='contactResponseFrame';
  connectStatus.textContent='Ligtas na ipinapadala…';
  connectForm.querySelector('[type="submit"]').disabled=true;
  window.pendingContact=nonce;
  // Google Apps Script may not be able to acknowledge an iframe response in all browsers.
  // Restore the form rather than leaving the sender staring at “Sending…” indefinitely.
  clearTimeout(window.contactWatchdog);
  window.contactWatchdog=setTimeout(()=>{
    if(window.pendingContact!==nonce)return;
    window.pendingContact=null;
    connectForm.querySelector('[type="submit"]').disabled=false;
    connectStatus.textContent='Hindi makumpirma ang paghahatid. Suriin muna bago muling magpadala o subukan mamaya.';
  },20000);
  connectForm.submit();
}
window.addEventListener('message',event=>{
  const data=event.data;
  if(!data||data.source!=='rooted-hope-contact'||!window.pendingContact||data.nonce!==window.pendingContact)return;
  // Apps Script HTML responses can originate from Google-hosted subdomains or
  // a sandboxed iframe ('null' origin). A sandboxed response is only trusted
  // when it comes from our own dedicated response frame, and all responses
  // must include the unpredictable per-submission nonce.
  let trustedGoogleOrigin=false;
  try{
    const url=new URL(event.origin);
    trustedGoogleOrigin=url.protocol==='https:' &&
      (url.hostname==='script.google.com' || url.hostname==='script.googleusercontent.com' ||
       url.hostname.endsWith('.googleusercontent.com') || url.hostname.endsWith('.google.com'));
  }catch{}
  const frame=document.getElementById('contactResponseFrame');
  const fromOwnFrame=event.source===frame.contentWindow;
  if(!trustedGoogleOrigin && !(event.origin==='null' && fromOwnFrame))return;
  clearTimeout(window.contactWatchdog);
  window.pendingContact=null;
  connectForm.querySelector('[type="submit"]').disabled=false;
  connectStatus.textContent=data.ok?'Naipadala na ang iyong mensahe. Salamat.':(data.message||'Hindi naipadala ang mensahe. Subukan muli.');
  if(data.ok){
    connectForm.reset();
    document.getElementById('contactStarted').value=Date.now();
    // Show confirmation briefly before closing, without hiding failed submissions.
    clearTimeout(window.contactSuccessTimer);
    window.contactSuccessTimer=setTimeout(()=>{
      if(modal.hidden)return;
      closeConnect();
      toast('Naipadala na ang iyong mensahe. Salamat.');
    },1400);
  }
});

document.body.addEventListener('click',e=>{
  const target=e.target.closest('[data-study],[data-action],[data-modal-close]');
  if(!target) return;
  if(target.hasAttribute('data-modal-close')){closeConnect();return;}
  const id=target.dataset.study;
  if(id){goStudy(id);return}
  const a=target.dataset.action;
  if(a==='home') nav('home');
  if(a==='journey') nav('progress');
  if(a==='about') nav('about');
  if(a==='share') shareStudy(target.dataset.id);
  if(a==='clear-search'){state.search='';renderHome();}
  if(a==='save-notes'){save();toast('Nai-save sa device ang pagninilay');}
  if(a==='complete'){
    const id=target.dataset.id;
    if(completed(id)) return;
    if(!isUnlocked(id)||(!window.GTKJ_HAS_NO_QUIZ?.(id) && !user.quizPassed[id])){toast('Sagutin nang tama ang mga tanong upang matapos ang aralin.');return;}
    user.completed.push(id);
    save();
    const unlocked=nextStudy();
    route();
    toast(unlocked?`Natapos ang aralin. ${unlocked.title} ay maaari nang buksan.`:'Natapos mo na ang lahat ng aralin. Mahusay!');
  }
  if(a==='export') exportProgress();
  if(a==='import') document.getElementById('importFile')?.click();
  if(a==='connect') openConnect();
});

main.addEventListener('submit',event=>{
 const form=event.target;
 if(!form.matches('.gtk-study-quiz'))return;
 event.preventDefault();
 const id=form.dataset.quizId, result=form.querySelector('[data-quiz-result]');
 const text=window.GTKJ_COURSE_ADDON_STRINGS(document.documentElement.lang.startsWith('tl'));
 const answers=Array.from(form.querySelectorAll('fieldset'),item=>item.querySelector('input:checked'));
 if(!answers.length || answers.some(answer=>!answer)){result.textContent=text.all;return;}
 const score=answers.filter(answer=>answer.value==='1').length;
 if(score!==answers.length){result.textContent=text.retry+' ('+score+'/'+answers.length+')';return;}
 user.quizPassed[id]=true;
 save();
 result.textContent=text.success;
 if(!completed(id)){
  const button=document.getElementById('completeStudyBtn');
  button.disabled=false;
  button.textContent="\u2713 Tapusin at buksan ang kasunod";
  const hint=document.getElementById('finishHint');
  if(hint)hint.textContent=text.success;
 }
});
main.addEventListener('change',e=>{
 if(e.target.id==='importFile'){importProgress(e.target.files?.[0]);return;}
 if(e.target.matches('[data-stepcheck]')){
   const id=decodeURIComponent(location.hash.slice(7));
   if(!STUDIES.some(s=>s.id===id))return;
   const n=Number(e.target.dataset.stepcheck);
   const set=new Set(user.read[id]||[]);
   if(e.target.checked)set.add(n);else set.delete(n);
   user.read[id]=Array.from(set).sort((a,b)=>a-b);save();
   const cnt=document.getElementById('readCount');if(cnt)cnt.textContent=`${checkedCount(id)} sa ${(DEPTH[id]?.steps||[]).length} talatang napag-aralan`;
   const btn=document.getElementById('completeStudyBtn');
   if(btn&&!completed(id)){btn.disabled=(!window.GTKJ_HAS_NO_QUIZ?.(id) && !user.quizPassed[id]);btn.textContent=(!window.GTKJ_HAS_NO_QUIZ?.(id) && !user.quizPassed[id])?'Sagutan muna ang mga tanong':'✓ Tapusin at buksan ang kasunod';}
   const hint=document.getElementById('finishHint');if(hint)hint.textContent=allRead(id)?'Natapos mo ang mga pagbasa. Maglaan ng oras upang magmuni-muni, saka tapusin ang aralin.':'Tapusin ang lahat ng anim na pagbasa upang mabuksan ang kasunod.';
 }
});
document.getElementById('brandButton').addEventListener('click',()=>nav('home'));
document.getElementById('homeTab').addEventListener('click',()=>nav('home'));
document.getElementById('progressTab').addEventListener('click',()=>nav('progress'));
document.getElementById('aboutTab').addEventListener('click',()=>nav('about'));
document.getElementById('themeButton').addEventListener('click',()=>{user.theme=user.theme==='light'?'dark':'light';save();applyTheme()});
document.getElementById('fontButton').addEventListener('click',()=>{user.font=(user.font+1)%4;save();applyTheme();toast(['Karaniwang laki ng teksto','Mas malaking teksto','Higit na malaking teksto','Pinakamalaking teksto'][user.font])});
window.addEventListener('hashchange',route);
window.addEventListener('bible-access-changed',route);
modal.addEventListener('click',e=>{if(e.target===modal) closeConnect()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden) closeConnect()});
connectForm.addEventListener('submit',submitConnectForm);

window.BIBLE_PROGRESS={get:()=>JSON.parse(JSON.stringify(user)),replace:(data)=>{if(!data||typeof data!=='object')return;const set=new Set(Array.isArray(data.completed)?data.completed:[]);user.completed=ORDER.map(x=>x.id).filter(id=>set.has(id));user.read=(data.read&&typeof data.read==='object')?data.read:{};user.notes=(data.notes&&typeof data.notes==='object')?data.notes:{};user.quizPassed=(data.quizPassed&&typeof data.quizPassed==='object')?data.quizPassed:{};save();route()}};
applyTheme();
route();
})();

// Direct links from the introductory guide to the existing Get Help form.
window.addEventListener('load',()=>{if(location.hash==='#help'){document.querySelector('[data-action="connect"]')?.click();}});
