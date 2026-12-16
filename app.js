(()=>{
'use strict';

const STORAGE='discover-truth-v3';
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
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(user));window.BIBLE_ACCOUNT?.save?.()}catch{toast('Storage is unavailable in this browser.')}}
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
    toast(current?`Complete “${current.title}” and the next study will be ready.`:'This study will be ready when you reach it in your pathway.');
    return;
  }
  location.hash='#study='+encodeURIComponent(id);
  route();
  window.scrollTo({top:0,behavior:'instant'});
}

function progressBanner(){
  const n=user.completed.length;
  return `<div class="progress-banner"><div class="progress-circle" style="--pct:${completionPercent()}%"><span>${completionPercent()}%</span></div><div class="progress-caption"><strong>${n} of ${ORDER.length} studies completed</strong><p>${n===0?'Begin with Study 1 and move through the lessons one step at a time.':n===ORDER.length?'You have completed the full set of studies.':`Your next study is <b>${esc(nextStudy()?.title||'complete')}</b>.`}</p></div><button class="btn btn-outline" data-action="journey">My journey</button></div>`
}

const CARD_SUMMARIES = {
  "1844": "What connects a prophecy in Daniel, the ancient Day of Atonement and the year 1844? Trace the prophetic timeline and discover what the sanctuary teaches about Christ’s continuing work in heaven and why it matters to believers today.",
  "word": "Bibles have been banned, burned and attacked throughout history, yet the Bible remains the best-selling book of all time. Explore an ancient king’s dream in Daniel and compare its extraordinary predictions with the history of nations. Is there reason to believe God knows the future?",
  "history": "Was Jesus simply a religious legend? Examine the testimony of the Gospel writers alongside references to Jesus and early Christianity in ancient Roman and Jewish writings. Consider what the evidence tells us about His life and why the claim of His resurrection matters.",
  "controversy": "If God has the power to end suffering, why hasn’t He done so already? Trace the origin of rebellion in heaven, discover why freedom matters to genuine love, and see how the cross reveals God’s character in the midst of a conflict between good and evil.",
  "salvation": "Have you ever wished you could undo the past or break free from a habit that holds you back? Discover why Jesus came, what His sacrifice means for you, and how His grace offers more than forgiveness: the opportunity to begin a different life.",
  "spirit": "Why do we sometimes keep doing the very things we wish we could stop? Jesus promised a Helper who would guide us into truth and transform our hearts. Discover how the Holy Spirit works in everyday life and produces changes that human effort alone cannot bring.",
  "sanctuary": "Why did God ask His people to build a sanctuary filled with unusual furniture, ceremonies and sacrifices? Explore how these ancient symbols reveal the seriousness of sin, God's desire to be near us, and the work Jesus came to accomplish.",
  "blue-stone": "What could the colours of an ancient priest’s garments have in common with a mysterious woman in Revelation? Follow a fascinating trail of biblical symbols, especially the colour blue, and consider what they teach about the connection between worship and God’s commandments.",
  "law": "Many people think commandments take away our freedom. But what would life be like if everyone truly loved God and their neighbour? Explore how the Ten Commandments reveal God’s character and why obedience is a response to His saving grace, not a way to earn it.",
  "sabbath": "In a world that rarely stops, imagine having a whole day set apart for rest, relationships and time with God. Journey back to Creation, discover why God blessed the seventh day, and examine how Jesus showed its true purpose.",
  "prayer": "Have you ever prayed and wondered whether anyone was listening? Explore how Jesus prayed, why some answers are different from what we expect, and how honest conversation with God can deepen our trust in Him through both joyful and difficult times.",
  "baptism": "Why did Jesus Himself choose to be baptised? Discover the meaning behind being buried in water and rising again, and what this public decision reveals about leaving the past behind and beginning a new life with Christ.",
  "living": "Does following Jesus change the way we dress, spend money or seek approval from others? Explore the relationship between outward choices and inward character, and discover a sense of worth that does not depend on appearance, possessions or other people’s opinions.",
  "health": "Why did Jesus spend so much time caring for the sick? Explore the Bible’s concern for the whole person, including daily habits, physical wellbeing and our responsibility to care for the life God has given us.",
  "stewardship": "What if our time, money and abilities were not just possessions but gifts entrusted to us? Explore biblical principles of tithing, generosity and responsible living, and discover how gratitude and trust in God can reshape our priorities.",
  "nature": "When someone dies, are they watching over us, suffering somewhere, or resting until the resurrection? Examine what Scripture says about the origin of human life, the state of the dead and the hope Jesus offers beyond the grave.",
  "second-coming": "Many predictions have been made about the end of the world. But what did Jesus actually say about His return? Explore the biblical picture of His visible, glorious coming and discover why His promise is a source of hope rather than fear.",
  "millennium": "What happens to the earth, the saved and the lost after Jesus returns? Follow the remarkable sequence described in Revelation 20 and discover how the thousand years relate to God’s justice and the final end of evil.",
  "hell": "Can endless suffering really be reconciled with a God of love? Examine the biblical language of fire, death and final judgement, and consider whether the punishment of sin is eternal torment or the permanent destruction of evil.",
  "seventy-weeks": "Could an ancient prophecy identify the time of the Messiah centuries before Jesus was born? Explore Daniel’s seventy weeks, beginning with a decree to restore Jerusalem, and trace its remarkable connection with the ministry and sacrifice of Christ.",
  "judgement": "If God already knows everything, why is there a judgement? Discover what the Bible reveals about justice, accountability and the role of Jesus on our behalf. Consider how judgement can reveal God’s fairness and give those who trust Him confidence.",
  "antichrist": "Could opposition to Christ come disguised as religion itself? Examine the prophetic descriptions of a power that claims religious authority and consider how we can recognise teachings that take the place of Jesus rather than lead us to Him.",
  "america": "How could a nation associated with liberty be connected to a prophecy about enforced worship? Examine the second beast of Revelation 13, the historical clues used to identify it, and the importance of preserving freedom of conscience.",
  "mark": "Is the mark of the beast merely a physical object, or does Revelation point to a deeper issue? Examine the contrast between worship of the Creator and forced allegiance, and discover why God’s commandments and freedom of conscience matter.",
  "prophecy-gift": "How can we distinguish a genuine messenger of God from someone making false claims? Explore the purpose of prophecy in the Christian church and learn the biblical tests that help us evaluate prophetic claims without setting Scripture aside.",
  "godhead": "What is God really like, and how can Jesus reveal Him to us? Explore what Scripture teaches about the Father, Son and Holy Spirit, and consider what their unity in love and purpose means for our relationship with God.",
  "remnant": "With so many churches and competing beliefs, how can we recognise a community that faithfully follows Jesus? Explore the Bible’s description of God’s end-time people, their mission, and why faithfulness to Christ matters more than a religious label.",
  "witnessing": "Have you ever wanted to talk about your faith but worried that you might push someone away? Discover how Jesus approached people with compassion, and how we can share what He has done for us while respecting the freedom of others."
};
function card(s,index){
  const locked=!isUnlocked(s.id);
  const isNext=nextStudy()?.id===s.id;
  return `<article class="course-card ${locked?'is-locked':''}"><div class="card-inside"><div class="card-top"><span class="eyebrow">STUDY ${String(index+1).padStart(2,'0')} · ${esc(s.tag)}</span>${completed(s.id)?'<span class="done-mark">✓ Complete</span>':locked?'<span class="lock-mark">↗ Up ahead</span>':isNext?'<span class="next-mark">Next</span>':''}</div><div class="card-title">${esc(s.title)}</div><p class="card-lead">${esc(s.lead)}</p>${CARD_SUMMARIES[s.id]?`<p class="card-summary">${esc(CARD_SUMMARIES[s.id])}</p>`:""}</div><div class="card-footer"><span>${locked?'OPENS AS YOU CONTINUE':'30–45 MIN GUIDED STUDY'}</span><button type="button" ${locked?'disabled':''} data-study="${esc(s.id)}" aria-label="${locked?'Up ahead: ':'Open '}${esc(s.title)}">${locked?'Up ahead':'Open study →'}</button></div></article>`;
}

