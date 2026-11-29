const canvas = document.querySelector('#arena');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height, FLOOR = 505;
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const keys = new Set();
const colors = { gold: '#efb95f', teal: '#65d6c4', ink: '#15232a', cream: '#f6e8c5' };
let audio;
let mode = shot === 'start' ? 'title' : shot === 'end' ? 'end' : 'fight';
let round = shot === 'end' ? 3 : 2;
let clock = 41;
let shake = 0;
let flash = 0;
let winner = shot === 'end' ? 0 : -1;
const scores = shot === 'end' ? [2, 1] : shot === 'play' || shot === 'range' ? [1, 1] : [0, 0];
const fighters = [
  { name: 'MARROW', title: 'THE CLOCKSMITH', x: 350, y: FLOOR, vx: 0, vy: 0, hp: shot === 'end' ? 0 : shot === 'start' ? 100 : 76, max: 100, face: 1, color: colors.gold, accent: '#a84f38', guard: false, stun: 0, attack: null, cooldown: 0, wins: scores[0], hit: false, step: 0 },
  { name: 'VESPER', title: 'THE STARKEEPER', x: 770, y: FLOOR, vx: 0, vy: 0, hp: shot === 'end' || shot === 'start' ? 100 : 54, max: 100, face: -1, color: colors.teal, accent: '#557fb2', guard: false, stun: 0, attack: null, cooldown: 0, wins: scores[1], hit: false, step: 0 },
];
if (shot === 'play' || shot === 'range') { fighters[0].attack = { kind: shot === 'range' ? 'arc' : 'jab', age: 5, hit: false }; fighters[1].guard = shot === 'range'; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function beep(freq = 180, duration = .07, type = 'triangle') { try { audio ??= new AudioContext(); const osc = audio.createOscillator(), gain = audio.createGain(); osc.type = type; osc.frequency.value = freq; gain.gain.setValueAtTime(.045, audio.currentTime); gain.gain.exponentialRampToValueAtTime(.001, audio.currentTime + duration); osc.connect(gain).connect(audio.destination); osc.start(); osc.stop(audio.currentTime + duration); } catch {} }
function resetRound() { for (const f of fighters) { f.hp = 100; f.x = f === fighters[0] ? 350 : 770; f.y = FLOOR; f.vx = f.vy = 0; f.attack = null; f.hit = false; f.stun = f.cooldown = 0; } clock = 60; mode = 'fight'; winner = -1; round++; }
function strike(f, kind) { if (mode !== 'fight' || f.cooldown > 0 || f.attack || f.stun > 0) return; f.attack = { kind, age: 0, hit: false }; f.cooldown = kind === 'jab' ? 34 : 58; beep(kind === 'jab' ? 290 : 145, .08); }
function step() {
  if (mode !== 'fight') return;
  clock -= 1 / 60;
  if (clock <= 0) { winner = fighters[0].hp === fighters[1].hp ? -1 : fighters[0].hp > fighters[1].hp ? 0 : 1; endRound(); return; }
  for (let i = 0; i < 2; i++) {
    const f = fighters[i], left = i === 0 ? 'KeyA' : 'ArrowLeft', right = i === 0 ? 'KeyD' : 'ArrowRight', jump = i === 0 ? 'KeyW' : 'ArrowUp';
    f.face = f.x < fighters[1 - i].x ? 1 : -1; f.guard = keys.has(i === 0 ? 'KeyS' : 'ArrowDown');
    if (f.stun > 0) f.stun--;
    if (f.cooldown > 0) f.cooldown--;
    if (f.stun === 0) { const move = (keys.has(right) ? 1 : 0) - (keys.has(left) ? 1 : 0); f.vx = move * (f.guard ? 1.1 : 3.2); f.step += Math.abs(move) * .12; if (keys.has(jump) && f.y >= FLOOR) { f.vy = -10.5; beep(410, .08); } }
    f.x = clamp(f.x + f.vx, 90, W - 90); f.y += f.vy; f.vy = Math.min(12, f.vy + .48); if (f.y > FLOOR) { f.y = FLOOR; f.vy = 0; }
    if (f.attack) { const a = f.attack; a.age++; const reach = a.kind === 'jab' ? 104 : 176; const active = a.kind === 'jab' ? a.age >= 5 && a.age <= 10 : a.age >= 11 && a.age <= 19; const target = fighters[1 - i]; const gap = Math.abs(target.x - f.x); if (active && !a.hit && gap < reach && Math.abs(target.y - f.y) < 100) { a.hit = true; const blocked = target.guard; target.hp = Math.max(0, target.hp - (blocked ? 3 : a.kind === 'jab' ? 10 : 17)); target.stun = blocked ? 5 : 15; target.vx = f.face * (blocked ? 1.5 : 5.5); shake = blocked ? 3 : 9; flash = 8; beep(blocked ? 110 : 85, .12, 'sawtooth'); if (!blocked) target.hit = true; if (target.hp <= 0) { winner = i; endRound(); return; } } if (a.age > (a.kind === 'jab' ? 29 : 43)) f.attack = null; }
  }
  if (shake > 0) shake--; if (flash > 0) flash--;
}
function endRound() { if (mode !== 'fight') return; mode = 'roundEnd'; if (winner >= 0) fighters[winner].wins++; setTimeout(() => { if (mode !== 'roundEnd') return; if (fighters.some(f => f.wins >= 2)) mode = 'end'; else { mode = 'between'; } }, 950); }
function sky() { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#151d28'); g.addColorStop(.62, '#32434a'); g.addColorStop(1, '#181e20'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#f1cc83'; ctx.globalAlpha = .16; ctx.beginPath(); ctx.arc(560, 184, 93, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; for (let i = 0; i < 44; i++) { const x = (i * 173 + 29) % W, y = (i * 79 + 21) % 290; ctx.fillStyle = i % 3 ? '#c9d1ba' : '#f0c775'; ctx.globalAlpha = .25 + (i % 4) * .1; ctx.fillRect(x, y, i % 5 === 0 ? 3 : 2, 2); } ctx.globalAlpha = 1;
  ctx.fillStyle = '#222c30'; ctx.beginPath(); ctx.moveTo(0, 390); for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 390 - ((x * 7) % 52)); ctx.lineTo(W, 460); ctx.lineTo(0, 460); ctx.fill(); for (let x = 60; x < W; x += 180) { ctx.fillStyle = '#d98b53'; ctx.globalAlpha = .7; ctx.fillRect(x, 414, 31, 36); ctx.fillStyle = '#f8c777'; ctx.fillRect(x + 7, 421, 5, 8); ctx.fillRect(x + 18, 421, 5, 8); } ctx.globalAlpha = 1;
  ctx.fillStyle = '#4a4033'; ctx.fillRect(0, FLOOR, W, H - FLOOR); ctx.fillStyle = '#c39b5c'; ctx.fillRect(0, FLOOR, W, 5); ctx.strokeStyle = '#716047'; ctx.lineWidth = 2; for (let x = 0; x < W; x += 70) { ctx.beginPath(); ctx.moveTo(x, FLOOR + 7); ctx.lineTo(x + 46, H); ctx.stroke(); } ctx.fillStyle = '#131a1c'; ctx.fillRect(0, H - 42, W, 42); ctx.fillStyle = '#c59d5d'; ctx.font = '12px monospace'; ctx.textAlign = 'center'; ctx.fillText('✦    OBSERVATORY FLOOR  /  THE LAST BELL    ✦', W / 2, H - 16); }
