const $ = selector => document.querySelector(selector);
const icons = {
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 heart:'M12 21 4 13C-3 6 6 -1 12 6 18 -1 27 6 20 13Z',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 full:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
 left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
 shuffle:'M3 6h3C11 6 13 18 18 18h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
 dice:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3M8 8h.3M16 16h.3M12 12h.3M8 16h.3M16 8h.3',
 close:'M5 5l14 14M5 19 19 5'
};
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',
 '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[el.dataset.icon]+'"/></svg>'));

const presets = [
 ['Velvet Tide','100b39 4636ec b064ff ff7197 ffe3ad',32,65,24],
 ['Solar Flare','530d25 e63716 ff792d ffc558 fff4cb',145,43,30],
 ['Glacier','031440 014ccf 37b9ff 91f9f5 eaffff',16,78,21],
 ['Wild Moss','052f29 328052 a4ca59 e4ef99 fffedd',211,58,29],
 ['Rosewater','591840 c52e70 ff8198 ffc8bd fff0db',116,73,22],
 ['After Hours','070720 2c126e 6231dc 9577fc fdc2ff',344,48,32],
 ['Lagoon','002348 06566a 06adaa 9afabb fffeca',60,89,27],
 ['Ember','240a26 941044 fb4934 ff9832 fff3bc',247,32,34],
 ['Moonstone','090e18 3e4854 8892a3 c9d0d4 ffffea',160,83,26]
].map(([name,p,rotation,flow,grain],id)=>({id,name,colors:p.split(' ').map(c=>'#'+c),rotation,flow,grain}));