function renderCards(){
  const q=state.search.trim().toLowerCase();
  const results=ORDER.filter(s=>!q||[s.title,s.lead,CARD_SUMMARIES[s.id],s.intro,s.tag,...s.verses].join(' ').toLowerCase().includes(q));
  const el=document.getElementById('courseGrid');
  if(!el) return;
  el.innerHTML=results.length?results.map((s,i)=>card(s,ORDER.indexOf(s))).join(''):`<div class="empty" style="grid-column:1/-1"><h3>No matching studies</h3><p class="muted">Try a simpler search.</p><button class="btn btn-outline" data-action="clear-search">Clear search</button></div>`;
}

function renderStartHere(){
  const items=(START_HERE.sections||[]).map(s=>`<section class="panel"><h2>${esc(s.heading)}</h2>${(s.paragraphs||[]).map(p=>`<p>${bibleRef(esc(p))}</p>`).join('')}</section>`).join('');
  main.innerHTML=`<header class="detail-head"><a class="back-button" href="#">← Back to studies</a><span class="kicker">WELCOME • START HERE</span><h1>Getting to Know Jesus</h1><p class="lead">Your introduction to the Bible study journey</p></header><div class="detail-main">${items}<div class="foot-actions"><a class="btn btn-primary" href="#study=${esc(ORDER[0].id)}">Begin Study 1 →</a></div></div>`;
}

