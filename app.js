const $=s=>document.querySelector(s);
const KEY='ghinhanh_v1',TK='ghinhanh_theme',EK='ghinhanh_end';
let data=JSON.parse(localStorage.getItem(KEY)||'[]');
let tab='todo';
const save=()=>localStorage.setItem(KEY,JSON.stringify(data));
const uid=()=>Date.now()*1000+Math.floor(Math.random()*1000);
const mk=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const btn=(cls,txt,label,fn)=>{const b=mk('button',cls,txt);b.setAttribute('aria-label',label);b.onclick=fn;return b};
const del=it=>{data=data.filter(x=>x!==it);save();render()};
const PH={todo:'Việc cần làm… rồi Enter',idea:'Ý tưởng… rồi Enter',habit:'Thói quen mới (vd: Đọc sách)… rồi Enter'};

function txt(it){
  const t=mk('div','txt',it.text);t.contentEditable='true';
  t.onblur=()=>{const v=t.textContent.trim();if(!v)data=data.filter(x=>x!==it);else it.text=v;save();render()};
  t.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();t.blur()}};
  return t;
}
function row(it){
  const li=mk('li',it.done?'done':'');
  li.append(
    btn('chk',it.done?'✓':'','Xong',()=>{it.done=!it.done;save();render()}),
    txt(it),
    btn('ico'+(it.pin?' on':''),'📌','Ghim',()=>{it.pin=!it.pin;save();render()}),
    btn('ico','⧉','Nhân bản',()=>{data.splice(data.indexOf(it)+1,0,{...it,id:uid(),done:false,pin:false});save();render()}),
    btn('ico','✕','Xóa',()=>del(it)));
  return li;
}

const dk=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function habit(h){
  h.days=h.days||[];
  const li=mk('li','hab'),top=mk('div','top'),dots=mk('div','dots');
  top.append(txt(h),btn('ico','✕','Xóa',()=>del(h)));
  let n=0;
  for(let i=29;i>=0;i--){
    const k=dk(Date.now()-i*864e5),on=h.days.includes(k);if(on)n++;
    const b=mk('button','dot'+(on?' on':'')+(i===0?' today':''));b.setAttribute('aria-label',k);
    b.onclick=()=>{h.days=on?h.days.filter(x=>x!==k):[...h.days,k];save();render()};
    dots.append(b);
  }
  let s=0,i=h.days.includes(dk(Date.now()))?0:1;
  while(h.days.includes(dk(Date.now()-i*864e5))){s++;i++}
  li.append(top,dots,mk('small','meta',n+'/30 ngày · chuỗi '+s+' 🔥'));
  return li;
}

function render(){
  $('#lists').hidden=tab==='timer';$('#timer').hidden=tab!=='timer';
  if(tab==='timer'){loop();return}
  const items=data.filter(i=>i.tab===tab);
  const L=$('#list'),D=$('#doneList');L.innerHTML='';D.innerHTML='';
  if(tab==='habit'){
    if(!items.length)L.append(mk('p','empty','Thêm thói quen đầu tiên, ví dụ: Đọc sách 📖'));
    items.sort((a,b)=>b.id-a.id).forEach(i=>L.append(habit(i)));
    $('#doneBox').style.display='none';return;
  }
  const by=(a,b)=>(!!b.pin-!!a.pin)||b.id-a.id;
  const open=items.filter(i=>!i.done).sort(by),done=items.filter(i=>i.done).sort(by);
  if(!open.length)L.append(mk('p','empty',tab==='todo'?'Trống. Gõ việc đầu tiên đi ✍️':'Chưa có ý tưởng nào 💡'));
  open.forEach(i=>L.append(row(i)));
  done.forEach(i=>D.append(row(i)));
  $('#doneBox').style.display=done.length?'':'none';
  $('#doneSum').textContent='Đã xong ('+done.length+')';
}

function add(){
  const v=$('#inp').value.trim();if(!v)return;
  data.push({id:uid(),text:v,done:false,tab,days:[]});
  save();$('#inp').value='';render();
}
$('#inp').onkeydown=e=>{if(e.key==='Enter')add()};
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{
  tab=b.dataset.tab;
  document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));
  if(PH[tab])$('#inp').placeholder=PH[tab];
  render();
});

