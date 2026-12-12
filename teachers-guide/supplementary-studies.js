
(function(){
  function init(){
    const header=document.querySelector('.head-actions');
    if(!header || document.getElementById('tg-supplement-button')) return;
    const tl=/(?:^|\/)tl(?:\/|$)/.test(location.pathname);
    const label=tl?'Mga Karagdagang Pag-aaral':'Supplementary Studies';
    const button=document.createElement('button');
    button.id='tg-supplement-button'; button.type='button'; button.textContent=label; button.className='nav-link'; button.style.gridColumn='1/-1'; button.style.gridRow='3';
    header.prepend(button);
    const dialog=document.createElement('dialog');
    dialog.style.cssText='width:min(92vw,850px);max-height:85vh;overflow:auto;padding:1.25rem;border:1px solid #aaa;border-radius:12px;color:#203c52;background:white;';
    document.body.append(dialog);
    function makeButton(text,fn,parent){
      const b=document.createElement('button');b.type='button';b.textContent=text;
      b.style.cssText='margin:.25rem;padding:.55rem .8rem;white-space:normal;';
      b.addEventListener('click',fn);parent.append(b);return b;
    }
    function heading(text,parent){
      const h=document.createElement('h2');h.textContent=text;parent.append(h);
    }
    function paragraphs(list,parent){
      list.forEach(text=>{
        const p=document.createElement('p');
        if(typeof highlightRefs==='function')p.innerHTML=highlightRefs(text);
        else p.textContent=text;
        parent.append(p);
      });
    }
    function reset(title,back){
      dialog.replaceChildren();
      makeButton(tl?'Isara':'Close',()=>dialog.close(),dialog);
      if(back)makeButton(tl?'Bumalik':'Back',back,dialog);
      heading(title,dialog);
    }
    function menu(){
      reset(label);
      const studies=window.TG_SUPPLEMENTARY||[];
      studies.forEach(study=>makeButton(study.title,()=>openStudy(study),dialog));
      if(!studies.length)paragraphs([tl?'Wala pang karagdagang pag-aaral.':'No supplementary studies yet.'],dialog);
    }
    function openStudy(study){
      reset(study.title,menu);
      paragraphs(study.intro,dialog);
      const nav=document.createElement('nav');dialog.append(nav);
      const content=document.createElement('section');dialog.append(content);
      study.sections.forEach(section=>makeButton(section.title,()=>{
        content.replaceChildren();heading(section.title,content);paragraphs(section.paragraphs,content);
      },nav));
    }
    window.tgOpenSupplement=hit=>{
      openStudy(window.TG_SUPPLEMENTARY[hit.supp]);
      dialog.showModal();
      dialog.scrollTop=0;
      let root=dialog;
      if(hit.section>=0){
        dialog.querySelector('nav').children[hit.section].click();
        root=dialog.querySelector('section');
      }
      const target=hit.line<0?root.querySelector('h2'):root.querySelectorAll(':scope > p')[hit.line];
      if(target){
        target.classList.add('search-target');
        requestAnimationFrame(()=>target.scrollIntoView({block:'center'}));
      }
    };
    button.addEventListener('click',()=>{menu();dialog.showModal();});
    // Existing verse overlay is outside the dialog; temporarily close the
    // supplementary dialog so the site's original scripture reader can open.
    dialog.addEventListener('click',e=>{
      if(e.target.closest('.bible-ref')){
        dialog.close();
        const modal=document.getElementById('verse-modal');
        if(modal){
          const observer=new MutationObserver(()=>{
            if(modal.classList.contains('hidden')){
              observer.disconnect();dialog.showModal();
            }
          });
          observer.observe(modal,{attributes:true,attributeFilter:['class']});
        }
      }
    },true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
  else init();
})();

// Teacher's Guide question search v1. Runs locally in the existing guide shell.
(function(){
  const input=document.getElementById('search'), panel=document.getElementById('search-results');
  if(!input || !panel || typeof openMatch!=='function')return;
  const tl=/\/tl(?:\/|$)/.test(location.pathname);
  const label=(en,fil)=>tl?fil:en;
  input.placeholder=label('Ask a question or search…','Magtanong o maghanap…');
  input.setAttribute('aria-label',label('Search all studies by question, topic or verse','Maghanap sa lahat ng pag-aaral ayon sa tanong, paksa o talata'));
  // Bilingual concepts and question patterns adapted from Bible Answers.
  const cfg={
  "stop": "a an the i me my myself we us our you your he him his she her it its they them their who what which where when why how is am are was were be been being do does did can could should would will shall may might must have has had of to in on at for by from with as about and or if then that this these those really just still all any every some much many not no ba ang ng mga sa si ni kay ako ko akin aking ikaw ka mo iyong tayo natin kami namin sila nila siya niya kanyang ito iyon ano anong paano bakit saan kailan sino alin ay na at o para kung kapag kahit lamang lang din rin pa po nga naman lahat tunay talaga maaari puwede pwede dapat kailangan kong bang nang will after before happen happens happen hinahanap nangyayari nangyari",
  "concepts": [
    "salvation saved save saves saving maligtas maliligtas ligtas kaligtasan iligtas makaligtas redeemed redemption lost doomed condemned damned perish damnation impyerno impiyerno mapapahamak napahamak kapahamakan",
    "christians christian kristiyano kristyano kristiano kristiyanong mananampalataya believer believers",
    "faith believe believing belief trust trusting pananampalataya sumampalataya naniniwala maniwala paniniwala tiwala magtiwala",
    "grace mercy biyaya habag awa",
    "sin sins sinful sinner sinners sinned kasalanan nagkasala makasalanan kasalanang pagkakasala",
    "forgive forgiven forgiveness pardon pardoned patawarin pinatawad kapatawaran tawad pagpapatawad mapapatawad shame guilt guilty ashamed konsensya hiya",
    "repent repentance repentant sorry remorse pagsisisi magsisi nagsisisi nagsisi",
    "obey obedience obeying obedient commandments commandment law works deeds pagsunod sumunod sumusunod utos kautusan gawa",
    "baptism baptized baptised baptize baptise immersion bautismo bautisado binyag nabinyagan magpabautismo binautismuhan",
    "surrender submit commitment consecration pagsuko isuko sumuko pagtatalaga italaga",
    "doubt doubts uncertain uncertainty pagdududa duda alinlangan nagdududa",
    "pray prayer prayers praying panalangin manalangin magdasal dasal pagdarasal",
    "sabbath saturday sabado",
    "sunday linggo",
    "death dead die dying died namatay patay kamatayan mamatay namamatay",
    "heaven heavenly paradise langit paraiso",
    "return returning pagbabalik babalik",
    "church congregation fellowship iglesia simbahan iglesya kongregasyon",
    "jesus christ saviour savior hesus cristo kristo tagapagligtas",
    "love loved loving mahal pagmamahal iniibig",
    "temptation tempted tempt habit addiction tukso natutukso tinutukso bisyo",
    "bible scripture scriptures bibliya kasulatan",
    "peace joy anxiety worry fear sad kapayapaan kagalakan takot lungkot",
    "confess confession confessing ipagtapat magtapat pagtatapat kumpisal",
    "assurance certain certainty sure security makatitiyak tiyak sigurado katiyakan",
    "goodness righteous righteousness mabuti kabutihan katuwiran",
    "service serve serving witness sharing evangelism paglilingkod maglingkod ibahagi pagbabahagi",
    "righteousness righteous justification justified sanctification imputed imparted katuwiran katwiran matuwid pagpapawalang pinawalang pagpapakabanal",
    "sabbath saturday sabbathday sabbathkeeping sabado ikapitong seventh",
    "resurrection resurrect raised pagkabuhay muling",
    "sanctuary tabernacle temple priest priesthood intercession santuwaryo santuario templo saserdote tabernakulo",
    "judgment judgement judged courtroom investigative paghuhukom hatol hukom",
    "prophecy prophecies prophetic prophet hula propesiya propeta",
    "tithe tithes tithing stewardship offering offerings ikapu ikasampu handog paghahandog",
    "health healthy diet food eating meat kalusugan pagkain karne",
    "hell hellfire impiyerno impyerno",
    "revelation apocalipsis apokalipsis pahayag",
    "soul souls spirit kaluluwa espiritu",
    "millennium thousand millennial libo milenyo",
    "beast halimaw hayop",
    "mark tatak tanda",
    "father ama",
    "god diyos",
    "john juan",
    "romans roma",
    "matthew mateo",
    "return coming advent second ikalawang pagbabalik darating pagparito babalik",
    "death dead die dying died dies funeral grave sleep namatay patay kamatayan mamatay namamatay yumao",
    "forgive forgiven forgiving forgiveness pardon pardoned patawarin pinatawad kapatawaran tawad pagpapatawad mapapatawad shame guilt guilty ashamed konsensya hiya",
    "victory overcome overcoming conquer tagumpay pagtagumpayan mapagtagumpayan",
    "sin sins sinful sinner sinners sinned sinning kasalanan nagkasala makasalanan kasalanang pagkakasala nagkakasala"
  ],
  "routes": [
    [
      "\\b(?:backslide|backsliding|backslidden|backslider|fallen away|walked away from god|left god|left jesus|turned my back on god|lost my faith|gave up on god)\\b|\\b(?:come|go|get|find my way)\\s+back\\s+to\\s+(?:god|jesus|christ)\\b|\\b(?:god|jesus)\\b.*\\b(?:take|welcome|accept)\\s+me\\s+back\\b|\\b(?:bumalik|makabalik|magbalik|nagbalik)\\b.*\\b(?:diyos|hesus|god|jesus)\\b|\\b(?:lumayo|tumalikod|tinalikuran)\\b.*\\b(?:diyos|hesus|pananampalataya)\\b",
      "lasting-faith forgiveness repentance surrender"
    ],
    [
      "\\b(?:am i|are we|im|i am|are you|are they|is he|is she)\\s+(?:(?:still|really|spiritually|already|forever|totally|just)\\s+)*(?:lost|doomed|condemned|damned|a lost cause)\\b|^(?:lost|doomed|condemned|damned)$|\\b(?:going|headed|destined|bound)\\s+(?:straight\\s+)?(?:to|for)\\s+hell\\b|\\b(?:will|would|can|could|do|am)\\b.*\\b(?:i|we)\\b.*\\b(?:end up|burn|go|going)\\b.*\\bhell\\b|\\b(?:will|can|could)\\s+(?:i|we)\\s+(?:be|still be)\\s+(?:lost|condemned)\\b|\\b(?:ligaw|napahamak|mapapahamak|sawi|wala nang kaligtasan)\\b.*\\b(?:ako|ba|tayo)\\b|\\b(?:ako|tayo)\\b.*\\b(?:mapapahamak|napahamak|ligaw na|condemned|doomed)\\b|\\b(?:mapupunta|pupunta|mapapadpad)\\b.*\\b(?:impyerno|impiyerno|hell)\\b|\\b(?:hindi|di)\\s+(?:na\\s+)?(?:ba\\s+)?(?:ako\\s+)?(?:maliligtas|maligtas)\\b|\\b(?:maliligtas|maligtas)\\s+pa\\s+ba\\b",
      "lasting-faith forgiveness grace faith-feelings"
    ],
    [
      "\\b(?:i keep|i always|i cant stop|i cannot stop|i still|i repeatedly)\\b.*\\b(?:sin|sinning|messing up|doing wrong|falling|failing)\\b|\\b(?:same sin|same mistake|keep falling|keep failing|keep messing up|stuck in sin|cant quit sin|cant beat sin)\\b|\\b(?:paulit ulit|ulit ulit|lagi|palagi|araw araw|di ko mapigilan|hindi ko mapigilan)\\b.*\\b(?:kasalanan|nagkakasala|nagkakamali|bisyo|sin)\\b|\\b(?:kasalanan|sin)\\b.*\\b(?:ulit ulit|paulit ulit)\\b",
      "temptation lasting-faith repentance faith-feelings"
    ],
    [
      "\\b(?:stuffed|screwed|messed|fucked|buggered)\\s+(?:it\\s+|things\\s+|everything\\s+)?up\\b|\\b(?:am i|im|i am)\\s+(?:screwed|stuffed|done for|beyond help|a lost cause|too far gone|too bad|too dirty)\\b|\\b(?:no|any|another|second|last)\\s+chance\\b.*\\b(?:god|jesus|me|salvation|heaven)\\b|\\b(?:god|jesus)\\b.*\\b(?:give up|given up|reject|disown|abandon|turn away|done with)\\b|\\b(?:god|jesus)\\b.*\\b(?:hate|hates)\\s+me\\b|\\b(?:too far gone|beyond redemption|beyond saving|beyond forgiveness|no hope for me)\\b|\\b(?:may|meron|mayroon|wala)\\s+(?:na\\s+|nang\\s+)?(?:chance|pag asa|pagasa|pagkakataon)\\s+(?:pa\\s+)?(?:ba\\s+)?(?:ako|para sa akin)\\b|\\b(?:sobrang|ang dami|marami|grabe)\\b.*\\b(?:kasalanan|nagkasala|sins)\\b|\\b(?:sumablay|palpak|nagkamali|nakasala)\\s+(?:na\\s+)?ako\\b|\\b(?:ayaw|suko|galit)\\b.*\\b(?:diyos|hesus)\\b.*\\b(?:akin|ako)\\b",
      "forgiveness faith-feelings repentance grace"
    ],
    [
      "\\b(?:can|will|would|could)\\s+(?:i|we)\\s+(?:still\\s+)?(?:make it|get in|get into|enter|see|reach|go to)\\s+(?:to\\s+)?(?:heaven|paradise)\\b|\\b(?:am i|im|i am)\\s+(?:good enough|worthy|unworthy|not worthy|not good enough)\\b|\\b(?:do i|will i|can i)\\s+(?:still\\s+)?(?:have a shot|stand a chance|have a chance|make it)\\b|\\b(?:can|does|will)\\b.*\\b(?:god|jesus)\\b.*\\b(?:accept|welcome|receive|take)\\s+(?:me|us)\\b|\\b(?:am i|are we)\\b.*\\b(?:right with god|accepted by god|going to heaven)\\b|\\b(?:makakapasok|makakarating|makakapunta|mapupunta|pupunta)\\b.*\\b(?:langit|heaven)\\b|\\b(?:pasok|qualified|worthy|good enough)\\b.*\\b(?:langit|heaven|diyos|god)\\b|\\b(?:tatanggapin|tanggap)\\b.*\\b(?:diyos|hesus|god|jesus)\\b|\\b(?:diyos|hesus)\\b.*\\b(?:tatanggapin|tanggap)\\b",
      "grace lasting-faith need-christ faith-feelings"
    ],
    [
      "\\b(?:god|jesus)\\b.*\\b(?:love|loves|care|cares)\\b.*\\b(?:me|us)\\b|\\b(?:am i|im|i am)\\s+(?:unlovable|unwanted|worthless|not loved)\\b|\\b(?:mahal|iniibig|love)\\b.*\\b(?:diyos|hesus|god|jesus)\\b.*\\b(?:ako|tayo)\\b|\\b(?:diyos|hesus)\\b.*\\b(?:mahal|love)\\b.*\\b(?:ako|tayo)\\b|\\bmahal\\b.*\\bako\\b.*\\bdiyos\\b",
      "god-love forgiveness grace"
    ],
    [
      "\\b(?:guilt|guilty|ashamed|shame|dirty inside|feel dirty|feel bad|cant forgive myself|cannot forgive myself)\\b|\\b(?:nakakahiya|nahihiya|hiya|konsensya|guilty|bigat ng loob|di mapatawad ang sarili)\\b",
      "faith-feelings forgiveness repentance"
    ],
    [
      "\\b(?:what do i need to do|what do i have to do|what must i do|whats the way|what is the way)\\b.*\\b(?:heaven|eternal life|saved|salvation|jesus|god)\\b|\\b(?:get right|make things right|be right|be reconciled)\\s+with\\s+god\\b|\\b(?:become|be|get)\\s+(?:a\\s+)?(?:born again|christian)\\b|\\b(?:start over|fresh start|new start|new beginning|turn my life around)\\b|\\b(?:magsimula|simula)\\s+(?:uli|ulit|muli)\\b|\\b(?:paano|ano)\\b.*\\b(?:lumapit|makilala|tanggapin|tanggap)\\b.*\\b(?:diyos|hesus|god|jesus)\\b",
      "grace surrender repentance daily-growth"
    ],
    [
      "\\b(?:all|every)\\s+(?:christians?|believers?)\\b|\\b(?:christians?|believers?)\\b.*\\b(?:saved|salvation|heaven)\\b|\\b(?:saved|salvation|heaven)\\b.*\\b(?:christians?|believers?)\\b|\\blahat\\b.*\\b(?:kristiyano|kristyano|kristiano|mananampalataya)\\b|\\b(?:kristiyano|kristyano|kristiano|mananampalataya)\\b.*\\b(?:maliligtas|maligtas|kaligtasan|ligtas|langit)\\b|\\b(?:maliligtas|maligtas|kaligtasan|ligtas|langit)\\b.*\\b(?:kristiyano|kristyano|kristiano|mananampalataya)\\b",
      "lasting-faith grace law-love need-christ"
    ],
    [
      "once saved|always saved|lose (?:my |our |your )?salvation|can.*(?:saved|salvation).*lost|mawawala.*kaligtasan|mawala.*kaligtasan|kaligtasan.*mawala|ligtas.*(?:palagi|habambuhay|magpakailanman)",
      "lasting-faith surrender faith-feelings law-love"
    ],
    [
      "(?:not|dont) feel.*(?:saved|forgiven)|feel.*forgiven|feel.*saved|hindi.*nararamdaman.*(?:pinatawad|ligtas)|pakiramdam.*(?:pinatawad|ligtas)",
      "faith-feelings lasting-faith grace"
    ],
    [
      "unforgivable|unpardonable|blasphem|too late|too far|too much sin|god.*forgive.*me|can.*(?:forgive|forgiven)|huli na|hindi mapapatawad|kasalanang hindi|mapapatawad pa|patawarin.*ako",
      "forgiveness faith-feelings repentance grace"
    ],
    [
      "(?:good|moral|nice) (?:person|people)|(?:good works|good deeds).*sav|sav.*(?:good works|good deeds)|without (?:jesus|christ|faith)|(?:mabuting tao|mabubuting tao)|(?:mabuting gawa|kabutihan).*kaligtasan",
      "need-christ grace law-love"
    ],
    [
      "faith alone|faith.*works|works.*faith|grace.*law|law.*grace|need.*obey|obey.*sav|sav.*obey|keep.*commandments|commandments.*sav|pananampalataya.*(?:gawa|utos|pagsunod)|(?:gawa|utos|pagsunod).*pananampalataya|kaligtasan.*(?:utos|gawa|pagsunod)|(?:utos|gawa|pagsunod).*kaligtasan",
      "law-love grace lasting-faith"
    ],
    [
      "(?:without|not).*bapti|bapti.*(?:saved|salvation|heaven)|(?:saved|salvation).*bapti|(?:walang|hindi).*bautis|(?:walang|hindi).*binyag|(?:bautismo|binyag).*kaligtasan",
      "baptism grace lasting-faith"
    ],
    [
      "how.*(?:know|sure|certain).*sav|am i saved|assurance of salvation|sigurado.*(?:ligtas|kaligtasan)|makatitiyak.*(?:kaligtasan|ligtas)|ligtas ba ako|paano.*(?:malalaman|matiyak).*ligtas",
      "lasting-faith faith-feelings grace"
    ],
    [
      "how.*(?:saved|salvation|eternal life|go to heaven)|what.*(?:saved|salvation|eternal life)|how.*(?:accept|receive|come to).*jesus|how.*(?:become|be) a christian|paano.*(?:maligtas|maliligtas|kaligtasan|langit|maging kristiyano)|(?:ano|anong).*gawin.*(?:maligtas|maliligtas)|paano.*(?:tanggapin|lumapit).*hesus",
      "grace repentance surrender lasting-faith"
    ],
    [
      "keep sinning|sin again|repeat.*sin|struggle.*sin|fall.*sin|paulit ulit.*kasalanan|patuloy.*nagkakasala|laging.*nagkakasala|muling nagkasala",
      "temptation lasting-faith repentance faith-feelings"
    ],
    [
      "born again|new heart|give.*life.*(?:jesus|christ|god)|accept.*(?:jesus|christ).*heart|bagong puso|ipanganak muli|isuko.*buhay|ibigay.*buhay.*(?:hesus|diyos)",
      "surrender grace daily-growth"
    ],
    [
      "repent|pagsisisi|magsisi|nagsisisi",
      "repentance grace confession"
    ],
    [
      "confess|kumpisal|ipagtapat|magtapat|pagtatapat",
      "confession repentance faith-feelings"
    ],
    [
      "what happens.*(?:die|death)|where.*(?:dead|die)|(?:death|dead).*sleep|soul.*(?:die|death)|ano.*(?:namamatay|mamatay|kamatayan)|saan.*(?:patay|namatay)",
      "death second-coming new-earth"
    ],
    [
      "(?:sabbath|saturday).*(?:sunday|changed|abolish)|sunday.*(?:sabbath|saturday)|(?:sabbath|sabado).*(?:linggo|inalis)",
      "sabbath-day ceremonial-days sabbath-joy"
    ],
    [
      "\\b(?:do i have to|do i need to|must i|should i)\\b.*\\b(?:be perfect|stop sinning|be sinless|be good|be holy)\\b|\\b(?:perfect|sinless)\\b.*\\b(?:salvation|saved|heaven)\\b|\\b(?:kailangan|dapat)\\b.*\\b(?:perpekto|perfect|walang kasalanan)\\b",
      "need-christ grace law-love lasting-faith"
    ],
    [
      "\\b(?:does|will|can|could)\\b.*\\b(?:church|religion|denomination|sabbath|saturday|sunday)\\b.*\\b(?:save|saved|salvation|heaven)\\b|\\b(?:saved|salvation|heaven)\\b.*\\b(?:without|not going|not attending)\\b.*\\b(?:church|sabbath)\\b|\\b(?:church|simbahan|iglesia|relihiyon|sabbath|sabado)\\b.*\\b(?:maliligtas|maligtas|kaligtasan)\\b",
      "grace law-love fellowship"
    ],
    [
      "\\b(?:baptism|baptized|baptised|binyag|bautismo|nabinyagan)\\b",
      "baptism grace"
    ]
  ]
};
  const stop=new Set((cfg.stop+' tell explain please help want need know happen happens get going things thing does po bakit kaya talaga tungkol ibig sabihin bakit meron').split(' '));
  const concepts=new Map();
  for(const line of cfg.concepts){
    const group=line.split(' ');
    for(const term of group)concepts.set(term,group);
  }
  const routes=cfg.routes.map(([pattern,topics])=>[new RegExp(pattern,'i'),topics]);
  const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/(\d),(?=\d{3}\b)/g,'$1').replace(/[^a-z0-9]+/g,' ').trim();
  const aliases={pano:'paano',ndi:'hindi',hnd:'hindi',pde:'pwede',pwde:'pwede',mgtapat:'magtapat',abt:'about',u:'you',ur:'your',pls:'please',plz:'please',jn:'john',rev:'revelation',dan:'daniel',rom:'romans',matt:'matthew',gen:'genesis'};
  const topics={'lasting-faith':'faith repent forgive','faith-feelings':'faith assurance','god-love':'love forgive','need-christ':'salvation grace','law-love':'obey love','sabbath-day':'sabbath',forgiveness:'forgive',repentance:'repent',confession:'confess',grace:'salvation grace',death:'death',surrender:'surrender',temptation:'temptation',baptism:'baptism'};
  // Stable guide identifiers come from the bilingual GTKJ mapping.
  const guideTopics=[
    [/\b(death|dead|died|dying|die|dies|grave|afterlife|patay|namatay|mamatay|kamatayan|yumao)\b/,'nature','death'],
    [/\b(sabbath|saturday|sabado|sabbth|sabat)\b|\b(day|araw)\b.*(worship|rest|samba|pahinga)|(worship|rest|samba).*\b(day|araw)\b/,'sabbath','sabbath'],
    [/\b(saved|salvation|save|kaligtasan|maliligtas|maligtas|ligtas|salvaton)\b/,'salvation','salvation'],
    [/\b(pray|prayer|praying|manalangin|panalangin|dasal|magdasal)\b|talk to god|kausapin ang diyos/,'prayer','pray'],
    [/\b(tithe|tithing|ikapu|stewardship)\b/,'stewardship','tithe'],
    [/\b(baptism|baptized|baptised|bautismo|binyag)\b/,'baptism','baptism'],
    [/\b2300\b|\b1844\b/,'1844','2300'],
    [/\b(hell|hellfire|impyerno|impiyerno)\b/,'hell','hell'],
    [/\b(coming back|second coming|return of jesus|babalik|pagbabalik)\b/,'second-coming','return'],
    [/\b(sanctuary|santuwaryo|tabernacle|temple)\b/,'sanctuary','sanctuary'],
    [/\b(judgment|judgement|paghuhukom)\b/,'judgement','judgment'],
    [/\b(health|diet|eat|food|pagkain|kalusugan)\b/,'health','health']
  ];
  let docs, vocabulary;
  function index(){
    docs=[];vocabulary=new Set();
    function add(meta,text,heading=false){
      const clean=norm(text);
      if(!clean)return;
      const words=new Set(clean.split(' '));
      for(const w of words)vocabulary.add(w);
      docs.push({...meta,text,clean,words,heading});
    }
    for(const s of teachMap.studies){
      const topic=relatedResources.items.find(r=>r.teacher_study_id===s.id)?.gtk_source_id;
      const meta={id:'m'+s.id,study:s.id,title:s.title,topic};
      studyData[s.id].units.forEach((u,index)=>add({...meta,index},u.text,u.kind==='heading'));
    }
    (window.TG_SUPPLEMENTARY||[]).forEach((s,supp)=>{
      const meta={id:'s'+supp,supp,title:s.title,section:-1,line:-1};
      add(meta,s.title,true);
      s.intro.forEach((t,line)=>add({...meta,line},t));
      s.sections.forEach((sec,section)=>{
        add({...meta,section},sec.title,true);
        sec.paragraphs.forEach((t,line)=>add({...meta,section,line},t));
      });
    });
  }
  function typo(a,b){
    if(Math.abs(a.length-b.length)>1)return false;
    if(a.length>b.length)return typo(b,a);
    let i=0;
    while(i<a.length&&a[i]===b[i])i++;
    if(a.length<b.length)return a.slice(i)===b.slice(i+1);
    return a.slice(i+1)===b.slice(i+1) ||
      (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
  }
  function rank(raw){
    const phrase=norm(raw);
    if(!phrase)return [];
    if(!docs)index();
    const q=phrase.split(' ').map(w=>Object.hasOwn(aliases,w)?aliases[w]:w).join(' ');
    const literal=' '+phrase+' ', expanded=' '+q+' ';
    const verseAliases={juan:'john',roma:'romans',mateo:'matthew',apocalipsis:'revelation',pahayag:'revelation'};
    const verse=q.replace(/\b(juan|roma|mateo|apocalipsis|pahayag)\b/g,book=>verseAliases[book]);
    const reference=/\d\s*:\s*\d/.test(raw);
    const tokens=[...new Set(q.split(' ').filter(w=>!stop.has(w)))].slice(0,16);
    const route=q.length<220 && routes.find(([re])=>re.test(q));
    const guide=guideTopics.find(([test])=>test.test(q));
    const intent=guide?[guide[2]]:route?(topics[route[1].split(' ')[0]]||'').split(' '):[];
    const unrelated=/\b(keys?|wallet|phone|car|password|susi|pitaka|cellphone)\b/.test(q)&&!/\b(god|jesus|faith|diyos|hesus)\b/.test(q);
    const broad=new Set(['god','jesus','christ','diyos','hesus','cristo','lord','panginoon','bible','bibliya','hindi']);
    const terms=[...new Set([...tokens,...intent])].map(w=>{
      const variants=new Set(concepts.get(w)||[]);
      if(w.length>=3 && !vocabulary.has(w) && !/^\d+$/.test(w)){
        for(const v of vocabulary){
          if(v.startsWith(w) || (w.length>=5&&v.length>=5&&typo(w,v)))variants.add(v);
          if(variants.size>=40)break;
        }
      }
      return {w,variants:[...variants],weak:broad.has(w)&&tokens.length>1,boost:intent.includes(w)};
    });
    const rows=[];
    for(const d of docs){
      const text=' '+d.clean+' ';
      const exact=text.includes(literal);
      const all=text.includes(expanded)||(reference&&text.includes(' '+verse+' '));
      if(!exact&&!all&&(reference||unrelated||!terms.length||q.length<3))continue;
      let score=0,strong=0;
      const marks=[];
      for(const t of terms){
        const direct=d.words.has(t.w);
        const found=direct?t.w:t.variants.find(v=>d.words.has(v));
        if(!found)continue;
        marks.push(found);
        if(!t.weak)strong++;
        score+=t.weak?1:(direct?12:7)+(t.boost?8:0);
      }
      if(!exact&&!all&&!strong)continue;
      if(!exact&&!all&&tokens.length>1&&strong===1&&!intent.length&&terms.length>1
          && !terms.some(t=>t.variants.length && (d.words.has(t.w)||t.variants.some(v=>d.words.has(v)))&&!t.weak))continue;
      if(guide && d.topic===guide[1]){
        score+=22;
        if(d.text.includes('?'))score+=6;
        if(guide[1]==='nature' && /\b(sleep|pagtulog)\b/.test(d.clean))score+=11;
      }
      if(all)score+=30;
      if(guide?.[1]==='sabbath' && d.topic==='sabbath' && /\b(sabbath|sabado)\b/.test(d.clean) && /\b(day|araw)\b/.test(d.clean))score+=14;
      if(d.clean===phrase)score+=100;
      if(d.heading)score+=6;
      if(d.text.includes('?'))score+=2;
      rows.push({...d,score,exact,marks:exact&&d.text.toLowerCase().includes(raw.trim().toLowerCase())?[raw.trim()]:marks});
    }
    rows.sort((a,b)=>Number(b.exact)-Number(a.exact)||b.score-a.score||a.text.length-b.text.length);
    const best=rows.find(r=>!r.exact);
    // Keep every literal match. Limit loosely related passages per study.
    const counts=new Map();
    return rows.filter(r=>{
      if(r.exact)return true;
      if(r.score<best.score*.42)return false;
      const n=(counts.get(r.id)||0)+1;
      counts.set(r.id,n);
      return n<=5;
    });
  }
  function go(hit){
    if(!hit)return;
    closeSearch();
    if(hit.supp!==undefined){
      window.tgOpenSupplement(hit);
    }else if(hit.index===0&&hit.heading){
      openStudy(hit.study);
    }else{
      // Use the matching terms for highlighting, restoring the actual question immediately.
      const query=input.value;
      try{
        input.value=hit.marks.join(' ');
        openMatch(hit.study,hit.index);
      }finally{input.value=query;}
    }
  }
  let limit=12;
  function draw(){
    const groups=new Map();
    for(const hit of searchHits){
      const key=Number(hit.exact)+hit.id;
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(hit);
    }
    panel.replaceChildren();
    const summary=document.createElement('div');summary.className='search-summary';
    summary.setAttribute('role','status');
    summary.textContent=searchHits.length+' '+label(searchHits.length===1?'result':'results','resulta');
    panel.append(summary);
    function button(parent,cls,text,fn){
      const b=document.createElement('button');b.type='button';b.className=cls;
      b.textContent=text;b.onclick=fn;parent.append(b);return b;
    }
    button(summary,'',label('Close ×','Isara ×'),closeSearch);
    if(!searchHits.length){
      const p=document.createElement('p');p.className='search-empty';
      p.textContent=label('No matches. Try a shorter question or a Bible reference.','Walang tugma. Subukan ang mas maikling tanong o talata.');panel.append(p);
    }
    let tier,count=0;
    for(const hits of groups.values()){
      if(++count>limit)break;
      const first=hits[0];
      if(first.exact!==tier){
        tier=first.exact;
        const h=document.createElement('h2');
        h.style.cssText='font-size:14px;color:#12635c;margin:12px 0 0';
        h.textContent=tier?label('Exact matches','Eksaktong tugma'):label('Related passages','Mga kaugnay na talata');
        panel.append(h);
      }
      const section=document.createElement('section');section.className='search-study';
      const h=document.createElement('h3');
      h.textContent=first.title+(first.supp===undefined?'':label(' · Supplementary',' · Karagdagan'));
      section.append(h);panel.append(section);
      function snippet(hit){
        const b=button(section,'snippet','',()=>go(hit));
        b.style.cssText='width:100%;display:block;text-align:left;white-space:normal;overflow-wrap:anywhere';
        b.innerHTML=highlightedExcerpt(hit.text,hit.marks);
      }
      hits.slice(0,2).forEach(snippet);
      if(hits.length>2){
        const more=button(section,'search-more',label('Show more','Ipakita pa')+' ('+(hits.length-2)+')',()=>{
          more.remove();hits.slice(2).forEach(snippet);
        });
      }
    }
    if(groups.size>limit)button(panel,'search-more',label('More studies','Iba pang pag-aaral'),()=>{
      const y=panel.scrollTop;limit+=12;draw();panel.scrollTop=y;
    });
    panel.classList.remove('hidden');input.setAttribute('aria-expanded','true');
  }
  renderSearch=function(){
    const raw=input.value.trim();
    $('clear-search').classList.toggle('hidden',!raw);
    searchHits=[];
    if(!raw||!studyData||!teachMap){closeSearch();return;}
    limit=12;searchHits=rank(raw);draw();panel.scrollTop=0;
  };
  // Finish a query entered while the guide data was still loading.
  if(!studyData){
    const ready=new MutationObserver(()=>{
      if(!studyData)return;
      ready.disconnect();
      if(input.value.trim() && document.activeElement===input)renderSearch();
    });
    ready.observe($('library-list'),{childList:true});
  }
  input.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Escape'){closeSearch();input.blur();}
    if(e.key==='Enter'){e.preventDefault();go(searchHits[0]);}
  };
})();