function renderBasics(){
  const basics=START_HERE.basics||[];
  const items=basics.map(item=>`<details class="basics-question"><summary>${esc(item.question)}</summary><div class="basics-answers">${(item.answers||[]).map(answer=>`<p>${bibleRef(esc(answer))}</p>`).join('')}</div></details>`).join('');
  main.innerHTML=`<header class="detail-head"><a class="back-button" href="#">← Back to studies</a><span class="kicker">THE BASICS</span><h1>The Basics</h1><p class="lead">Starting questions about Jesus, the Bible, prophecy and faith.</p></header><div class="detail-main"><section class="basics-list" aria-label="The Basics questions">${items}</section>${(START_HERE.basicsClosing||[]).map(text=>`<p class="basics-closing">${esc(text)}</p>`).join('')}<div class="foot-actions"><a class="btn btn-primary" href="#study=${esc(ORDER[0].id)}">Begin Study 1 →</a></div></div>`;
}

function renderHome(){
  const next=nextStudy()||ORDER[0];
  main.innerHTML=`<section class="hero"><div class="hero-copy"><span class="kicker">BIBLE STUDIES TO DISCOVER TRUTH</span><h1>Discover God.<br>Discover truth.</h1><p>Clear Bible studies for people who want to understand Scripture step by step. Each lesson unlocks after the one before it is completed.</p><a class="btn btn-primary" href="#the-basics">The Basics <span aria-hidden="true">→</span></a><div class="hero-stats"><span>✦ ${ORDER.length} studies</span><i class="dot"></i><span>Bible based</span><i class="dot"></i><span>One lesson at a time</span></div></div><div class="hero-art"><div class="verse">“You shall know the truth, and the truth shall make you free.”<span>JOHN 8:32</span></div></div></section>
    <div class="welcome-guide-grid">
      <section class="panel how-guide-panel"><span class="kicker">BEFORE YOU BEGIN</span><h2>How Do You Study the Bible?</h2><p>Ten practical principles to help you read Scripture, understand its meaning and discover the truth for yourself. This is a free introductory guide, not a numbered study.</p><a class="btn btn-primary" href="how-to-study-the-bible.html">Read How to Study →</a></section>
      <section class="panel how-guide-panel reliability-guide-panel"><span class="kicker">ANOTHER INTRODUCTORY GUIDE</span><h2>${esc(window.BIBLE_RELIABILITY_HOME?.title || 'Can We Trust the Bible?')}</h2><p>${esc(window.BIBLE_RELIABILITY_HOME?.lead || 'Investigate manuscripts, ancient witnesses and archaeology before deciding for yourself.')}</p><a class="btn btn-primary" href="bible-reliability.html">Explore the Evidence →</a></section>
    </div>
    <section class="panel creation-promo" aria-label="Creation studies"><img src="/creation/assets/cards/creation-week.jpg" alt="A beautiful landscape depicting creation" loading="lazy"><div class="creation-promo-copy"><span class="kicker">MORE BIBLE STUDIES</span><h2>Creation to Re-creation</h2><p>Explore the seven days of Creation, the Flood and redemption.</p><div class="creation-promo-actions"><a class="btn btn-primary" href="/creation/">Creation</a></div></div></section>
    <section class="feature-row" aria-label="How these studies work"><div class="feature"><div class="glyph">📖</div><div><strong>Simple Bible teaching</strong><p>Each study explains the topic in plain language without assuming prior knowledge.</p></div></div><div class="feature"><div class="glyph">💬</div><div><strong>Real-life questions</strong><p>Each lesson answers honest questions people commonly ask when discovering faith.</p></div></div><div class="feature"><div class="glyph">🔓</div><div><strong>Guided pathway</strong><p>Studies stay in order so each lesson builds naturally on the one before it.</p></div></div></section>
    <div id="library" class="section-head"><div><span class="kicker">YOUR STUDY PATHWAY</span><h2>Study in order</h2><p>Search the library below. Upcoming studies become available as you continue through the lessons.</p></div><button class="btn btn-outline" data-action="connect">Connect / Get Help</button></div>
    <div class="library-control"><div class="search-wrap"><span class="search-icon" aria-hidden="true">⌕</span><input type="search" id="searchInput" placeholder="Search a topic or question..." aria-label="Search Bible study topics" value="${esc(state.search)}" /></div></div>
    <div class="course-grid" id="courseGrid"></div>`;
  renderCards();
  document.getElementById('searchInput').addEventListener('input',e=>{state.search=e.target.value;renderCards()});
}