function fighter(f, index) { const bob = f.y === FLOOR ? Math.sin(f.step) * 2 : 0, x = f.x, y = f.y + bob; ctx.save(); ctx.translate(x, y); ctx.scale(f.face, 1); ctx.globalAlpha = .25; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(0, 0, 34, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  if (f.guard) { ctx.strokeStyle = f.color; ctx.globalAlpha = .5; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(2, -76, 50, -1.1, 1.1); ctx.stroke(); ctx.globalAlpha = 1; }
  ctx.fillStyle = f.accent; ctx.beginPath(); ctx.moveTo(-21, -24); ctx.lineTo(-34, 0); ctx.lineTo(4, -5); ctx.lineTo(19, -52); ctx.closePath(); ctx.fill();
  ctx.fillStyle = f.color; ctx.beginPath(); ctx.roundRect(-18, -76, 38, 47, 12); ctx.fill(); ctx.fillStyle = '#d6b88a'; ctx.beginPath(); ctx.arc(1, -94, 18, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = index ? '#172932' : '#34221a'; ctx.beginPath(); ctx.arc(1, -98, 19, Math.PI, 0); ctx.fill(); ctx.fillRect(-17, -99, 37, 5); ctx.fillStyle = '#f4e6c9'; ctx.fillRect(7, -96, 5, 3);
  ctx.strokeStyle = '#d6b88a'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-12, -66); ctx.lineTo(-25, -40); ctx.moveTo(12, -65); ctx.lineTo(26, -48); ctx.stroke(); ctx.strokeStyle = f.color; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-10, -31); ctx.lineTo(-12, -5); ctx.moveTo(9, -31); ctx.lineTo(20, -5); ctx.stroke(); ctx.strokeStyle = '#25292a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-20, -5); ctx.lineTo(-5, -4); ctx.moveTo(14, -5); ctx.lineTo(29, -4); ctx.stroke();
  if (f.attack) { const a = f.attack, reach = a.kind === 'jab' ? 79 : 137; const active = a.kind === 'jab' ? a.age >= 4 && a.age <= 13 : a.age >= 8 && a.age <= 23; ctx.strokeStyle = active ? '#fff0bc' : f.color; ctx.lineWidth = a.kind === 'jab' ? 12 : 7; ctx.globalAlpha = active ? .95 : .65; ctx.beginPath(); if (a.kind === 'jab') { ctx.moveTo(12, -57); ctx.lineTo(reach, -54); } else { ctx.arc(12, -60, reach - 12, -.78, .48); } ctx.stroke(); ctx.globalAlpha = 1; if (active) { ctx.fillStyle = '#fff0bc'; ctx.font = 'bold 12px monospace'; ctx.fillText(a.kind === 'jab' ? 'QUICK' : 'LONG ARC', reach - 5, -78); } }
  if (f.hit) { ctx.globalAlpha = .45; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(1, -70, 49, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; f.hit = false; } ctx.restore(); }
function text(t,x,y,size,color=colors.cream) { ctx.font = `bold ${size}px ui-monospace,monospace`; ctx.fillStyle = color; ctx.textAlign='center'; ctx.fillText(t,x,y); }
function hud() { for (let i=0;i<2;i++){const f=fighters[i], x=i===0?62:W-462, y=41, width=400; ctx.fillStyle='#111719';ctx.fillRect(x,y,width,23);ctx.fillStyle=f.color;const health=width*f.hp/f.max;ctx.fillRect(i===0?x:x+width-health,y,health,23);ctx.strokeStyle='#c6a66a';ctx.lineWidth=2;ctx.strokeRect(x,y,width,23);ctx.textAlign=i===0?'left':'right';ctx.fillStyle=colors.cream;ctx.font='bold 16px monospace';ctx.fillText(f.name,x+(i===0?0:width),y-9);ctx.fillStyle='#d8d1bb';ctx.font='10px monospace';ctx.fillText(f.title,x+(i===0?0:width),y+43);for(let n=0;n<f.wins;n++){ctx.fillStyle=f.color;ctx.beginPath();ctx.arc(x+(i===0?width-15-n*19:15+n*19),y+41,6,0,Math.PI*2);ctx.fill();}}
  text(`ROUND ${Math.min(round,3)}  /  FIRST TO 2`,W/2,47,12,'#d9c395'); text(`${Math.ceil(clock).toString().padStart(2,'0')}`,W/2,98,26,clock<10?'#ef8b64':'#f3dfb2'); }
function overlay() { if (mode==='fight') return; ctx.fillStyle='#10171ad9';ctx.fillRect(0,0,W,H); if(mode==='title'){text('A DUEL IN THE TURNING SKY',W/2,185,18,'#e8c47f');text('MARROW  vs  VESPER',W/2,270,46);text('PARRY THE BELL. PUNISH THE MISS.',W/2,320,15,'#9da9a2');button('ENTER THE RING',W/2,421,shot==='start');text('CLICK TO BEGIN  ·  F / K QUICK  ·  G / L LONG REACH',W/2,480,12,'#aab0a3');}else if(mode==='pause'){text('TIME HOLDS ITS BREATH',W/2,260,34);text('CLICK OR PRESS ENTER TO RESUME',W/2,320,15,'#b5b2a3');}else if(mode==='roundEnd'||mode==='between'){text(winner<0?'TIME — ROUND DRAW':`${fighters[winner].name} TAKES THE ROUND`,W/2,255,34,winner<0?'#f0d8a0':fighters[winner].color);text(`ROUND ${round} COMPLETE`,W/2,302,15);text('NEXT BELL RINGS…  /  PRESS ENTER',W/2,372,13,'#b5b2a3');}else{text(winner<0?'A PERFECT DRAW':`${fighters[winner].name} WINS`,W/2,244,46,winner<0?'#f0d8a0':fighters[winner].color);text('THE OBSERVATORY REMEMBERS',W/2,292,14);button('FIGHT AGAIN',W/2,395,shot==='end');text(`${fighters[0].wins}  —  ${fighters[1].wins}`,W/2,464,21,'#e4d2aa');}}
function button(label,x,y,pulse=false){ctx.fillStyle='#b88b4a';ctx.fillRect(x-128,y-28,256,58);ctx.fillStyle='#20272a';ctx.fillRect(x-124,y-24,248,50);ctx.strokeStyle=pulse?'#ffe2a1':'#cba461';ctx.lineWidth=pulse?3:1;ctx.strokeRect(x-124,y-24,248,50);text(label,x,y+7,16,pulse?'#ffdda0':colors.cream);}
function render(){ctx.save();if(shake)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);sky();fighters.forEach(fighter);hud();if(flash){ctx.fillStyle=`rgba(255,238,195,${flash*.025})`;ctx.fillRect(0,0,W,H);}overlay();ctx.restore();}
function loop(){step();render();requestAnimationFrame(loop);}loop();
function start(){if(mode==='title'){mode='fight';round=1;clock=60;beep(540,.2);}else if(mode==='end') {fighters[0].wins=fighters[1].wins=0;resetRound();round=1;} }
canvas.addEventListener('click',e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;if(y>350&&y<470&&(mode==='title'||mode==='end'))start();else if(y<65&&x>W/2-75&&x<W/2+75&&mode==='fight'){mode='pause';}else if(mode==='pause')mode='fight';});
addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.repeat)return;if(e.code==='KeyF')strike(fighters[0],'jab');if(e.code==='KeyG')strike(fighters[0],'arc');if(e.code==='KeyK')strike(fighters[1],'jab');if(e.code==='KeyL')strike(fighters[1],'arc');if(e.code==='Enter'){if(mode==='title'||mode==='end')start();else if(mode==='between')resetRound();else if(mode==='pause')mode='fight';}});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());document.addEventListener('visibilitychange',()=>{if(document.hidden)keys.clear();});
