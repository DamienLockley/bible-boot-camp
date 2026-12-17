/* Creation video library. All series use the same accessible, on-page player. */
(()=>{
'use strict';
const series={
 "1":[
 ["1a","Importance of Genesis","Part 1A"],
 ["1b","Worldviews","Part 1B"],
 ["1c","Science vs Religion","Part 1C"],
 ["1di","Criteria 1 — Predictions","Part 1D-i"],
 ["1dii","Criteria 2 — Laws of Nature","Part 1D-ii"],
 ["1diii","Criteria 3 — Information Theory and the Origin of Life","Part 1D-iii"],
 ["1div","Criteria 4 — Intelligent Design","Part 1D-iv"]
 ],
 "2":[
 ["2a","Why Changes over Time Are Not Evolution","Part 2A"],
 ["2b","Genetics, Mutations and Who Was Cain’s Wife?","Part 2B"],
 ["2c","Genetics and Natural Selection","Part 2C"],
 ["2d","Speciation and the Created Kinds","Part 2D"],
 ["2e","Similarities in Organisms and the Creation of Mankind","Part 2E"]
 ],
 "3":[
 ["3a","A History","Part A"],
 ["3b","The Creation — Days 1–4","Part B"],
 ["3ci","The Day-Age Theory","Part C-i"],
 ["3cii","The Classical Gap Theory (CGT)","Part C-ii"],
 ["3ciii","The Soft Gap Theory (SGT)","Part C-iii"]
 ]
};
const grid=document.getElementById('creationVideoGrid');
const viewer=document.getElementById('creationVideoViewer');
const video=document.getElementById('creationVideoPlayer');
const track=document.getElementById('creationVideoTrack');
const heading=document.getElementById('creationVideoTitle');
const close=document.getElementById('creationVideoClose');
if(!grid||!viewer||!video||!track||!heading||!close)return;
const isTl=document.documentElement.lang==='tl', sources=window.CREATION_VIDEO_SOURCES||{};
const items=series[grid.dataset.series]||[];
function mediaURL(text) {
 try {
  const url=new URL(text,location.href);
  if(!/^https?:$/.test(url.protocol))return '';
  if(/(^|\.)dropbox\.com$/.test(url.hostname)){url.searchParams.delete('dl');url.searchParams.delete('st');url.searchParams.set('raw','1')}
  return url.href;
 }catch{return ''}
}
let activeButton=null;
const status=document.createElement('p');
status.className='video-playback-status';
status.setAttribute('role','status');
status.style.cssText='font-size:.9rem;color:#e9f7ff;margin:10px 0 0';
video.insertAdjacentElement('afterend',status);
function stop(){
 video.pause();
 video.removeAttribute('src');
 track.removeAttribute('src');
 if(track.track)track.track.mode='disabled';
 video.load();
 viewer.hidden=true;
 status.textContent='';
 if(activeButton){activeButton.focus();activeButton=null}
}
items.forEach(([id,name,part])=>{
 const data=sources[id]||{}, valid=!!mediaURL(data.mp4);
 const button=document.createElement('button');
 button.type='button';
 button.className='video-choice';
 button.disabled=!valid;
 button.setAttribute('aria-label',(isTl?'Panoorin: ':'Play: ')+name);
 const ico=document.createElement('span');ico.className='video-play-icon';ico.setAttribute('aria-hidden','true');ico.textContent='▶';
 const info=document.createElement('span');
 const label=document.createElement('span');label.className='video-label';label.textContent=name;
 const small=document.createElement('span');small.className='video-part';
 small.textContent=part+' · '+(valid?(isTl?'Panoorin':'Watch video'):(isTl?'Inihahanda ang video':'Video being prepared'));
 const photo=document.createElement('img');
 photo.className='creation-video-thumb';
 photo.src='/creation/assets/video-thumbnails/'+id+'.jpg?v=clean2';
 photo.alt='';
 photo.loading='lazy';
 photo.addEventListener('error',()=>{photo.remove();button.classList.remove('has-video-thumb')});
 photo.addEventListener('load',()=>button.classList.add('has-video-thumb'));
 button.append(photo);
 info.append(label,small);button.append(ico,info);
 button.addEventListener('click',()=>{
  const url=mediaURL(data.mp4);if(!url)return;
  video.pause();video.removeAttribute('src');track.removeAttribute('src');video.load();
  activeButton=button;
  heading.textContent=name;
  video.src=url;
  if(data.vtt){track.src=data.vtt;track.default=true;if(track.track)track.track.mode='showing'}
  viewer.hidden=false;
  status.textContent='';
  viewer.scrollIntoView({behavior:'smooth',block:'start'});
  video.load();
  video.play().catch(()=>{});
 });
 grid.append(button)
});
video.addEventListener('error',()=>{status.textContent=isTl?'Hindi ma-play ang video. Pakisubukan muli.':'Unable to play this video. Please try again.'});
close.addEventListener('click',stop);
})();