function bibleRef(text){return String(text||'').replace(/(?:[1-3]\s*)?[A-Za-z][A-Za-z. ]*?\s+\d{1,3}:\s*\d+(?:\s*[-–]\s*\d+)?/g, raw=>`<button type="button" class="verse-link" data-bible-ref="${esc(raw.trim())}" title="Read Bible passage">${esc(raw)}</button>`)}
function addedPics(id,section,index){
  const pics=(STUDY_INLINE_IMAGES[id]||[]).filter(p=>p.section===section&&p.index===index);
  if(!pics.length)return '';
  const blocks=[];
  let gallery=[];let galleryTitle='';
  function flush(){if(gallery.length){blocks.push(`<div class="study-gallery"><h4>${esc(galleryTitle)}</h4><div class="study-gallery-grid">${gallery.join('')}</div></div>`);gallery=[];galleryTitle='';}}
  for(const p of pics){
    const figure=`<figure class="inserted-illustration"><button type="button" class="image-zoom-button" data-image-zoom="${esc(p.src)}" data-image-alt="${esc(p.caption||'Bible study illustration')}" aria-label="Enlarge ${esc(p.caption||'illustration')}"><img src="${esc(p.src)}" loading="lazy" alt="${esc(p.caption||'Bible study illustration')}"/><span class="image-zoom-hint">⤢ Enlarge</span></button>${p.caption?`<figcaption>${esc(p.caption)}</figcaption>`:''}</figure>`;
    if(p.gallery){if(gallery.length&&galleryTitle!==p.gallery)flush();galleryTitle=p.gallery;gallery.push(figure);}
    else{flush();blocks.push(figure);}
  }
  flush();return blocks.join('');
}

function media(s){
  const image=BIBLEWORLD_IMAGES[STUDY_ART[s.id]||s.art];
  if(!image) return '';
  return `<div class="media-box"><img src="${esc(image.src)}" loading="lazy" alt="${esc(image.alt||image.credit||s.title)}" onerror="this.closest('.media-box').style.display='none'"></div>`;
}