// Sample a warped ribbon field through a smooth, five-stop color ramp.
function render(canvas,d,w,h){
 canvas.width=w; canvas.height=h;
 const ctx=canvas.getContext('2d'), pixels=ctx.createImageData(w,h), data=pixels.data;
 const rgb=d.colors.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
 const ramp=new Float32Array(4096*3);
 for(let i=0;i<4096;i++){
   const k=i>>10,t=(i%1024)/1024,s=t*t*(3-2*t);
   for(let j=0;j<3;j++) ramp[3*i+j]=rgb[k][j]*(1-s)+rgb[k+1][j]*s;
 }
 const a=d.rotation*Math.PI/180, co=Math.cos(a),si=Math.sin(a), f=d.flow/100;
 let seed=18271,offset=0;
 for(let y=0;y<h;y++){
  const v=y/h-.5;
  for(let x=0;x<w;x++){
   const u=(x/w-.5)*1.4, X=u*co-v*si,Y=u*si+v*co;
   const bend=f*(.32*Math.sin(4.7*X+.9+Y*2.5)+.14*Math.sin(6*Y-2*X));
   const z=Y+bend+.06;
   const crest=Math.exp(-Math.abs(z)*5);
   const wave=.16+.14*Math.sin(5*X-4*Y)+.11*Math.cos(10*z)+
     .71*crest+.56*Math.exp(-Math.abs(z+.59-.13*Math.sin(6*X))*7)+
     .44*Math.exp(-Math.abs(z-.51+.14*Math.cos(4*X))*8);
   const idx=3*Math.min(4095,Math.max(0,wave*4095|0));
   seed=(Math.imul(1664525,seed)+1013904223)>>>0;
   const noise=((seed>>>16)/65535-.5)*d.grain*1.4;
   for(let j=0;j<3;j++)data[offset++]=ramp[idx+j]+noise;
   data[offset++]=255;
  }
 }
 ctx.putImageData(pixels,0,0);
}
let favorites=[],viewSaved=false,current,original,timer,frame;
try{favorites=JSON.parse(localStorage.getItem('forma-v1')||'[]')}catch{}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function toast(message){
 $('#toast').textContent=message;clearTimeout(timer);
 timer=setTimeout(()=>$('#toast').textContent='',2200);
}
function refresh(){
 cancelAnimationFrame(frame);
 frame=requestAnimationFrame(()=>{
   const box=$('#art'), w=Math.min(1600,Math.round(box.clientWidth*devicePixelRatio));
   render($('#preview'),current,w,Math.min(1800,Math.round(w*box.clientHeight/box.clientWidth)));
 });
 $('#save').setAttribute('aria-pressed',favorites.some(d=>same(current,d)));
 $('#save').ariaLabel=$('#save').ariaPressed==='true'?'Remove saved design':'Save design';
 document.querySelectorAll('.tile').forEach((el,i)=>el.setAttribute('aria-pressed',same(current,collection()[i])));
}
function loadDesign(d,remember=true){
 if(remember)original=d;
 current=structuredClone(d);
 $('h1').textContent=d.name;
 $('#number').textContent='PRESET '+String(d.id+1).padStart(2,'0')+' / 09';
 d.colors.forEach((c,i)=>$('#c'+i).value=c);
 settings.forEach(([key,,max])=>{
   const input=$('#'+key);
   input.value=d[key];
   updateSlider(input,max);
 });
 refresh();
}
const settings=[['rotation','Rotation',360],['flow','Flow',100],['grain','Grain',100]];
function updateSlider(input,max){
 input.style.setProperty('--v',100*input.value/max+'%');
 $('#'+input.id+'Value').textContent=input.value+(max===360?'°':'%');
}
settings.forEach(([key,title,max])=>{
 $('#controls').insertAdjacentHTML('beforeend','<div><div class="row"><label for="'+key+'">'+title+'</label><output id="'+key+'Value" for="'+key+'"></output></div><input type="range" id="'+key+'" max="'+max+'"></div>');
 $('#'+key).oninput=e=>{
   current[key]=+e.target.value;updateSlider(e.target,max);refresh();
 };
});
presets[0].colors.forEach((_,i)=>{
 const input=document.createElement('input');
 input.type='color'; input.id='c'+i; input.ariaLabel='Palette color '+(i+1);
 input.oninput=()=>{current.colors[i]=input.value;refresh()};
 $('#colors').append(input);
});
const collection=()=>viewSaved?favorites:presets;
function gallery(saved){
 viewSaved=saved;
 $('#saved').classList.toggle('active',saved);
 $('#studio').classList.toggle('active',!saved);
 $('#heading').textContent=saved?'Saved designs':'Explore presets';
 const list=$('#list');
 list.replaceChildren();
 if(!collection().length)list.innerHTML='<p>Tap the heart on a design to save it in this browser.</p>';
 collection().forEach((d,i)=>{
   const tile=document.createElement('button'),thumb=document.createElement('canvas');
   tile.className='tile';tile.append(thumb,d.name);
   render(thumb,d,360,230);
   tile.onclick=()=>{loadDesign(d);if(innerWidth<=790)$('#art').scrollIntoView({block:'center'})};
   list.append(tile);
 });
 list.scrollLeft=0;
 paging();refresh();
}
function paging(){
 const l=$('#list');
 $('#back').disabled=l.scrollLeft<2;
 $('#forward').disabled=l.scrollLeft+l.clientWidth>=l.scrollWidth-2;
}
$('#list').onscroll=paging;
for(const [id,dir] of [['back',-1],['forward',1]]){
 $('#'+id).onclick=()=>$('#list').scrollBy({left:dir*$('#list').clientWidth*.8,behavior:'smooth'});
}
function step(dir){
 const source=collection().length?collection():presets;
 let i=source.indexOf(original);
 if(i<0)i=dir>0?-1:0;
 const index=(i+dir+source.length)%source.length;
 loadDesign(source[index]);
 document.querySelectorAll('.tile')[index]?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});
}
$('#next').onclick=()=>step(1);
$('#prev').onclick=()=>step(-1);
$('#reset').onclick=()=>loadDesign(original);
$('#mix').onclick=()=>{
 const colors=current.colors.slice();
 for(let i=4;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [colors[i],colors[j]]=[colors[j],colors[i]];
 }
 loadDesign({...current,colors},false);
};
$('#random').onclick=()=>{
 const d=presets[Math.floor(Math.random()*presets.length)];
 original=d;
 loadDesign({...d,rotation:Math.floor(Math.random()*360),flow:Math.floor(Math.random()*101),grain:Math.floor(Math.random()*46)},false);
};
$('#save').onclick=()=>{
 const exists=favorites.some(d=>same(d,current));
 const next=exists?favorites.filter(d=>!same(d,current)):[structuredClone(current),...favorites];
 try{localStorage.setItem('forma-v1',JSON.stringify(next))}catch{return toast('Browser storage unavailable')}
 favorites=next;
 toast(exists?'Removed from saved':'Saved in this browser');
 if(viewSaved)gallery(true);else refresh();
};
$('#saved').onclick=()=>{gallery(true);$('#gallery').scrollIntoView({behavior:'smooth'})};
$('#studio').onclick=()=>{gallery(false);window.scrollTo({top:0,behavior:'smooth'})};
function expand(){
 const active=$('#art').classList.toggle('expanded');
 document.body.style.overflow=active?'hidden':'';
 $('#full').ariaLabel=active?'Exit expanded view':'Expand preview';
}
$('#full').onclick=expand;
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#art').classList.contains('expanded'))expand();
});
$('#export').onclick=()=>$('dialog').showModal();
$('#download').onclick=()=>{
 const w=+$('#size').value,h=w===1080?1920:w===2048?w:w*9/16;
 const canvas=document.createElement('canvas'), design=structuredClone(current);
 $('dialog').close();toast('Rendering PNG…');
 setTimeout(()=>{
  render(canvas,design,w,h);
  canvas.toBlob(blob=>{
   if(!blob)return toast('Could not create PNG');
   const link=document.createElement('a');
   link.href=URL.createObjectURL(blob);
   link.download='Forma-'+design.name.replace(' ','-')+'-'+w+'.png';
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
   toast('PNG ready');
  });
 },60);
};
loadDesign(presets[0]);gallery(false);
new ResizeObserver(()=>{refresh();paging()}).observe($('#art'));
