/* End Time Bible Studies: pull-to-refresh for installed iOS web apps.
   No external dependencies, no persistent state, no gesture hijacking. */
(()=>{
'use strict';
if(window.__etbsPullRefreshInitialized)return;
window.__etbsPullRefreshInitialized=true;
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent) ||
 (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const installed=window.navigator.standalone===true||
 (window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches);
if(!ios||!installed||!('ontouchstart' in window))return;
const tl=document.documentElement.lang.toLowerCase().startsWith('tl');
const threshold=95;
let startY=0,startX=0,distance=0,tracking=false,dirty=false,reloading=false;
const excluded='input,textarea,select,[contenteditable],[contenteditable="true"],video,canvas,[role="slider"],[role="dialog"],dialog[open]';
const indicator=document.createElement('div');
indicator.id='etbs-pull-refresh';
indicator.setAttribute('role','status');
indicator.setAttribute('aria-live','polite');
indicator.style.cssText='position:fixed;z-index:2147483600;left:50%;top:0;transform:translate(-50%,-120%);pointer-events:none;display:flex;align-items:center;gap:9px;padding:10px 17px;border-radius:0 0 18px 18px;background:#e5f4ff;color:#164c71;box-shadow:0 6px 22px #0b385633;font:600 14px system-ui,-apple-system,sans-serif;transition:transform .15s ease;max-width:90vw';
indicator.innerHTML='<span aria-hidden="true" style="font-size:22px">↻</span><span></span>';
const label=indicator.lastElementChild;
function mount(){if(!indicator.isConnected&&document.body)document.body.append(indicator)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
else mount();
function show(text,amount){
 mount();label.textContent=text;
 indicator.style.transform='translate(-50%, '+Math.min(0,-120+amount*1.4)+'%)';
}
function hide(){indicator.style.transform='translate(-50%,-120%)'}
function atTop(){return (window.scrollY||document.documentElement.scrollTop||0)<=2}
function hasScrollableParent(node){
 for(let el=node&&node.parentElement;el&&el!==document.body;el=el.parentElement){
  const css=getComputedStyle(el);
  if(/auto|scroll/.test(css.overflowY)&&el.scrollHeight>el.clientHeight+3&&el.scrollTop>2)return true;
 }return false;
}
document.addEventListener('input',e=>{
 if(e.target&&e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]')&&!e.target.closest('[data-refresh-readonly]'))dirty=true;
},true);
document.addEventListener('change',e=>{
 if(e.target&&e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]')&&!e.target.closest('[data-refresh-readonly]'))dirty=true;
},true);
document.addEventListener('submit',()=>{dirty=false},true);
window.addEventListener('touchstart',e=>{
 tracking=false;distance=0;
 if(reloading||e.touches.length!==1||!atTop())return;
 const el=e.target;
 if(el&&el.closest&&(el.closest(excluded)||hasScrollableParent(el)))return;
 const active=document.activeElement;
 if(active&&active.matches&&active.matches(excluded))return;
 startY=e.touches[0].clientY;startX=e.touches[0].clientX;
 tracking=startY>20;
},{passive:true});
window.addEventListener('touchmove',e=>{
 if(!tracking||e.touches.length!==1)return;
 const dy=e.touches[0].clientY-startY,dx=e.touches[0].clientX-startX;
 if(!atTop()||Math.abs(dx)>Math.max(30,dy*.6)||dy<0){tracking=false;hide();return}
 distance=Math.max(0,dy);
 if(distance>12)show(distance>=threshold?(tl?'Bitawan para i-refresh':'Release to refresh'):(tl?'Hilahin para i-refresh':'Pull to refresh'),Math.min(distance,threshold));
},{passive:true});
window.addEventListener('touchend',()=>{
 if(!tracking){hide();return}
 tracking=false;
 if(distance<threshold){hide();return}
 if(dirty){
  show(tl?'May mga hindi pa nai-save na pagbabago':'Unsaved changes — refresh cancelled',threshold);
  setTimeout(hide,1900);return;
 }
 reloading=true;show(tl?'Nagre-refresh…':'Refreshing…',threshold);
 setTimeout(()=>location.reload(),120);
},{passive:true});
window.addEventListener('touchcancel',()=>{tracking=false;hide()},{passive:true});
})();