function renderStudy(s){
  const ix=ORDER.findIndex(x=>x.id===s.id);
  const next=ORDER[ix+1];
  const previous=ORDER[ix-1];
  const nextLocked=next && !isUnlocked(next.id);
  main.innerHTML=`<header class="detail-head"><button class="back-button" data-action="home">← Back to studies</button><div><span class="kicker">BIBLE STUDY ${String(ix+1).padStart(2,'0')} · ${esc(s.tag)}</span> ${completed(s.id)?'<span class="pill">✓ Completed</span>':''}</div><h1>${esc(s.title)}</h1><p class="lead">${esc(s.lead)}</p></header>
  <div class="detail-grid"><div class="detail-main">
  <section class="panel intro-panel"><span class="kicker">THE BIG PICTURE · APPROX. 30–45 MINUTES</span><p>${esc(s.intro)}</p></section>${media(s)}${addedPics(s.id,'intro',0)}
  <section class="panel"><div class="panel-header"><span class="small-round">01</span><h2>Understand the message</h2></div>${s.ideas.map(p=>`<article class="idea"><h3>${esc(p[0])}</h3><p>${esc(p[1])}</p><div class="scripture">Read: ${bibleRef(p[2])}</div>${addedPics(s.id,'idea',s.ideas.indexOf(p))}</article>`).join('')}</section>

  <section class="panel connection-panel"><div class="panel-header"><span class="small-round">✦</span><h2>Understand the important connections</h2></div><p class="reading-guidance">These additional explanations develop the foundations behind the teaching. Read the passages for each connection and consider how they build on the lessons already studied.</p>
    ${(CONNECTIONS[s.id]||[]).map((c,i)=>`<article class="connection-item"><div class="connection-top"><span class="step-number">${String(i+1).padStart(2,'0')}</span><h3>${esc(c[0])}</h3></div><div class="scripture">Read together: ${bibleRef(c[1])}</div><p>${esc(c[2])}</p>${addedPics(s.id,'connection',i)}</article>`).join('')}
  </section>
  <section class="panel depth-panel">
    <div class="panel-header"><span class="small-round">02</span><h2>Explore the Bible step by step</h2></div>
    <p class="reading-guidance">Allow about 3–5 minutes for each Bible reading. Read the passage in context, work through the explanation, then reveal the suggested answer. The readings and reflection make this a guided 30–45 minute study.</p>
    <div class="principle-box"><span class="kicker">THE PRINCIPLE TO UNDERSTAND</span><p>${esc(DEPTH[s.id]?.principle||s.intro)}</p>${addedPics(s.id,'principle',0)}</div>
    ${((DEPTH[s.id]&&DEPTH[s.id].steps)||[]).map((st,i)=>`<article class="bible-stop" id="stop-${i}"><div class="stop-head"><span class="step-number">${String(i+1).padStart(2,'0')}</span><div><div class="stop-ref">READ · ${bibleRef(st[0])}</div><h3>${esc(st[1])}</h3></div></div><p>${esc(st[2])}</p>${addedPics(s.id,'step',i)}<div class="look-closer"><strong>Think it through</strong><p>${esc(st[3])}</p><details class="answer-reveal"><summary>See a suggested answer</summary><p>${esc(st[4])}</p></details></div></article>`).join('')}
    
  </section>
  <section class="panel"><div class="panel-header"><span class="small-round">03</span><h2>Real-life questions</h2></div><p class="muted">Tap a question to explore a suggested answer.</p>${s.qa.map(({0:q,1:a})=>`<details class="qitem"><summary>${esc(q)}</summary><div class="answer"><strong>A Bible-based response:</strong> ${esc(a)}</div>${addedPics(s.id,'qa',s.qa.findIndex(z=>z[0]===q))}</details>`).join('')}</section>
  <section class="panel"><div class="panel-header"><span class="small-round">04</span><h2>Make it personal</h2></div><div class="prompt">${esc(s.act)}</div><div class="prompt" style="margin-top:12px"><strong>Extended personal exercise:</strong> ${esc(DEPTH[s.id]?.practice||s.act)}</div>${addedPics(s.id,'end',0)}<div class="journal-title" style="margin-top:21px"><strong>My private reflection</strong><span>Saved in your account when signed in, otherwise on this device</span></div><textarea id="studyNotes" placeholder="What stood out? What questions do you still have?" aria-label="Private reflection notes"></textarea><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><span class="study-notice" id="notesStatus">Saved in this browser</span><button class="mini-link" type="button" data-action="save-notes">Save notes</button></div></section>
  ${window.GTKJ_RENDER_COURSE_ADDONS?window.GTKJ_RENDER_COURSE_ADDONS(s,ix):''}
  <div class="foot-actions"><button class="btn btn-dark" id="completeStudyBtn" data-action="complete" data-id="${esc(s.id)}" ${completed(s.id)||(!window.GTKJ_HAS_NO_QUIZ?.(s.id) && !user.quizPassed[s.id])?'disabled':''}>${completed(s.id)?'✓ Study completed':(!window.GTKJ_HAS_NO_QUIZ?.(s.id) && !user.quizPassed[s.id])?'Complete the review questions first':'✓ Finish study & unlock next'}</button><button class="btn btn-outline" data-action="share" data-id="${esc(s.id)}">Share this study ↗</button></div>
  <div class="study-notice" id="finishHint">${completed(s.id)?'You can revisit this study at any time.':(!window.GTKJ_HAS_NO_QUIZ?.(s.id) && !user.quizPassed[s.id])?'Answer all questions correctly to finish this study.':'You can finish the study now.'}</div>
  <div class="foot-actions">${previous?`<button class="btn btn-outline" data-study="${esc(previous.id)}">← Previous</button>`:'<span></span>'}${next?`<button class="btn btn-outline" ${nextLocked?'disabled':''} data-study="${esc(next.id)}">${nextLocked?'Your next study will be ready after this one':'Next study →'}</button>`:`<button class="btn btn-outline" data-action="journey">View journey →</button>`}</div>
  <p class="study-notice">These studies are written to help people discover Bible truth clearly and simply. Check every teaching by Scripture in context.</p>
  </div></div>`;
  const field=document.getElementById('studyNotes');
  field.value=user.notes[s.id]||'';
  let savedTimer;
  field.addEventListener('input',()=>{user.notes[s.id]=field.value;save();document.getElementById('notesStatus').textContent='Saved locally ✓';clearTimeout(savedTimer);savedTimer=setTimeout(()=>document.getElementById('notesStatus')&&(document.getElementById('notesStatus').textContent='Saved in this browser'),2000)});
}

