// Data planet
const planets = [
  {name:'Merkurius', color:'#bdbdbd', size:4, dist:60, period:0.24, info:'Planet kecil berbatu, paling dekat dengan Matahari.'},
  {name:'Venus', color:'#e6c27a', size:7, dist:90, period:0.62, info:'Atmosfer tebal dan permukaan panas.'},
  {name:'Bumi', color:'#4b9cd3', size:8, dist:130, period:1, info:'Planet tempat tinggal kita, memiliki bulan.'},
  {name:'Mars', color:'#c1440e', size:6, dist:170, period:1.88, info:'Planet merah, permukaan berdebu.'},
  {name:'Yupiter', color:'#d9a96c', size:14, dist:230, period:11.86, info:'Planet gas raksasa, banyak bulan.'},
  {name:'Saturnus', color:'#f4e3b2', size:12, dist:290, period:29.45, info:'Berbentuk cincin indah.'},
  {name:'Uranus', color:'#7fd3e6', size:10, dist:340, period:84, info:'Planet es dengan rotasi miring.'},
  {name:'Neptunus', color:'#3b6bd6', size:10, dist:390, period:164.8, info:'Planet biru jauh dari Matahari.'}
];

const canvas = document.getElementById('space');
const ctx = canvas.getContext('2d');
const tooltip = document.getElementById('tooltip');
const listEl = document.getElementById('list');
let W=0, H=0, cx=0, cy=0;
let running=true, speed=1;
let start=performance.now();

function resize(){
  W = canvas.width = canvas.clientWidth = canvas.parentElement.clientWidth;
  H = canvas.height = canvas.parentElement.clientHeight;
  cx = W/2; cy = H/2;
}
window.addEventListener('resize', debounce(resize, 120));
resize();

// Sidebar list
planets.forEach((p,i)=>{
  const row = document.createElement('div'); row.className='planet-item';
  row.innerHTML = `<div class='planet-dot' style='background:${p.color};width:12px;height:12px'></div><div><strong>${p.name}</strong></div>`;
  row.addEventListener('click', ()=>showDetails(i));
  listEl.appendChild(row);
});
function showDetails(i){
  const p=planets[i];
  const panel=document.getElementById('infoPanel');
  panel.innerHTML = `<strong>${p.name}</strong><p class='muted'>${p.info}</p><p>Ukuran: ${p.size}px — Periode: ${p.period} tahun</p>`+panel.innerHTML;
}

// Animasi
function draw(now){
  if(!running){ requestAnimationFrame(draw); return; }
  const t=((now-start)/1000)*speed;
  ctx.clearRect(0,0,W,H);
  drawStars();
  // Matahari
  const sunR=24;
  const grd=ctx.createRadialGradient(cx,cy,4,cx,cy,sunR*3);
  grd.addColorStop(0,'#fff8cc'); grd.addColorStop(0.2,'#ffd166'); grd.addColorStop(1,'rgba(255,209,102,0)');
  ctx.beginPath(); ctx.fillStyle=grd; ctx.arc(cx,cy,sunR*3,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.fillStyle='#ffd166'; ctx.arc(cx,cy,sunR,0,Math.PI*2); ctx.fill();
  // Planet
  planets.forEach(p=>{
    const ang=t*(1/p.period)*Math.PI*2*0.6;
    const x=cx+Math.cos(ang)*p.dist, y=cy+Math.sin(ang)*p.dist*0.9;
    ctx.beginPath(); ctx.strokeStyle='rgba(255,255,255,0.05)'; ctx.ellipse(cx,cy,p.dist,p.dist*0.9,0,0,Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.fillStyle=p.color; ctx.arc(x,y,p.size,0,Math.PI*2); ctx.fill();
    p._pos={x,y,r:p.size};
  });
  requestAnimationFrame(draw);
}
// Bintang
let stars=null;
function genStars(){
  const count=Math.floor((W*H)/12000);
  stars=[]; for(let i=0;i<count;i++) stars.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.8,o:0.3+Math.random()*0.7});
}
function drawStars(){
  if(!stars) genStars();
  for(const s of stars){ ctx.beginPath(); ctx.fillStyle=`rgba(255,255,255,${s.o*0.6})`; ctx.arc(s.x,s.y,s.r,0,Math.PI*2); ctx.fill(); }
}
// Tooltip
canvas.addEventListener('mousemove',e=>{
  const rect=canvas.getBoundingClientRect(), mx=e.clientX-rect.left, my=e.clientY-rect.top;
  let found=false;
  for(const p of planets){
    if(!p._pos) continue;
    if(Math.hypot(mx-p._pos.x,my-p._pos.y)<p._pos.r+6){ showTooltip(p.name,e.clientX,e.clientY); found=true; break; }
  }
  if(!found) hideTooltip();
});
canvas.addEventListener('click',e=>{
  const rect=canvas.getBoundingClientRect(), mx=e.clientX-rect.left, my=e.clientY-rect.top;
  for(let i=0;i<planets.length;i++){ const p=planets[i];
    if(Math.hypot(mx-p._pos.x,my-p._pos.y)<p._pos.r+4){ showDetails(i); return; }
  }
});
function showTooltip(text,x,y){ tooltip.style.display='block'; tooltip.textContent=text; tooltip.style.left=(x-8)+'px'; tooltip.style.top=(y-18)+'px'; }
function hideTooltip(){ tooltip.style.display='none'; }
// Kontrol
document.getElementById('playBtn').addEventListener('click',()=>{ running=!running; document.getElementById('playBtn').textContent=running?'Pause':'Play'; if(running) start=performance.now(); });
document.getElementById('speed').addEventListener('input',e=>{ speed=parseFloat(e.target.value); document.getElementById('speedVal').textContent=speed.toFixed(2)+'×'; });
document.getElementById('reset').addEventListener('click',()=>{ speed=1; document.getElementById('speed').value='1'; document.getElementById('speedVal').textContent='1×'; });
window.addEventListener('keydown',e=>{ if(e.code==='Space'){ e.preventDefault(); running=!running; document.getElementById('playBtn').textContent=running?'Pause':'Play'; if(running) start=performance.now(); } });
// Util
function debounce(fn,ms){let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms);}}
genStars(); requestAnimationFrame(draw);
const ro=new ResizeObserver(()=>{ resize(); genStars(); }); ro.observe(canvas.parentElement);
(function fitCanvas(){const el=canvas; function setSize(){el.style.width='100%'; el.style.height='100%'; resize();} setSize(); window.addEventListener('load',setSize);})();