/* ---- Giao diện ---- */
const TH=['auto','light','dark','book'],TN={auto:'Tự động',light:'Sáng',dark:'Tối',book:'Sách'};
let th=localStorage.getItem(TK)||'auto';
function applyTheme(){
  const h=document.documentElement;
  if(th==='auto')h.removeAttribute('data-theme');else h.dataset.theme=th;
  $('#th').textContent='Giao diện: '+TN[th];
  document.querySelectorAll('meta[name=theme-color]').forEach(m=>{
    m.content=th==='auto'?(m.media.includes('dark')?'#111111':'#ffffff'):getComputedStyle(h).getPropertyValue('--bg').trim();
  });
}
$('#th').onclick=()=>{th=TH[(TH.indexOf(th)+1)%TH.length];localStorage.setItem(TK,th);applyTheme();draw()};

/* ---- Đồng hồ cát 25 phút ---- */
const cv=$('#cv'),cx=cv.getContext('2d'),TOT=25*60e3;
let end=+localStorage.getItem(EK)||0,raf=0,shakeOn=false,last=0;
if(end<=Date.now())end=0;
const poly=[[60,40],[340,40],[212,280],[340,520],[60,520],[188,280]];
function draw(){
  const now=Date.now(),p=end?Math.min(1,(now-(end-TOT))/TOT):0,run=end&&p<1;
  const fg=getComputedStyle(document.body).color,sand=getComputedStyle(document.documentElement).getPropertyValue('--acc').trim()||'#e0a526';
  const path=()=>{cx.beginPath();poly.forEach(([x,y],i)=>i?cx.lineTo(x,y):cx.moveTo(x,y));cx.closePath()};
  cx.clearRect(0,0,400,560);
  cx.save();path();cx.clip();cx.fillStyle=sand;
  cx.fillRect(0,40+240*p,400,240-240*p);
  const bt=520-240*p;cx.fillRect(0,bt,400,520-bt);
  if(run&&bt-280>12)for(let k=0;k<8;k++){const y=280+((now*.18+k*(bt-280)/8)%(bt-280));cx.fillRect(197,y,6,6)}
  cx.restore();
  path();cx.lineWidth=8;cx.lineJoin='round';cx.strokeStyle=fg;cx.stroke();
  cx.fillStyle=fg;cx.fillRect(40,24,320,16);cx.fillRect(40,520,320,16);
  const left=end?Math.max(0,end-now):TOT,s=Math.ceil(left/1e3);
  $('#tm').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  $('#go').textContent=end?'Dừng':'Bắt đầu 25 phút';
}
function loop(){cancelAnimationFrame(raf);const f=()=>{draw();if(end&&tab==='timer')raf=requestAnimationFrame(f)};f()}
function start(){end=Date.now()+TOT;localStorage.setItem(EK,end);loop()}
function stop(){end=0;localStorage.removeItem(EK);draw()}
function finish(){
  stop();
  try{const a=new AudioContext(),o=a.createOscillator();o.connect(a.destination);o.frequency.value=880;o.start();o.stop(a.currentTime+.6)}catch{}
  if('Notification' in window&&Notification.permission==='granted')
    navigator.serviceWorker.ready.then(r=>r.showNotification('Hết 25 phút ⏳',{body:'Nghỉ chút nhé!',icon:'icons/icon-192.png'})).catch(()=>{});
}
setInterval(()=>{if(end&&Date.now()>=end)finish()},500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&end&&Date.now()>=end)finish();else if(tab==='timer')loop()});
async function enableShake(){
  if(shakeOn)return;
  try{
    if(window.DeviceMotionEvent&&DeviceMotionEvent.requestPermission&&await DeviceMotionEvent.requestPermission()!=='granted')return;
    addEventListener('devicemotion',e=>{
      const a=e.accelerationIncludingGravity;if(!a)return;
      if(Math.abs(Math.hypot(a.x,a.y,a.z)-9.8)>18&&Date.now()-last>1500&&!end&&tab==='timer'){last=Date.now();start()}
    });
    shakeOn=true;
  }catch{}
}
$('#go').onclick=()=>{
  if(end){stop();return}
  start();enableShake();
  if('Notification' in window&&Notification.permission==='default')Notification.requestPermission();
};

/* ---- Sao lưu ---- */
$('#exp').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download='ghinhanh-'+new Date().toISOString().slice(0,10)+'.json';a.click();
};
$('#imp').onchange=e=>{
  const f=e.target.files[0];if(!f)return;
  const r=new FileReader();
  r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d))throw 0;data=d;save();render()}catch{alert('File không hợp lệ')}};
  r.readAsText(f);
};

if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
applyTheme();render();