function renderJourney(){
  const current=nextStudy();
  main.innerHTML=`<header class="article-hero"><span class="kicker">YOUR PERSONAL STUDY JOURNEY</span><h1>One step at a time.</h1><p>Your progress and notes are saved in your online account when signed in, otherwise in this browser.</p></header>${progressBanner()}<section class="reading-card"><h3>Continue where you left off</h3><p>${current?`Your next study is <b>${esc(current.title)}</b>.`:'All studies are complete. You can review any topic at any time.'}</p>${current?`<button class="btn btn-dark" data-study="${esc(current.id)}">Continue with ${esc(current.title)} →</button>`:''}</section><div class="section-head"><div><h2>All studies</h2><p>${user.completed.length} completed · ${ORDER.length-user.completed.length} still ahead</p></div><button class="btn btn-outline" data-action="connect">Connect / Get Help</button></div><div class="my-list">${ORDER.map((s,index)=>{const locked=!isUnlocked(s.id);const label=completed(s.id)?'✓ Completed':locked?'↗ Up ahead':'▶ Current';return `<div class="my-item ${locked?'is-locked-row':''}"><div><strong>${label} · Study ${String(index+1).padStart(2,'0')} — ${esc(s.title)}</strong><small>${user.notes[s.id]?'Personal reflection saved':'No reflection recorded'}</small></div><button ${locked?'disabled':''} data-study="${esc(s.id)}">${locked?'Up ahead':'Open study →'}</button></div>`}).join('')}</div><section class="reading-card"><h3>Keep a copy of your reflections</h3><p>Export your notes and progress as a JSON file to save privately. You can import that file later, including on another device.</p><div class="foot-actions" style="justify-content:start"><button class="btn btn-outline" data-action="export">Export my progress</button><button class="btn btn-outline" data-action="import">Import saved progress</button><input id="importFile" type="file" accept="application/json,.json" hidden></div></section><div class="privacy"><b>Your privacy:</b> An account is optional. When signed in, progress and personal notes are saved in your private account; otherwise they remain in this browser. Clearing browser data may erase progress saved only locally.</div>`;
}

function renderAbout(){
  main.innerHTML=`<header class="article-hero"><span class="kicker">ABOUT THIS SITE</span><h1>Get to Know Jesus</h1><p>This site exists to help people discover Bible truth in a clear, step-by-step way. It is designed for learners who want simple explanations, honest questions and practical Bible-based guidance.</p></header><div class="reading-card"><h3>Purpose</h3><p>These studies are built to introduce people to key Bible teachings in plain language while keeping Scripture at the centre.</p><p>All material is intended to be Bible based. Readers are encouraged to compare every lesson with the Bible for themselves.</p><button class="btn btn-dark" data-action="home">Explore the studies →</button></div>`;
}


