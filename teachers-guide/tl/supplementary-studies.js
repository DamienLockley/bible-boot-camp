
(function(){
  function init(){
    const header=document.querySelector('.head-actions');
    if(!header || document.getElementById('tg-supplement-button')) return;
    const tl=/(?:^|\/)tl(?:\/|$)/.test(location.pathname);
    let activeCollection="supplementary";
    let label=tl?'Mga Karagdagang Pag-aaral':'Supplementary Studies';
    const button=document.createElement('button');
    button.id='tg-supplement-button'; button.type='button'; button.textContent=label; button.className='nav-link'; button.style.gridColumn='1/-1'; button.style.gridRow='3';
    header.prepend(button);
    button.hidden=true;
    button.style.display="none";
    // Only suppress the known unfinished template when its replacement is present.
    const source=window.TG_SUPPLEMENTARY||[];
    const full=source.find(s=>/^righteousness by faith$/i.test(s.title.trim())&&s.sections.length>2);
    const draft=s=>/^righteousness by faitn$/i.test(s.title.trim())&&s.sections.length<=2;
    const studies=full&&source.some(draft)
      ?source.filter(s=>s!==full).map(s=>draft(s)?full:s):source;
    window.TG_SUPPLEMENTARY=studies;
    const dialog=document.createElement('dialog');
    dialog.id='tg-library';
    dialog.setAttribute('aria-labelledby','tg-library-title');
    const style=document.createElement('style');
    style.textContent=`
#tg-library{width:min(94vw,970px);max-width:100%;max-height:90vh;max-height:90dvh;padding:0;border:0;border-radius:18px;color:#183953;background:#f5f8fb;box-shadow:0 20px 80px #041e3955;overflow:auto;overscroll-behavior:contain}
#tg-library::backdrop{background:rgba(8,30,48,.53)}
body:has(#tg-library[open]){overflow:hidden}
#tg-library .tg-head{position:sticky;top:0;z-index:2;background:linear-gradient(110deg,#123852,#175977);color:white;display:flex;align-items:center;gap:14px;padding:20px 24px}
#tg-library h2{margin:0;font-size:clamp(20px,3vw,26px);line-height:1.22;letter-spacing:-.02em;color:inherit;overflow-wrap:anywhere}
#tg-library .tg-kicker{font-size:11px;letter-spacing:.13em;font-weight:700;color:#aae2dc;text-transform:uppercase;margin-bottom:4px}
#tg-library .tg-icon{width:44px;height:44px;flex:none;display:grid;place-items:center;background:#ffffff14;border:1px solid #ffffff36;border-radius:12px;color:#c2f3e9}
#tg-library .tg-head button{flex:none;display:grid;place-items:center;width:38px;height:38px;color:white;background:#ffffff12;border:1px solid #ffffff52;padding:0;border-radius:50%}
#tg-library .tg-head button:hover{background:#ffffff35}
#tg-library .tg-close{margin-left:auto}
#tg-library .tg-tools{display:flex;align-items:center;gap:16px;margin:18px 24px 14px}
#tg-library .tg-filter{position:relative;flex:1;min-width:0;color:#567489}
#tg-library .tg-filter svg{position:absolute;left:14px;top:12px;pointer-events:none}
#tg-library input,#tg-library select{background:white;color:#163950;width:100%;font:inherit;font-size:16px;border-radius:10px;border:1px solid #bdcfdd;padding:10px 12px 10px 42px;height:44px}
#tg-library .tg-count{font-size:14px;color:#456175;font-weight:600}
#tg-library .tg-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px 12px;padding:0 24px 24px}
#tg-library .tg-card{display:flex;align-items:center;gap:12px;text-align:left;line-height:1.32;min-height:62px;font-size:15px;font-weight:650;padding:10px 14px;background:white;color:#173b56;border:1px solid #d7e4ec;border-radius:11px;box-shadow:0 2px 3px #16395606;white-space:normal;overflow-wrap:anywhere}
#tg-library .tg-card:hover,#tg-library .tg-card:focus-visible{background:#f1fcfa;border-color:#318a88}
#tg-library .tg-num{flex:none;font-variant-numeric:tabular-nums;display:grid;place-items:center;width:33px;height:33px;font-size:13px;background:#e3f4f1;color:#116864;border-radius:9px}
#tg-library .tg-related-list{display:grid;grid-template-columns:minmax(0,1fr);gap:9px;margin-top:16px}
#tg-library .tg-related-list .tg-card{width:100%;min-height:52px}
#tg-library .tg-topics{padding:0 16px 16px}
#tg-library .tg-topics[hidden]{display:none!important}
#tg-library .tg-topic-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
#tg-library .tg-topic{display:flex;flex-direction:column;align-items:flex-start;gap:8px;text-align:left;white-space:normal;color:#173b56;background:white;border:1px solid #d7e4ec;border-left:5px solid var(--topic-accent);border-radius:13px;padding:22px;min-height:132px;box-shadow:0 3px 12px #1639560a}
#tg-library .tg-topic strong{font-size:18px;line-height:1.3}
#tg-library .tg-topic span{font-size:14px;font-weight:400;color:#526d7d}
#tg-library .tg-topic small{font-size:12px;color:#526d7d;margin-top:auto}
#tg-library .tg-topic:hover,#tg-library .tg-topic:focus-visible{background:#f1fcfa}
#tg-library .tg-topic-all{display:block;width:100%;margin-top:14px;padding:14px;border:1px solid #c9dce6;border-radius:10px;background:white;color:#173b56;font-weight:650}
#tg-library .tg-topic-bar{display:flex;align-items:center;gap:14px;flex-wrap:wrap;color:#173b56}
#tg-library .tg-topic-back{padding:9px 12px;border:1px solid #c9dce6;border-radius:8px;background:white;color:#173b56}
@media(max-width:700px){#tg-library .tg-topic-grid{grid-template-columns:1fr}#tg-library .tg-topic{min-height:100px;padding:16px}}
#tg-library .tg-quick{max-width:960px;margin:auto;padding:22px 24px 30px}
#tg-library .tg-quick h2{color:#12635c}
#tg-library .tg-quick-note{color:#526d7d;margin:10px 0 18px}
#tg-library .tg-quick-list{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;margin:16px 0}
#tg-library .tg-quick-list .tg-card{width:100%;min-height:56px}
#tg-library .tg-quick-answer{background:white;border:1px solid #d7e4ec;border-radius:12px;padding:18px;margin:16px 0;font-size:17px;line-height:1.65;overflow-wrap:anywhere}
#tg-library .tg-quick-controls button,#tg-library .tg-quick-full{background:white;border:1px solid #a9c5ce;border-radius:10px;color:#175977;padding:14px;font-weight:650}
#tg-library .tg-quick-full{width:100%;margin-top:14px}
#tg-library .tg-quick-related summary{cursor:pointer;padding:12px;font-weight:650}
#tg-library .tg-quick-related .tg-card{margin-top:8px}
@media(max-width:700px){#tg-library .tg-quick{padding:16px 12px 24px}#tg-library .tg-quick-answer{padding:14px;font-size:16px}}
#tg-library .tg-result-body{display:grid;gap:5px;min-width:0}
#tg-library .tg-result-excerpt{font-size:12px;font-weight:400;color:#526d7d;line-height:1.45}
#tg-library .tg-card svg{flex:none;color:#53829a;margin-left:auto}
#tg-library .tg-actions{display:flex;flex-wrap:wrap;gap:8px;padding:14px 22px 0}
#tg-library .tg-actions button{font-size:14px;padding:8px 12px}
#tg-library>p{margin:12px 24px;line-height:1.55;color:#41617a}
#tg-library .tg-read{display:grid;grid-template-columns:minmax(180px,29%) minmax(0,1fr);align-items:start;gap:16px;padding:16px 22px 24px}
#tg-library nav{display:grid;gap:5px}
#tg-library nav button{white-space:normal;text-align:left;padding:10px;border-color:transparent;background:transparent;color:#38536a;font-size:14px}
#tg-library nav button:hover{background:white}
#tg-library nav button[aria-current]{background:#dcefeb;color:#085d59;border-left:4px solid #167771}
#tg-library section{background:white;border:1px solid #d9e6ed;padding:20px;border-radius:12px;line-height:1.65;overflow-wrap:anywhere}
#tg-library section h2{color:#12655e;font-size:21px}
#tg-library section p:last-child{margin-bottom:0}
#tg-library select{display:none;padding:8px}
#tg-library .tg-empty{grid-column:1/-1;text-align:center;padding:20px}
@media(max-width:700px){
 #tg-library{width:96vw;border-radius:14px;max-height:93dvh}
 #tg-library .tg-head{gap:10px;padding:15px}
 #tg-library .tg-icon{display:none}
 #tg-library .tg-tools{margin:12px;gap:8px}
 #tg-library .tg-count{font-size:12px}
 #tg-library .tg-list{grid-template-columns:minmax(0,1fr);gap:7px;padding:0 12px 14px}
 #tg-library .tg-card{min-height:54px;padding:9px 11px}
 #tg-library .tg-read{display:block;padding:12px}
 #tg-library nav{display:none}
 #tg-library select{display:block;margin-bottom:10px}
 #tg-library .tg-actions{padding:12px 12px 0}
 #tg-library>p{margin:12px}
 #tg-library section{padding:14px}
}`;
    document.head.append(style);
    document.body.append(dialog);
    const icon=(paths,size=20)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+paths+'"/></svg>';
    function el(tag,cls,parent,text){
      const node=document.createElement(tag);
      node.className=cls;
      if(text!==undefined)node.textContent=text;
      parent.append(node);return node;
    }
    function makeButton(text,fn,parent){
      const b=el('button','',parent,text);b.type='button';
      b.addEventListener('click',fn);return b;
    }
    function heading(text,parent){return el('h2','',parent,text);}
    function paragraphs(list,parent){
      list.forEach(text=>{
        const p=el('p','',parent);
        if(typeof highlightRefs==='function')p.innerHTML=highlightRefs(text);
        else p.textContent=text;
      });
    }
    function displayTitle(title){
      title=title.replace(/^G\d{2}\s*[:.\-–—]?\s*/i,'');
      if(title!==title.toUpperCase())return title;
      return title.toLowerCase().replace(/\b[a-z]+\b/g,(word,i,s)=>{
        if(i&&!/[—:–]\s*$/.test(s.slice(0,i))&&/^(a|an|and|as|at|by|for|from|in|of|on|or|the|to|with|ang|ng|sa|na|mga|ay|ni|at)$/.test(word))return word;
        if(/^(kjv|egw|sda|bibleapi)$/.test(word))return word.toUpperCase();
        if(i&&s[i-1]==="'"||i&&s[i-1]==="’")return word;
        return word[0].toUpperCase()+word.slice(1);
      });
    }
    function reset(title,back){
      dialog.replaceChildren();dialog.scrollTop=0;
      const head=el('div','tg-head',dialog);
      if(back){
        const b=makeButton('',back,head);b.title=tl?'Bumalik':'Back to studies';b.setAttribute('aria-label',b.title);
        b.innerHTML=icon('M20 12H4m7-7-7 7 7 7');
      }else{
        el('span','tg-icon',head).innerHTML=icon('M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',26);
      }
      const box=el('div','',head);
      el('div','tg-kicker',box,back?label:(tl?'Gabay ng Guro':'Teacher’s Guide'));
      heading(title,box).id='tg-library-title';
      const close=makeButton('',()=>dialog.close(),head);close.className='tg-close';
      close.title=tl?'Isara':'Close';close.setAttribute('aria-label',close.title);
      close.innerHTML=icon('M6 6l12 12M18 6 6 18');
    }
    let streetCategory=null;
    const streetTopics=[
      {en:'The Gospel & Salvation',fil:'Ang Ebanghelyo at Kaligtasan',desc:'Grace, righteousness, repentance and assurance',descFil:'Biyaya, katuwiran, pagsisisi at katiyakan',ids:[1,2,3,4,10],color:'#168575'},
      {en:'God’s Law & the Sabbath',fil:'Ang Kautusan ng Diyos at ang Sabbath',desc:'Obedience, commandments and the new covenant',descFil:'Pagsunod, mga utos at ang bagong tipan',ids:[5,6,7],color:'#387baa'},
      {en:'The Holy Spirit & Christian Living',fil:'Ang Banal na Espiritu at Pamumuhay Cristiano',desc:'Spiritual growth, freedom, health and stewardship',descFil:'Espirituwal na paglago, kalayaan, kalusugan at pangangasiwa',ids:[8,9,11,19],color:'#ac7934'},
      {en:'Christ & the Sanctuary',fil:'Si Cristo at ang Santuwaryo',desc:'The cross, heavenly ministry and judgment',descFil:'Ang krus, makalangit na ministeryo at paghuhukom',ids:[12,13,14,15,16],color:'#8465a8'},
      {en:'Prophecy & the Last Days',fil:'Propesiya at ang mga Huling Araw',desc:'The Great Controversy, death and Christ’s return',descFil:'Ang dakilang tunggalian, kamatayan at pagbabalik ni Cristo',ids:[17,18,20,21,22],color:'#527e9c'},
      {en:'Atheism, Evidence & Difficult Questions',fil:'Ateismo, Katibayan at Mahihirap na Tanong',desc:'Creation, science, suffering and scepticism',descFil:'Paglikha, agham, pagdurusa at pag-aalinlangan',ids:[23,24,25,26,27,28,29],color:'#a46752'}
    ];
    const supplementTopics=[
      {en:'Faith, Grace & Salvation',fil:'Pananampalataya, Biyaya at Kaligtasan',desc:'Righteousness, repentance and assurance',descFil:'Katuwiran, pagsisisi at katiyakan',match:/^(sin no more|huwag nang magkasala|the goodness|ang kabutihan|assurance|katiyakan|righteousness|katuwiran)/i,color:'#168575'},
      {en:'Scripture & Church History',fil:'Kasulatan at Kasaysayan ng Iglesia',desc:'The Bible, manuscripts and Reformation',descFil:'Biblia, mga manuskrito at Repormasyon',match:/^(the bible|ang biblia|bible manuscripts|mga manuskrito|the reformation|ang repormasyon)/i,color:'#387baa'},
      {en:'Christian Living & Faithfulness',fil:'Pamumuhay at Katapatang Cristiano',desc:'Surrender, doubt, growth and moral choices',descFil:'Pagsuko, pag-aalinlangan, paglago at mga pasiyang moral',match:/^(the surrender|ang pagsuko|what to do|ano ang gagawin|growing daily|araw-araw|would you lie|magsisinungaling|forgiving|pagpapatawad|who is my neighbour|sino ang aking kapwa)/i,color:'#ac7934'},
      {en:'Parables of Jesus',fil:'Mga Talinghaga ni Hesus',desc:'Lessons of the kingdom and the heart',descFil:'Mga aral tungkol sa kaharian at puso',match:/^(the four soils|ang apat na uri|the wheat|ang trigo|the hidden treasure|ang nakatagong|the lost sheep|ang nawawalang|the pharisee|ang pariseo|the wedding|ang damit)/i,color:'#8465a8'},
      {en:'Israel & Other Bible Topics',fil:'Israel at Iba Pang Paksa sa Biblia',desc:'God’s people and further studies',descFil:'Bayan ng Diyos at iba pang pag-aaral',color:'#527e9c'}
    ];
    const activeTopics=()=>activeCollection==='street'?streetTopics:supplementTopics;
    function inTopic(study,topic){
      if(activeCollection==='street')return topic.ids.includes(streetNumber(study));
      return topic.match?topic.match.test(study.title):!supplementTopics.some(t=>t.match&&t.match.test(study.title));
    }
    function streetNumber(s){return Number((s.id||s.title).match(/^G(\d{2})\b/i)?.[1]);}
    function menu(value='',selected=null,scroll=0){
      reset(label,streetCategory!==null?()=>{streetCategory=null;menu();}:null);
      const tools=el('div','tg-tools',dialog),filter=el('div','tg-filter',tools);
      filter.innerHTML=icon('M16 16l5 5M18 10.5a7.5 7.5 0 1 0-15 0 7.5 7.5 0 1 0 15 0');
      const input=el('input','',filter);input.type='search';input.value=value;
      input.placeholder=tl?'Magtanong o maghanap ng paksa o talata…':'Ask a question or search a topic or verse…';
      input.setAttribute('aria-label',input.placeholder);
      const count=el('span','tg-count',tools);count.setAttribute('role','status');
      const categories=el('div','tg-topics',dialog);
      const list=el('div','tg-list',dialog);
      const normal=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
      function draw(){
        list.replaceChildren();let n=0;
        const visible=studies.filter(s=>(s.collection||"supplementary")===activeCollection);
        const query=input.value.trim();
        const hits=query&&window.tgRankCollection?window.tgRankCollection(query,activeCollection):[];
        categories.replaceChildren();
        categories.hidden=true;
        if(!query){
          categories.hidden=false;
          if(streetCategory===null){
            const grid=el('div','tg-topic-grid',categories);
            activeTopics().forEach((topic,index)=>{
              const b=makeButton('',()=>{streetCategory=index;menu();},grid);
              b.className='tg-topic';b.style.setProperty('--topic-accent',topic.color);
              el('strong','',b,tl?topic.fil:topic.en);
              el('span','',b,tl?topic.descFil:topic.desc);
              el('small','',b,visible.filter(s=>inTopic(s,topic)).length+' '+(tl?'pag-aaral':'studies'));
            });
            const all=makeButton((tl?'Tingnan ang lahat ng ':'View all ')+visible.length+(tl?' pag-aaral':' studies'),()=>{streetCategory='all';menu();},categories);
            all.className='tg-topic-all';
            count.textContent=visible.length+' '+(tl?'pag-aaral':'studies');
            return;
          }
          const bar=el('div','tg-topic-bar',categories);
          const back=makeButton(tl?'← Lahat ng paksa':'← All topics',()=>{streetCategory=null;menu();},bar);
          back.className='tg-topic-back';
          el('strong','',bar,streetCategory==='all'?(tl?'Lahat ng pag-aaral':'All studies'):(tl?activeTopics()[streetCategory].fil:activeTopics()[streetCategory].en));
        }
        const filtered=typeof streetCategory==='number'?visible.filter(s=>inTopic(s,activeTopics()[streetCategory])):visible;
        const entries=query?hits.map(hit=>({study:studies[hit.supp],hit})):filtered.map(study=>({study}));
        entries.forEach(({study,hit})=>{
          if(!study||!visible.includes(study))return;
          const i=visible.indexOf(study);
          n++;
          const b=makeButton('',()=>{
            const searchValue=input.value, y=dialog.scrollTop;
            const q=(study.question_targets||[]).findIndex(t=>hit&&t.section===hit.section&&t.line===hit.line);
            if(study.collection==='street'&&q>=0){questionView(study,searchValue,y,null,q);return;}
            const showFull=!!(hit&&hit.section>=0&&!editorialSection(study.sections[hit.section]));
            openStudy(study,searchValue,y,null,showFull);
            if(showFull){
              dialog.querySelector('nav').children[hit.section]?.click();
              const target=dialog.querySelector('.tg-read section')?.querySelectorAll(':scope > p')[hit.line];
              if(target){target.classList.add('search-target');target.scrollIntoView({block:'center'});}
            }
          },list);
          b.className='tg-card';
          el('span','tg-num',b,String(i+1).padStart(2,'0'));
          const body=el('span','tg-result-body',b);
          el('span','',body,displayTitle(study.title));
          if(hit&&hit.text&&normal(hit.text)!==normal(study.title))el('small','tg-result-excerpt',body,hit.text.slice(0,230)+(hit.text.length>230?'…':''));
          b.insertAdjacentHTML('beforeend',icon('M9 6l6 6-6 6',17));
          if(study===selected)b.focus({preventScroll:true});
        });
        count.textContent=(n===visible.length?n:n+' / '+visible.length)+' '+(tl?'pag-aaral':studies.length===1?'study':'studies');
        if(!n)el('p','tg-empty',list,tl?'Walang nahanap na pag-aaral.':'No studies found.');
      }
      input.oninput=draw;
      input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)list.querySelector('button')?.click();};
      draw();dialog.scrollTop=scroll;
    }
    const editorialSection=section=>/^(search questions and related terms|mga tanong sa paghahanap at kaugnay na mga salita)$/i.test(section.title.trim());
    // Keep the original answer in study data and remove only the repeated
    // opening question in the quick reader. Teacher guidance remains intact.
    function quickAnswerText(question,answer){
      const normalize=t=>t.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
      const heading=normalize(question);
      if(!heading)return answer;
      // Indexed questions may contain several question sentences.
      for(const match of answer.matchAll(/\?/g)){
        const end=match.index+1;
        const prefix=answer.slice(0,end);
        if(normalize(prefix)===heading){
          const body=answer.slice(end).replace(/^[\s:–—-]+/,'');
          return body||answer;
        }
        if(normalize(prefix).length>heading.length+20)break;
      }
      // Some translated indexed questions differ from the corresponding
      // opening question. Only suppress a leading question when the heading
      // and the mapped question have substantial shared vocabulary.
      const first=answer.match(/^([^?]{1,240}\?)\s+/u);
      if(first&&!/[.!]\s/u.test(first[1])){
        const words=new Set(normalize(first[1]).split(' '));
        const query=new Set(heading.split(' '));
        const overlap=[...query].filter(w=>words.has(w)).length;
        if(query.size>=4&&overlap/Math.max(query.size,words.size)>=0.65){
          const body=answer.slice(first[0].length).trim();
          if(body)return body;
        }
      }
      return answer;
    }
    function questionView(study,value,scroll,returnTo,selected=null){
      const back=returnTo||(()=>menu(value,study,scroll));
      const questions=study.questions||[];
      const targets=study.question_targets||[];
      const valid=i=>targets[i]&&typeof study.sections[targets[i].section]?.paragraphs[targets[i].line]==='string';
      const showQuestions=()=>questionView(study,value,scroll,returnTo);
      reset(displayTitle(study.title),selected===null?back:showQuestions);
      const main=el('div','tg-quick',dialog);
      if(selected===null){
        heading(tl?'Ano ang tanong ng iyong kausap?':'What is the person asking?',main);
        el('p','tg-quick-note',main,tl?'Pumili ng tanong upang makita ang sagot at mga talata.':'Choose a question to open its biblical answer and references.');
        const list=el('div','tg-quick-list',main);
        questions.forEach((question,i)=>{
          if(!valid(i))return;
          const b=makeButton('',()=>questionView(study,value,scroll,returnTo,i),list);
          b.className='tg-card';el('span','',b,question);
          b.insertAdjacentHTML('beforeend',icon('M9 6l6 6-6 6',17));
        });
      }else{
        heading(questions[selected],main);
        const target=targets[selected];
        const answer=study.sections[target.section].paragraphs[target.line];
        const card=el('section','tg-quick-answer',main);
        paragraphs([quickAnswerText(questions[selected],answer)],card);
        const other=el('div','tg-quick-controls',main);
        makeButton(tl?'Iba pang tanong':'Other questions',showQuestions,other);
        const pair=study.public_handout?.answers?.[selected];
        if(pair)makeButton(tl?'Ibahagi ang sagot':'Share this answer',async()=>{
          const text=pair.question+'\n\n'+pair.answer+'\n\n'+study.public_handout.url;
          try{
            if(navigator.share){await navigator.share({title:pair.question,text});return;}
            if(navigator.clipboard){await navigator.clipboard.writeText(text);return;}
          }catch(e){if(e.name==='AbortError')return;}
          window.prompt(tl?'Kopyahin ang sagot':'Copy answer',text);
        },other);
      }
      const related=study.sections.find(s=>/related studies|kaugnay.*pag-aaral/i.test(s.title));
      if(related){
        const links=el('div','tg-quick-list',main);
        const details=el('details','tg-quick-related',links);
        el('summary','',details,tl?'Mga kaugnay na pag-aaral':'Related studies');
        const ids=[...new Set(related.paragraphs.flatMap(t=>t.match(/\bG\d{2}\b/gi)||[]).map(t=>t.toUpperCase()))];
        for(const id of ids){
          const item=studies.find(s=>s.collection==='street'&&(s.id||s.title.split(/\s+/)[0]).toUpperCase()===id);
          if(!item)continue;
          const b=makeButton(displayTitle(item.title),()=>openStudy(item,'',0,()=>questionView(study,value,scroll,returnTo,selected)),details);
          b.className='tg-card';
        }
      }
      const full=makeButton(tl?'Basahin ang buong pag-aaral / PDF':'Read complete study / PDF',()=>openStudy(study,value,scroll,()=>questionView(study,value,scroll,returnTo,selected),true),main);
      full.className='tg-quick-full';
      if(study.pdf&&study.pdf.startsWith('study-pdfs/Supplement_public_')){
        const share=makeButton(tl?'Ibahagi ang buong pag-aaral (PDF)':'Share full study (PDF)',async()=>{
          const url=new URL(study.pdf,document.baseURI).href;
          try{
            if(navigator.share&&navigator.canShare){
              const res=await fetch(url);
              if(!res.ok)throw Error();
              const file=new File([await res.blob()],displayTitle(study.title)+'.pdf',{type:'application/pdf'});
              if(navigator.canShare({files:[file]})){await navigator.share({files:[file]});return;}
            }
            if(navigator.share&&location.protocol!=='file:'){await navigator.share({title:displayTitle(study.title),url});return;}
          }catch(e){if(e.name==='AbortError')return;}
          window.open(url,'_blank','noopener');
        },main);
        share.className='tg-quick-full';
      }
    }
    function openStudy(study,value='',scroll=0,returnTo=null,full=false){
      if(study.collection==='street'&&!full&&(study.questions||[]).length){
        questionView(study,value,scroll,returnTo);return;
      }
      reset(displayTitle(study.title),returnTo||(()=>menu(value,study,scroll)));
      const actions=el('div','tg-actions',dialog);
      if(study.pdf){
        const url=new URL(study.pdf, document.baseURI).href;
        makeButton(tl?'Buksan / I-print ang PDF':'Open / Print PDF',()=>window.open(url,'_blank','noopener'),actions);
        makeButton(tl?'I-download ang PDF':'Download PDF',()=>{
          const a=document.createElement('a');a.href=url;a.download=study.title+'.pdf';a.click();
        },actions);
        const local=location.protocol==='file:' || /^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\])/.test(location.hostname);
        if(local && navigator.share && navigator.canShare){
          makeButton(tl?'Ibahagi ang PDF':'Share PDF',async()=>{
            try{
              const response=await fetch(url);
              if(!response.ok)throw Error();
              const file=new File([await response.blob()],study.title+'.pdf',{type:'application/pdf'});
              if(!navigator.canShare({files:[file]}))throw Error();
              await navigator.share({files:[file],title:study.title});
            }catch(e){if(e.name!=='AbortError')window.open(url,'_blank','noopener');}
          },actions);
        }else if(!local && navigator.share){
          makeButton(tl?'Ibahagi ang PDF':'Share PDF',async()=>{
            try{await navigator.share({title:study.title,url});}
            catch(e){if(e.name!=='AbortError')window.prompt('PDF',url);}
          },actions);
        }else if(!local){
          makeButton(tl?'Kopyahin ang link':'Copy PDF link',()=>window.prompt('PDF',url),actions);
        }
      }
      if(!actions.children.length)actions.remove();
      paragraphs(study.intro,dialog);
      const reader=el('div','tg-read',dialog);
      const labelText=tl?'Mga bahagi':'Study sections';
      const nav=el('nav','',reader);nav.setAttribute('aria-label',labelText);
      const pick=el('select','',reader);pick.setAttribute('aria-label',labelText);
      const content=el('section','',reader);content.setAttribute('aria-live','polite');
      function choose(i){
        const section=study.sections[i];if(!section)return;
        Array.from(nav.children).forEach((b,j)=>{
          if(i===j)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
        });
        pick.selectedIndex=i;
        content.replaceChildren();heading(section.title,content);
        if(study.collection==='street' && /related studies|kaugnay.*pag-aaral/i.test(section.title)){
          const ids=[...new Set(section.paragraphs.flatMap(t=>t.match(/\bG\d{2}\b/gi)||[]).map(t=>t.toUpperCase()))];
          const links=el('div','tg-related-list',content);
          for(const id of ids){
            const related=studies.find(s=>s.collection==='street' && (s.id||s.title.split(/\s+/)[0]).toUpperCase()===id);
            if(!related)continue;
            const b=makeButton('',()=>openStudy(related,'',0,()=>{openStudy(study,value,scroll,returnTo,true);dialog.querySelector('nav')?.children[i]?.click();}),links);
            b.className='tg-card';
            el('span','',b,displayTitle(related.title.replace(/^G\d{2}\s*[:.\-–—]?\s*/i,'')));
            b.insertAdjacentHTML('beforeend',icon('M9 6l6 6-6 6',17));
          }
          if(!links.children.length){
            el('p','',content,tl?'Walang makaugnay na pag-aaral.':'No related studies available.');
          }
        }else paragraphs(section.paragraphs,content);
      }
      study.sections.forEach((section,i)=>{
        const b=makeButton(section.title,()=>{choose(i);dialog.scrollTop=0;},nav);
        const option=el('option','',pick,section.title);
        if(study.collection==='street'&&editorialSection(section)){b.hidden=true;b.style.display='none';option.hidden=true;option.disabled=true;}
      });
      pick.onchange=()=>choose(pick.selectedIndex);
      choose(Math.max(0,study.sections.findIndex(s=>study.collection!=='street'||!editorialSection(s))));
      if(dialog.open)dialog.querySelector('.tg-head button').focus({preventScroll:true});
    }
    window.tgOpenSupplement=hit=>{
      const item=window.TG_SUPPLEMENTARY[hit.supp];
      selectCollection(item.collection||"supplementary");
      const questionIndex=(item.question_targets||[]).findIndex(t=>t.section===hit.section&&t.line===hit.line);
      if(item.collection==='street'&&questionIndex>=0){
        questionView(item,'',0,null,questionIndex);
        if(!dialog.open)dialog.showModal();
        return;
      }
      openStudy(item,'',0,null,hit.section>=0);
      if(!dialog.open)dialog.showModal();
      dialog.scrollTop=0;
      let root=dialog;
      if(hit.section>=0){
        const nav=dialog.querySelector('nav');
        if(!nav||editorialSection(item.sections[hit.section]))return;
        nav.children[hit.section]?.click();
        root=dialog.querySelector('section');
      }
      const target=hit.line<0?root.querySelector('h2'):root.querySelectorAll(':scope > p')[hit.line];
      if(target){
        target.classList.add('search-target');
        requestAnimationFrame(()=>target.scrollIntoView({block:'center'}));
      }
    };
    function selectCollection(kind){
      activeCollection=kind;
      streetCategory=null;
      label=kind==='street'?(tl?'Pagpapatotoo sa Lansangan':'Street Witnessing'):(tl?'Mga Karagdagang Pag-aaral':'Supplementary Studies');
    }
    const home=document.createElement('section');
    home.id='tg-home';home.className='panel';
    const homeTitle=el('h1','heading',home,tl?'Gabay ng Guro':'Teachers’ Guide');
    el('p','intro',home,tl?'Pumili ng koleksiyon o maghanap ng tanong sa Biblia.':'Choose a collection or search for a Bible question.');
    const cards=el('div','tg-home-cards',home);
    const library=document.getElementById('library');
    library.before(home);
    const originalLibrary=showLibrary;
    let doctrinal=false;
    function homeView(){
      doctrinal=false;
      originalLibrary();
      library.classList.add('hidden');
      home.classList.remove('hidden');
    }
    showLibrary=function(){if(doctrinal){originalLibrary();home.classList.add('hidden');}else homeView();};
    // Original study reader is global; its internal navigation remains unchanged.
    const originalGlobalOpen=window.openStudy;
    if(typeof originalGlobalOpen==='function')window.openStudy=function(...args){home.classList.add('hidden');return originalGlobalOpen(...args);};
    const collections=[
      ['doctrinal',tl?'Doktrinal':'Doctrinal',tl?'28 pangunahing pag-aaral':'28 foundational Bible studies'],
      ['supplementary',tl?'Karagdagang Pag-aaral':'Supplementary',tl?'Mas malalim na pag-aaral':'Explore Scripture in greater depth'],
      ['street',tl?'Pagpapatotoo sa Lansangan':'Street Witnessing',tl?'Mga tanong at hamon tungkol sa Ebanghelyo':'Gospel questions and challenges']
    ];
    collections.forEach(([kind,title,desc])=>{
      const card=makeButton('',()=>{
        if(kind==='doctrinal'){doctrinal=true;home.classList.add('hidden');originalLibrary();return;}
        selectCollection(kind);menu();dialog.showModal();
      },cards);
      el('strong','',card,title);el('span','',card,desc);
    });
    const homeButton=document.getElementById('home');
    if(homeButton)homeButton.onclick=()=>{closeSearch();homeView();};
    const back=makeButton(tl?'Mga koleksiyon':'All collections',homeView,library.firstElementChild);
    back.className='nav-link';
    const styleHome=document.createElement('style');
    styleHome.textContent=`
      .tg-home-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-top:24px}
      .tg-home-cards button{white-space:normal;text-align:left;background:#fff;color:#173b56;border:1px solid #c9dce6;border-radius:16px;padding:26px;min-height:150px;box-shadow:0 5px 18px #1639560c}
      .tg-home-cards button:hover,.tg-home-cards button:focus-visible{border-color:#218981;background:#f0faf8}
      .tg-home-cards strong,.tg-home-cards span{display:block}.tg-home-cards strong{font-size:21px;margin-bottom:9px}.tg-home-cards span{font-size:15px;line-height:1.5}
      @media(min-width:1000px){main,.top-inner{max-width:1540px!important;width:calc(100% - 64px)}#tg-library{width:min(94vw,1320px)}}
      @media(max-width:700px){.tg-home-cards{grid-template-columns:1fr;gap:10px}.tg-home-cards button{min-height:90px;padding:18px}}
      #tg-home.hidden{display:none!important}
    `;
    document.head.append(styleHome);
    const syncHome=()=>{if(!document.getElementById('study').classList.contains('hidden'))home.classList.add('hidden');};
    new MutationObserver(syncHome).observe(document.getElementById('study'),{attributes:true,attributeFilter:['class']});
    const removeStart=()=>{for(const node of library.querySelectorAll('button,span,div'))if(node.children.length===0&&/^\s*(START HERE|MAGSIMULA DITO)\s*$/i.test(node.textContent))node.style.display='none';};
    new MutationObserver(removeStart).observe(library,{childList:true,subtree:true});removeStart();
    if(!library.classList.contains('hidden') && typeof studyData!=='undefined' && studyData && teachMap)homeView();
    else home.classList.add('hidden');
    button.addEventListener('click',()=>{selectCollection('supplementary');menu();dialog.showModal();});
    const directId=new URLSearchParams(location.search).get('street');
    const directStudy=studies.find(s=>s.collection==='street'&&s.id===directId);
    if(directStudy){selectCollection('street');openStudy(directStudy);if(!dialog.open)dialog.showModal();}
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
  // Collection search is independent of the main search UI.
  const tl=/\/tl(?:\/|$)/.test(location.pathname);
  const label=(en,fil)=>tl?fil:en;
  if(input)input.placeholder=label('Ask a question or search…','Magtanong o maghanap…');
  if(input)input.setAttribute('aria-label',label('Search all studies by question, topic or verse','Maghanap sa lahat ng pag-aaral ayon sa tanong, paksa o talata'));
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
    "exist exists existence real proof evidence creator creation design universe origin origins atheism atheist atheists sceptic skeptic scepticism skepticism umiiral pagiral paglikha manlilikha lumikha katibayan ebidensya ebidensiya patunay ateista ateismo sansinukob",
    "evolution evolutionary evolve evolved darwin darwinism naturalism abiogenesis macroevolution microevolution ebolusyon evolusyon darwinismo",
    "pentecost pentecostes outpouring pagbuhos",
    "suffering suffer evil pain injustice pagdurusa kasamaan sakit kawalang katarungan",
    "science scientific agham siyensya siyensiya reason reasoning katuwiran rason",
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
  let indexedCore=false,indexedSupp=null;
  function index(){
    indexedCore=typeof studyData!=='undefined'&&!!studyData&&typeof teachMap!=='undefined'&&!!teachMap;
    indexedSupp=window.TG_SUPPLEMENTARY;
    docs=[];vocabulary=new Set();
    function add(meta,text,heading=false){
      const clean=norm(text);
      if(!clean)return;
      const words=new Set(clean.split(' '));
      for(const w of words)vocabulary.add(w);
      docs.push({...meta,text,clean,words,heading});
    }
    for(const s of indexedCore?teachMap.studies:[]){
      const topic=(typeof relatedResources!=='undefined'?relatedResources?.items||[]:[]).find(r=>r.teacher_study_id===s.id)?.gtk_source_id;
      const meta={id:'m'+s.id,study:s.id,title:s.title,topic};
      (studyData[s.id]?.units||[]).forEach((u,index)=>add({...meta,index},u.text,u.kind==='heading'));
    }
    (window.TG_SUPPLEMENTARY||[]).forEach((s,supp)=>{
      const meta={id:'s'+supp,supp,title:s.collection==='street'?s.title.replace(/^G\d{2}\s*[:.\-–—]?\s*/i,''):s.title,collection:s.collection,section:-1,line:-1};
      add(meta,s.title,true);
      s.intro.forEach((t,line)=>add({...meta,line},t));
      (s.questions||[]).forEach((q,i)=>{
        const target=s.question_targets?.[i];
        if(target) add({...meta,...target},q,true);
      });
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
  function rank(raw,collection=null){
    const phrase=norm(raw);
    if(!phrase)return [];
    if(!docs||indexedSupp!==window.TG_SUPPLEMENTARY||(!indexedCore&&typeof studyData!=='undefined'&&studyData&&typeof teachMap!=='undefined'&&teachMap))index();
    const q=phrase.split(' ').map(w=>Object.hasOwn(aliases,w)?aliases[w]:w).join(' ');
    const literal=' '+phrase+' ', expanded=' '+q+' ';
    const verseAliases={juan:'john',roma:'romans',mateo:'matthew',apocalipsis:'revelation',pahayag:'revelation'};
    const verse=q.replace(/\b(juan|roma|mateo|apocalipsis|pahayag)\b/g,book=>verseAliases[book]);
    const reference=/\d\s*:\s*\d/.test(raw);
    const tokens=[...new Set(q.split(' ').filter(w=>!stop.has(w)))].slice(0,16);
    const route=q.length<220 && routes.find(([re])=>re.test(q));
    const moralDilemma=!reference && (/\b(?:lie|lies|lying|lied|deception|dishonesty|false witness|magsinungaling|pagsisinungaling|kasinungalingan|sinungaling)\b/.test(q) && /\b(?:life|lives|survival|protect|save|saving|death|danger|buhay|iligtas|ligtas|kamatayan|panganib)\b/.test(q) || /\b(?:rahab|ethical hierarchicalism|ethical hierarchalism|moral dilemmas?|corrie ten boom)\b/.test(q));
    const guide=moralDilemma?null:guideTopics.find(([test])=>test.test(q));
    const intent=guide?[guide[2]]:route?(topics[route[1].split(' ')[0]]||'').split(' '):[];
    const unrelated=/\b(keys?|wallet|phone|car|password|susi|pitaka|cellphone)\b/.test(q)&&!/\b(god|jesus|faith|diyos|hesus)\b/.test(q);
    const broad=new Set(['god','jesus','christ','diyos','hesus','cristo','lord','panginoon','bible','bibliya','hindi']);
    const terms=[...new Set([...tokens,...intent])].map(w=>{
      const variants=new Set(moralDilemma && /^(save|saving|saved|saves|iligtas|ligtas|maligtas)$/.test(w)?[]:concepts.get(w)||[]);
      if(w.length>=3 && !vocabulary.has(w) && !/^\d+$/.test(w)){
        for(const v of vocabulary){
          if(v.startsWith(w) || (w.length>=5&&v.length>=5&&typo(w,v)))variants.add(v);
          if(variants.size>=40)break;
        }
      }
      return {w,variants:[...variants],weak:broad.has(w)&&tokens.length>1,boost:intent.includes(w)};
    });
    const rows=[];
    const topicIntent=[
      [/\b(evolution|evolutionary|evolve|evolved|darwin|darwinism|abiogenesis|macroevolution|microevolution|ebolusyon|evolusyon|darwinismo|natural selection|pinagmulan ng buhay)\b/,[24,28]],
      [/\b(big bang|age of the earth|origin of life|intelligent design|creationism|creation|paglikha|manlilikha|creator)\b/,[24,28]],
      [/\b(god|diyos)\b.*\b(exist|exists|existence|real|proof|evidence|prove|totoo|umiiral|patunay|katibayan)\b|\b(may|totoo|umiiral)\b.*\b(diyos)\b/,[24,23]],
      [/\b(atheism|atheist|atheists|scepticism|skepticism|ateismo|ateista)\b/,[23,24,26]],
      [/\b(science|scientific|agham|siyensya|siyensiya)\b/,[28,24]],
      [/\b(suffering|evil|pagdurusa|kasamaan)\b/,[25,17]]
    ].find(([re])=>re.test(q));
    const source=collection===null?docs:docs.filter(d=>d.supp!==undefined&&(d.collection||"supplementary")===collection);
    for(const d of source){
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
      if(moralDilemma && /\b(?:rahab|moral dilemmas?|ethical hierarchalism|ethical hierarchicalism|principled obedience|corrie ten boom|pagsisinungaling|kasinungalingan)\b/.test(d.clean))score+=60;
      if(d.heading)score+=6;
      if(d.text.includes('?'))score+=2;
      rows.push({...d,score,exact,marks:exact&&d.text.toLowerCase().includes(raw.trim().toLowerCase())?[raw.trim()]:marks});
    }
    // Related-study suggestions are titles, not invented answer passages.
    if(topicIntent&&!reference&&!unrelated){
      for(const [i,num] of topicIntent[1].entries()){
        const sid='G'+String(num).padStart(2,'0');
        const supp=(window.TG_SUPPLEMENTARY||[]).findIndex(s=>s.id===sid||s.title.startsWith(sid+' '));
        if(supp<0)continue;
        const title=source.find(d=>d.supp===supp&&d.section===-1&&d.line===-1&&d.heading);
        if(!title)continue;
        const prior=rows.filter(r=>r.supp===supp);
        if(prior.length)for(const r of prior)r.score+=30-i*5;
        else rows.push({...title,text:title.title,score:35-i*5,exact:false,marks:[],relatedOnly:true});
      }
    }
    rows.sort((a,b)=>Number(b.exact)-Number(a.exact)||b.score-a.score||a.text.length-b.text.length);
    const best=rows.find(r=>!r.exact);
    // Keep every literal match. Limit loosely related passages per study.
    const counts=new Map();
    return rows.filter(r=>{
      if(r.exact)return true;
      if(!r.relatedOnly&&r.score<best.score*.42)return false;
      const n=(counts.get(r.id)||0)+1;
      counts.set(r.id,n);
      return n<=5;
    });
  }
  window.tgRankCollection=(raw,collection)=>{
    const seen=new Set();
    return rank(raw,collection).filter(h=>{if(seen.has(h.supp))return false;seen.add(h.supp);return true;});
  };
  if(!input||!panel||typeof openMatch!=='function')return;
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
      h.textContent=first.title+(first.supp===undefined?'':(first.collection==='street'?label(' · Street Witnessing',' · Pagpapatotoo sa Lansangan'):label(' · Supplementary',' · Karagdagan')));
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