function renderSharedStudyNotice(id){
  const shared=STUDIES.find(s=>s.id===id),current=nextStudy();
  if(!shared||!current){renderHome();return}
  const currentIndex=ORDER.findIndex(s=>s.id===current.id)+1;
  const sharedIndex=ORDER.findIndex(s=>s.id===shared.id)+1;
  main.innerHTML='<header class="article-hero"><span class="kicker">A STUDY WAS SHARED WITH YOU</span><h1>Build the foundations first.</h1><p>Someone shared Study '+String(sharedIndex).padStart(2,'0')+' — <strong>'+esc(shared.title)+'</strong> — with you. This lesson builds on earlier Bible studies. To discover these truths step by step, start with Study '+String(currentIndex).padStart(2,'0')+' and continue in order. Study '+String(sharedIndex).padStart(2,'0')+' will be ready when you reach it.</p></header><section class="reading-card"><h3>Your next study: Study '+String(currentIndex).padStart(2,'0')+' — '+esc(current.title)+'</h3><p>Complete the studies in order and build your understanding one step at a time.</p><div class="foot-actions" style="justify-content:start"><button class="btn btn-dark" data-study="'+esc(current.id)+'">Start with Study '+String(currentIndex).padStart(2,'0')+'</button><button class="btn btn-outline" data-action="journey">View the study pathway</button></div></section>';
}

function route(){
  const hash=decodeURIComponent(location.hash||'');
  const study=hash.startsWith('#study=')?hash.slice(7):null;
  const sharedStudy=new URLSearchParams(location.search).get('sharedStudy');
  ['homeTab','progressTab','aboutTab'].forEach(x=>document.getElementById(x).classList.remove('active'));
  if(study&&STUDIES.some(x=>x.id===study)){
    if(!isUnlocked(study)){document.getElementById('homeTab').classList.add('active');if(sharedStudy===study)renderSharedStudyNotice(study);else{renderHome();toast('Complete the earlier studies first to unlock that lesson.')}}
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
  document.title=(study&&isUnlocked(study)?`${STUDIES.find(s=>s.id===study)?.title} — `:'')+'Get to Know Jesus';
}

function shareStudy(id){
  const sharedUrl=new URL(location.href);sharedUrl.searchParams.set('sharedStudy',id);sharedUrl.hash='study='+encodeURIComponent(id);const link=sharedUrl.toString();
  if(navigator.share){navigator.share({title:STUDIES.find(s=>s.id===id)?.title||'Bible study',url:link}).catch(()=>{});return}
  if(navigator.clipboard?.writeText){navigator.clipboard.writeText(link).then(()=>toast('Study link copied')).catch(()=>fallbackCopy(link))}
  else fallbackCopy(link);
}
function fallbackCopy(t){const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch{}ta.remove();toast(ok?'Link copied':'Select the page address to share this study')}
function exportProgress(){const blob=new Blob([JSON.stringify({application:'Rooted in Hope',version:2,exported:new Date().toISOString(),...user},null,2)],{type:'application/json'});const objectUrl=URL.createObjectURL(blob);const a=document.createElement('a');a.href=objectUrl;a.download='my-bible-study-journey.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(objectUrl),1000);toast('Progress file prepared')}
function importProgress(file){if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const dat=JSON.parse(reader.result);if(!dat||!Array.isArray(dat.completed)||typeof dat.notes!=='object')throw Error();const received=new Set(dat.completed);user.completed=ORDER.map(s=>s.id).filter((id,i)=>ORDER.slice(0,i+1).every(x=>received.has(x.id)));user.read=(dat.read&&typeof dat.read==='object')?Object.fromEntries(Object.entries(dat.read).filter(([id,v])=>ORDER.some(s=>s.id===id)&&Array.isArray(v)).map(([id,v])=>[id,v.filter(n=>Number.isInteger(n)&&n>=0&&n<6)])):{};user.notes=Object.fromEntries(Object.entries(dat.notes).filter(([key,val])=>STUDIES.some(s=>s.id===key)&&typeof val==='string').map(([k,v])=>[k,v.slice(0,50000)]));save();route();toast('Saved progress imported')}catch{toast('This does not appear to be a valid journey export file')}};reader.readAsText(file)}

function openConnect(){clearTimeout(window.contactSuccessTimer);document.getElementById('contactStarted').value=Date.now();modal.hidden=false;document.body.classList.add('modal-open');setTimeout(()=>document.getElementById('connectEmail')?.focus(),25)}
function closeConnect(){clearTimeout(window.contactSuccessTimer);modal.hidden=true;document.body.classList.remove('modal-open');connectStatus.textContent='';}

function submitConnectForm(e){
  e.preventDefault();
  if(window.pendingContact){connectStatus.textContent='A message is still awaiting confirmation.';return;}
  if(!CONNECT_ENDPOINT){
    connectStatus.textContent='This form is not yet connected. The site owner needs to activate secure email delivery.';
    return;
  }
  if(!connectForm.reportValidity())return;
  const nonce=String(Date.now())+'-'+Math.random().toString(36).slice(2);
  document.getElementById('contactNonce').value=nonce;
  connectForm.action=CONNECT_ENDPOINT;
  connectForm.method='POST';
  connectForm.target='contactResponseFrame';
  connectStatus.textContent='Sending securely…';
  connectForm.querySelector('[type="submit"]').disabled=true;
  window.pendingContact=nonce;
  // Google Apps Script may not be able to acknowledge an iframe response in all browsers.
  // Restore the form rather than leaving the sender staring at “Sending…” indefinitely.
  clearTimeout(window.contactWatchdog);
  window.contactWatchdog=setTimeout(()=>{
    if(window.pendingContact!==nonce)return;
    window.pendingContact=null;
    connectForm.querySelector('[type="submit"]').disabled=false;
    connectStatus.textContent='Delivery could not be confirmed. Please check before sending again, or try later.';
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
  connectStatus.textContent=data.ok?'Your message has been sent. Thank you.':(data.message||'The message could not be sent. Please try again.');
  if(data.ok){
    connectForm.reset();
    document.getElementById('contactStarted').value=Date.now();
    // Show confirmation briefly before closing, without hiding failed submissions.
    clearTimeout(window.contactSuccessTimer);
    window.contactSuccessTimer=setTimeout(()=>{
      if(modal.hidden)return;
      closeConnect();
      toast('Your message has been sent. Thank you.');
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
  if(a==='save-notes'){save();toast('Reflection saved locally');}
  if(a==='complete'){
    const id=target.dataset.id;
    if(completed(id)) return;
    if(!isUnlocked(id)||(!window.GTKJ_HAS_NO_QUIZ?.(id) && !user.quizPassed[id])){toast('Answer all questions correctly to finish this study.');return;}
    user.completed.push(id);
    save();
    const unlocked=nextStudy();
    route();
    toast(unlocked?`Study completed. ${unlocked.title} is now available.`:'All studies completed. Well done!');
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
  button.textContent="\u2713 Finish study & unlock next";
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
   const cnt=document.getElementById('readCount');if(cnt)cnt.textContent=`${checkedCount(id)} of ${(DEPTH[id]?.steps||[]).length} passages studied`;
   const btn=document.getElementById('completeStudyBtn');
   if(btn&&!completed(id)){btn.disabled=(!window.GTKJ_HAS_NO_QUIZ?.(id) && !user.quizPassed[id]);btn.textContent=(!window.GTKJ_HAS_NO_QUIZ?.(id) && !user.quizPassed[id])?'Complete the review questions first':'✓ Finish study & unlock next';}
   const hint=document.getElementById('finishHint');if(hint)hint.textContent=allRead(id)?'You have worked through the readings. Take time for reflection, then finish the study.':'Complete all six reading checkpoints to unlock the next study.';
 }
});
document.getElementById('brandButton').addEventListener('click',()=>nav('home'));
document.getElementById('homeTab').addEventListener('click',()=>nav('home'));
document.getElementById('progressTab').addEventListener('click',()=>nav('progress'));
document.getElementById('aboutTab').addEventListener('click',()=>nav('about'));
document.getElementById('themeButton').addEventListener('click',()=>{user.theme=user.theme==='light'?'dark':'light';save();applyTheme()});
document.getElementById('fontButton').addEventListener('click',()=>{user.font=(user.font+1)%4;save();applyTheme();toast(['Standard text','Larger text','Even larger text','Extra-large text'][user.font])});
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
