// Minora: kran bilan uy qavatlarini ustma-ust qo'yish (yakka o'yin). Ilova uni kerak bo'lganda yuklaydi (app.js: openMinora).
// Hamma rasm canvas'da chiziladi; Boboning gaplari faqat yozuv, ovozi yo'q.
(() => {
"use strict";
const TXT={
uz:{pts:"ball",ppl:"aholi",fl:["qavat"],p_gold:"Oltin qavat! Ball x3",p_tea1:"Choyxona! +1 imkon",p_tea:"Choyxona ochildi!",p_ok:"Aniq!",tap:"Ekranni bosing!",rec:"Yangi rekord!",top:"Eng baland minoralar",you:"Siz",again:"Yana quraman",share:"Men DAVRA'da {n} qavatli minora qurdim! Sen-chi? 🏗",shareb:"Do'stimga ko'rsataman",home:"Bosh sahifa",
 e1:"Bugunga yetar, uyga bor!",e2:"Bu uymi yo qovunmi? Qiyshiq-ku!",e3:"Yomon emas! Taslim bo'lmaymiz!",e4:"Kecha ustimdan kulganlar qani?!",
 mark:[[5,"5 qavat! Zo'r boshlanish"],[10,"10 qavat! Mahalla ko'rindi"],[16,"Kalon minorasidan baland!"],[20,"Islomxo'ja minorasidan baland!"],[35,"Bulutlardan o'tdingiz!"],[50,"50 qavat! Haqiqiy usta!"],[75,"Yulduzlarga oz qoldi!"],[126,"Toshkent teleminorasidan baland!"]],
 say:{start:["Iye, ha, qalay endi, usta?","Assalomu alaykum, ish bormi?"],perfect:["Erkak! Mana bu erkak!","O'-o'-o', gap yo'q!","Bizning kallaga kelmabdi-ya!","Senga nima bo'ldi, tuzalib qoldingmi?"],off:["Hoy bola, mabodo boshing lat yemaganmi?","Aqling yetmadimi?","Kim seni usta degan?"],miss:["Voy-voy-voy-voy!","E, tarqal, tarqal!","Endi mening boshim lat yeydi-ku!"],sway:["Uying raqsga tushyapti-ku!","Hoy, ushla, qulaydi!"],gold:["Iye, pul ko'payib ketdi-ku!","Faqat men boy bo'lay!"],tea:["Og'ir kun bo'ldi, dam olaylik!"],kalon:["Kalon minorasidan ham oshirding-a!"],laugh:["Ha-ha-ha! Qoyil!"],idle:["Uxlab qoldingmi, uka?"]}},
ru:{pts:"очк.",ppl:"жит.",fl:["этаж","этажа","этажей"],p_gold:"Золотой этаж! Очки x3",p_tea1:"Чайхана! +1 попытка",p_tea:"Чайхана открыта!",p_ok:"Точно!",tap:"Нажмите на экран!",rec:"Новый рекорд!",top:"Самые высокие башни",you:"Вы",again:"Строить ещё",share:"Моя башня в DAVRA: {n} эт.! А твоя? 🏗",shareb:"Показать другу",home:"На главную",
 e1:"На сегодня хватит, иди домой!",e2:"Это дом или дыня? Криво же!",e3:"Неплохо! Мы не сдаёмся!",e4:"Ну и где те, кто вчера смеялся?!",
 mark:[[5,"5 этажей! Отличное начало"],[10,"10 этажей! Видно махаллю"],[16,"Выше минарета Калян!"],[20,"Выше минарета Ислам-Ходжа!"],[35,"Выше облаков!"],[50,"50 этажей! Настоящий мастер!"],[75,"До звёзд рукой подать!"],[126,"Выше Ташкентской телебашни!"]],
 say:{start:["О, ну как дела, мастер?","Салам алейкум, работа есть?"],perfect:["Мужик! Вот это мужик!","О-о-о, нет слов!","А мы и не додумались!","Что с тобой, исправился?"],off:["Эй, малый, ты головой не ударялся?","Ума не хватило?","Кто тебя мастером назвал?"],miss:["Ой-ой-ой-ой!","Эй, расходитесь!","Сейчас мне по голове прилетит!"],sway:["Твой дом танцует!","Эй, держи, упадёт!"],gold:["Ого, денег-то прибавилось!","Пусть только я разбогатею!"],tea:["Тяжёлый день, давай отдохнём!"],kalon:["Выше минарета Калян, надо же!"],laugh:["Ха-ха-ха! Молодец!"],idle:["Уснул, что ли, братишка?"]}}};
const IMG={ok:"/static/brand/bots/bobo.jpg?v=1",voy:"/static/brand/bots/bobo_voy.jpg?v=1"};
const HTML=t=>`<canvas id="mn-c"></canvas>
<button id="mn-back" aria-label="${t.home}">‹</button>
<div id="mn-hud"><div><span id="mn-n">0</span><small id="mn-m"></small></div><div id="mn-r"><div id="mn-lv"></div><span id="mn-sc"></span><small id="mn-ah"></small></div></div>
<button id="mn-mu" aria-label="sound"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/><path class="w1" d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/><path class="w0" d="M17 9l5 6M22 9l-5 6"/></svg></button>
<button id="mn-i" aria-label="info">i</button>
<div id="mn-pop"></div>
<div id="mn-bobo"><img id="mn-bi" alt=""><div id="mn-say"></div></div>
<div id="mn-end"><div id="mn-card"><img id="mn-ei" alt=""><h1 id="mn-et"></h1><p id="mn-ed"></p><p id="mn-eb"></p><div id="mn-top"></div><button id="mn-again">${t.again}</button><button id="mn-share" class="alt">${t.shareb}</button><button id="mn-home" class="lnk">${t.home}</button></div></div>`;

function start(o){
const X=TXT[o.lang]||TXT.uz,SAY=X.say,MARK=X.mark;
const t_=(k,n)=>{const v=X[k];if(!Array.isArray(v))return v;if(v.length==1)return v[0];const a=n%10,h=n%100;return a==1&&h!=11?v[0]:a>1&&a<5&&(h<12||h>14)?v[1]:v[2]};
const root=document.createElement('div');root.id='minora';root.innerHTML=HTML(X);document.body.append(root);
let alive=true;const timers=new Set(),later=(f,ms)=>{const i=setTimeout(()=>{timers.delete(i);if(alive)f()},ms);timers.add(i);return i};
const $=i=>root.querySelector('#mn-'+i),cv=$('c'),g=cv.getContext('2d');
const W=400,FW=112,FH=64;let H=800,S=1,cache=[],roof;
/* gap va ovoz birga: [matn, ovoz raqami] */

const LAST={};
let best=0;
/* --- tovushlar: ilovadagi tovush tugmasiga bo'ysunadi --- */
let ac=null;const buf={};
const FILES={land:'nd_put.wav',perf:'bell.wav',drop:'cslide1.wav',gold:'sking.wav',win:'swin.wav',end:'slose.wav',in:'pball1.wav',miss:'crash.mp3'};
function audio(){if(ac){if(ac.state=='suspended')ac.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C||!o.sound())return;ac=new C();ac.resume();const A=ac;for(const k in FILES)fetch('/static/sounds/'+FILES[k]+'?v=1').then(x=>x.arrayBuffer()).then(x=>A.decodeAudioData(x,y=>{buf[k]=y},()=>{})).catch(()=>{})}
function snd(k,v=1,rate=1,at=0){if(!ac||!buf[k]||!alive||!o.sound())return;const n=ac.createBufferSource(),q=ac.createGain();n.buffer=buf[k];n.playbackRate.value=rate;q.gain.value=v;n.connect(q).connect(ac.destination);n.start(ac.currentTime+at)}
let ppl,aholi;
let idle=0;
let F,b,lives,score,combo,lean,cam,cx,t,parts,over,A,shake,dome,sayT;
const rnd=a=>a[Math.random()*a.length|0],mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),rgb=c=>`rgb(${c.map(Math.round)})`;
const top=()=>F.length*FH;
const off=i=>A*Math.sin(t*1.25)*Math.pow(i/Math.max(8,F.length),1.4);
function say(k,force){const L=SAY[k];const i=LAST[k]===undefined?(k=='off'?0:Math.random()*L.length|0):(LAST[k]+1)%L.length;LAST[k]=i;const el=$('say');el.textContent=L[i];el.classList.add('on');$('bi').src=k=='miss'||k=='sway'?IMG.voy:IMG.ok;clearTimeout(sayT);sayT=later(()=>{el.classList.remove('on');$('bi').src=IMG.ok},2300);idle=0}
function pop(s){const el=$('pop');el.textContent=s;el.classList.remove('on');void el.offsetWidth;el.classList.add('on')}
function hud(){$('n').textContent=F.length;$('m').textContent=`${t_('fl',F.length)} · ${F.length*3} m`;$('sc').textContent=score+' '+t_('pts');$('ah').textContent=aholi?aholi+' '+t_('ppl'):'';$('lv').innerHTML=[0,1,2].map(i=>`<i class="${i<lives?'':'x'}"></i>`).join('')}
function fresh(){b={m:'swing',v:!F.length?0:F.length%12==11?6:F.length%8==7?5:1+(Math.random()*4|0),ph:Math.random()*6.28,x:0,y:0,vx:0,vy:0,r:0,a:0}}
let gen=0;
function reset(){gen++;F=[];lives=3;score=combo=lean=cam=t=shake=0;cx=W/2;A=0;parts=[];ppl=[];aholi=0;over=false;dome=null;fresh();hud();$('end').classList.remove('on');idle=0;say('start');begin()}

/* --- qavat rasmlari: bir marta chiziladi, keyin tayyor rasm ishlatiladi --- */
function arch(c,x,y,w,h){c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+h*.45);c.quadraticCurveTo(x+w*.04,y+h*.16,x+w/2,y);c.quadraticCurveTo(x+w*.96,y+h*.16,x+w,y+h*.45);c.lineTo(x+w,y+h);c.closePath()}
function win(c,x,y,w,h,lit){c.fillStyle='#fbe7bf';arch(c,x-4,y-5,w+8,h+5);c.fill();c.fillStyle='#8d4f22';arch(c,x-1.5,y-1.5,w+3,h+1.5);c.fill();const q=c.createLinearGradient(0,y,0,y+h);lit?(q.addColorStop(0,'#fff2b0'),q.addColorStop(1,'#f7a83c')):(q.addColorStop(0,'#1d5f8a'),q.addColorStop(1,'#6cc3da'));c.fillStyle=q;arch(c,x,y,w,h);c.fill();c.strokeStyle='#8d4f22';c.lineWidth=1.8;c.beginPath();c.moveTo(x+w/2,y+2);c.lineTo(x+w/2,y+h);c.moveTo(x,y+h*.52);c.lineTo(x+w,y+h*.52);c.stroke();if(!lit){c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.moveTo(x+3,y+h*.95);c.lineTo(x+3,y+h*.62);c.lineTo(x+w*.42,y+h*.56);c.fill()}}
function tiles(c,y,h){c.fillStyle='#0f6f86';c.fillRect(0,y,FW,h);for(let i=0;i<8;i++){const x=7+i*14,m=y+h/2,r=h*.42;c.fillStyle=i%2?'#f6e3b4':'#38c1c4';c.beginPath();for(let k=0;k<16;k++){const a=k*Math.PI/8,q=k%2?r*.55:r;c.lineTo(x+Math.cos(a)*q,m+Math.sin(a)*q)}c.fill();c.fillStyle='#0b4f70';c.beginPath();c.arc(x,m,r*.28,0,7);c.fill()}c.fillStyle='rgba(255,255,255,.35)';c.fillRect(0,y,FW,1.2);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,y+h-1.4,FW,1.4)}
function wall(c,a,d){const q=c.createLinearGradient(0,0,FW,0);q.addColorStop(0,a);q.addColorStop(.55,a);q.addColorStop(1,d);c.fillStyle=q;c.fillRect(0,0,FW,FH);c.strokeStyle='rgba(110,60,20,.16)';c.lineWidth=.8;for(let y=6,j=0;y<FH;y+=6,j++){c.beginPath();c.moveTo(0,y);c.lineTo(FW,y);c.stroke();for(let x=j%2?0:7;x<FW;x+=14){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+6);c.stroke()}}}
const DRAW=[
c=>{wall(c,'#eec48a','#c98f54');tiles(c,0,12);win(c,10,24,20,28);win(c,82,24,20,28);c.fillStyle='#fbe7bf';arch(c,37,15,38,49);c.fill();const q=c.createLinearGradient(41,0,71,0);q.addColorStop(0,'#9a5a28');q.addColorStop(1,'#6b3813');c.fillStyle=q;arch(c,41,19,30,45);c.fill();c.strokeStyle='#4a2408';c.lineWidth=1.4;c.beginPath();c.moveTo(56,20);c.lineTo(56,64);c.stroke();c.strokeRect(45,36,8,10);c.strokeRect(59,36,8,10);c.strokeRect(45,50,8,10);c.strokeRect(59,50,8,10);c.fillStyle='#ffd873';c.beginPath();c.arc(53.5,48,1.7,0,7);c.arc(58.5,48,1.7,0,7);c.fill()},
c=>{wall(c,'#f3d09a','#cf9a5f');tiles(c,0,10);[12,45,78].forEach((x,i)=>win(c,x,20,22,34,i==1))},
c=>{wall(c,'#fbf0d8','#d9c3a0');tiles(c,0,10);win(c,16,18,24,32,1);win(c,72,18,24,32);c.fillStyle='#7b4218';c.fillRect(4,50,104,4);for(let x=7;x<108;x+=6.4)c.fillRect(x,50,2.4,12);c.fillStyle='#9d5b28';c.fillRect(2,46,108,4.5)},
c=>{wall(c,'#e2a86a','#b8743b');tiles(c,0,10);c.fillStyle='#fbe7bf';c.fillRect(8,16,96,42);c.fillStyle='#8a4c1e';c.fillRect(11,19,90,36);[13,35.5,58,80.5].forEach((x,i)=>win(c,x,22,18,33,i%3==0))},
c=>{wall(c,'#dff0ec','#9ec7c4');tiles(c,0,10);[14,74].forEach((x,i)=>win(c,x,20,24,30,!i));c.fillStyle='#11798c';c.beginPath();for(let k=0;k<16;k++){const a=k*Math.PI/8+.2,r=k%2?7:12;c.lineTo(56+Math.cos(a)*r,34+Math.sin(a)*r)}c.fill();c.fillStyle='#f6d98d';c.beginPath();c.arc(56,34,4,0,7);c.fill();[[16,'#d8433b'],[24,'#f3b53c'],[32,'#d8433b'],[76,'#f3b53c'],[84,'#d8433b'],[92,'#f3b53c']].forEach(([x,f])=>{c.fillStyle='#3f8d47';c.beginPath();c.arc(x+2,54,4,0,7);c.fill();c.fillStyle=f;c.beginPath();c.arc(x+2,51,2.6,0,7);c.fill()});c.fillStyle='#8a4c1e';c.fillRect(12,56,28,4);c.fillRect(72,56,28,4)},
c=>{wall(c,'#ffd65c','#d99a1e');tiles(c,0,10);[12,45,78].forEach(x=>win(c,x,20,22,34,1));c.fillStyle='#fff3b8';[[38,16],[72,30],[40,46],[104,18],[8,52]].forEach(([x,y])=>{c.beginPath();c.moveTo(x,y-5);c.quadraticCurveTo(x,y,x+5,y);c.quadraticCurveTo(x,y,x,y+5);c.quadraticCurveTo(x,y,x-5,y);c.quadraticCurveTo(x,y,x,y-5);c.fill()})},
c=>{wall(c,'#f0c088','#c48a4e');win(c,8,26,20,34,1);win(c,84,26,20,34,1);c.fillStyle='#7b4218';c.fillRect(35,24,42,40);c.fillStyle='#ffe2a0';c.fillRect(38,27,36,37);c.fillStyle='#1c6fa8';c.beginPath();c.ellipse(56,50,10,8,0,0,7);c.fill();c.strokeStyle='#1c6fa8';c.lineWidth=2.6;c.beginPath();c.moveTo(47,51);c.quadraticCurveTo(41,49,41,42);c.stroke();c.beginPath();c.arc(66,49,4.5,-1.5,1.6);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(56,50,3,0,7);c.fill();c.fillStyle='#1c6fa8';c.beginPath();c.ellipse(56,41.5,5,2.4,0,0,7);c.arc(56,38.5,1.7,0,7);c.fill();c.fillStyle='#9d5b28';c.fillRect(36,59,40,5);for(let i=0;i<8;i++){c.fillStyle=i%2?'#fff3da':'#d8433b';c.beginPath();c.moveTo(i*14,0);c.lineTo(i*14+14,0);c.lineTo(i*14+14,13);c.arc(i*14+7,13,7,0,Math.PI);c.fill()}c.fillStyle='rgba(0,0,0,.14)';c.fillRect(0,0,FW,3)}];
/* --- aholi: soyabonda uchib keladi --- */
const CH=['#1f7f8c','#c0392b','#7a3fa0','#d98a1f','#2e7d43'],UM=['#ff6b57','#ffd24a','#4fd0d8','#ff9ac2','#a6e06a'];
function person(p){const x=sx(p.x),y=sy(p.y);if(y<-40||y>H+40)return;g.save();g.translate(x,y);g.rotate(Math.sin(t*3+p.k)*.16);g.globalAlpha=Math.min(1,p.fade);
 g.strokeStyle='#5b3a1c';g.lineWidth=1.4;g.beginPath();g.moveTo(5,2);g.lineTo(5,-21);g.stroke();g.fillStyle=UM[p.k%5];g.beginPath();g.moveTo(-10,-18);g.bezierCurveTo(-8,-34,18,-34,20,-18);g.quadraticCurveTo(15,-22,10,-18);g.quadraticCurveTo(5,-22,0,-18);g.quadraticCurveTo(-5,-22,-10,-18);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.moveTo(-10,-18);g.bezierCurveTo(-8,-34,3,-31,5,-30);g.quadraticCurveTo(-1,-26,0,-18);g.quadraticCurveTo(-5,-22,-10,-18);g.fill();
 g.fillStyle='#3a2a1c';g.fillRect(-3.4,12,2.6,5);g.fillRect(.8,12,2.6,5);g.fillStyle=CH[(p.k*3)%5];g.beginPath();g.moveTo(-4,-2);g.lineTo(4,-2);g.lineTo(6,13);g.lineTo(-6,13);g.fill();g.fillStyle='#ffe2a0';g.fillRect(-5.2,5,10.4,2.2);g.strokeStyle=CH[(p.k*3)%5];g.lineWidth=2.6;g.beginPath();g.moveTo(3,0);g.lineTo(5.4,-5);g.stroke();
 g.fillStyle='#f0c29a';g.beginPath();g.arc(0,-6,4.6,0,7);g.fill();g.fillStyle=p.k%2?'#20252b':'#7a1f4a';g.beginPath();g.arc(0,-7.2,4.7,Math.PI,0);g.fill();g.fillStyle='#fff';g.fillRect(-4.6,-8.4,9.2,1.3);g.restore();g.globalAlpha=1}
function guests(n){const fi=F.length-1;for(let i=0;i<n;i++){const d=Math.random()<.5?-1:1;ppl.push({x:cx+d*(150+Math.random()*130),y:top()+60+Math.random()*190,f:fi,k:Math.random()*97|0,fade:0,w:i*.18,d})}}
function varrak(){if(cam>FH*30)return;const y=gy()-430-cam*.25+Math.sin(t*.9)*16,x=78+Math.sin(t*.5)*26;if(y<-60||y>H+160)return;g.save();g.translate(x,y);g.rotate(.25+Math.sin(t*1.7)*.12);g.strokeStyle='#d8433b';g.lineWidth=3;g.beginPath();g.moveTo(0,20);g.bezierCurveTo(12+Math.sin(t*4)*7,36,-12,52,4+Math.sin(t*4+1)*9,72);g.stroke();g.fillStyle='#f6d04d';g.beginPath();g.moveTo(0,-24);g.lineTo(18,0);g.lineTo(0,22);g.lineTo(-18,0);g.fill();g.fillStyle='#1c8f92';g.beginPath();g.moveTo(0,-24);g.lineTo(18,0);g.lineTo(0,0);g.moveTo(0,22);g.lineTo(-18,0);g.lineTo(0,0);g.fill();g.restore()}
function birds(){const n=cam/FH;if(n>40)return;g.strokeStyle='rgba(30,50,70,.6)';g.lineWidth=2;g.lineCap='round';for(let i=0;i<5;i++){const x=((t*26+i*17)%720)-120,y=210+Math.abs(i-2)*9+Math.sin(t+i)*3,f=Math.sin(t*7+i)*4;g.beginPath();g.moveTo(x-8,y-3-f);g.quadraticCurveTo(x-3,y-5,x,y);g.quadraticCurveTo(x+3,y-5,x+8,y-3-f);g.stroke()}g.lineCap='butt'}
function bake(){const k=S*Math.min(2.5,devicePixelRatio||1);const mk=(w,h,f)=>{const o=document.createElement('canvas');o.width=Math.ceil(w*k);o.height=Math.ceil(h*k);const c=o.getContext('2d');c.scale(k,k);f(c);return o};
 cache=DRAW.map(f=>mk(FW,FH,c=>{c.beginPath();c.roundRect(0,0,FW,FH,3);c.clip();f(c);c.fillStyle='rgba(60,25,5,.22)';c.fillRect(0,FH-3,FW,3);c.fillStyle='rgba(70,30,10,.16)';c.fillRect(FW-9,0,9,FH);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(0,0,2.4,FH)}));
 roof=mk(FW,96,c=>{c.fillStyle='#e9c188';c.fillRect(14,74,84,22);c.save();c.translate(0,74);c.beginPath();c.rect(14,0,84,12);c.clip();tiles(c,0,12);c.restore();const q=c.createLinearGradient(20,0,92,0);q.addColorStop(0,'#5fdcd8');q.addColorStop(.45,'#1fa3ab');q.addColorStop(1,'#0c5f77');c.fillStyle=q;c.beginPath();c.moveTo(20,74);c.bezierCurveTo(6,44,34,30,56,12);c.bezierCurveTo(78,30,106,44,92,74);c.fill();c.strokeStyle='rgba(8,70,90,.45)';c.lineWidth=1.6;[-26,-13,0,13,26].forEach(d=>{c.beginPath();c.moveTo(56+d,74);c.quadraticCurveTo(56+d*1.45,42,56,13);c.stroke()});c.strokeStyle='#f4c95a';c.lineWidth=2.4;c.beginPath();c.moveTo(56,13);c.lineTo(56,2);c.stroke();c.fillStyle='#f4c95a';c.beginPath();c.arc(56,5,3.4,0,7);c.fill()})}

/* --- fon --- */
const SKY=[[0,[92,190,225],[255,226,178]],[12,[66,150,214],[190,228,240]],[28,[232,120,92],[255,205,128]],[45,[60,40,104],[222,104,110]],[70,[12,18,52],[54,46,110]],[130,[4,6,22],[20,22,62]]];
function sky(n){let i=0;while(i<SKY.length-2&&SKY[i+1][0]<n)i++;const a=SKY[i],z=SKY[i+1],k=Math.max(0,Math.min(1,(n-a[0])/(z[0]-a[0])));return[mix(a[1],z[1],k),mix(a[2],z[2],k)]}
const stars=[...Array(70)].map((_,i)=>[(i*97.3)%W,(i*53.7)%900,.6+(i%3)*.5]);
const clouds=[...Array(26)].map((_,i)=>({x:(i*143)%560-80,y:330+i*170+(i*61)%90,s:.7+(i*37%60)/80,v:4+(i%4)*3}));
function cloud(x,y,s,a){g.globalAlpha=a;g.fillStyle='#fff';g.beginPath();[[0,0,20],[22,-9,24],[48,-3,20],[66,4,13],[-17,5,13]].forEach(([p,q,r])=>{g.moveTo(x+(p+r)*s,y+q*s);g.arc(x+p*s,y+q*s,r*s,0,7)});g.fill();g.globalAlpha=1}
const gy=()=>H-150+cam; /* yer sathi ekranda */
function back(){const n=cam/FH,[a,z]=sky(n);let q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,rgb(a));q.addColorStop(1,rgb(z));g.fillStyle=q;g.fillRect(-20,-20,W+40,H+40);
 const sa=Math.max(0,Math.min(1,(n-38)/22));if(sa){g.fillStyle='#fff';stars.forEach(([x,y,r],i)=>{g.globalAlpha=sa*(.55+.45*Math.sin(t*1.6+i));g.beginPath();g.arc(x,(y+cam*.05)%H,r,0,7);g.fill()});g.globalAlpha=1;g.fillStyle='#fff4d2';g.beginPath();g.arc(318,150,30*sa,0,7);g.fill();g.fillStyle=rgb(a);g.beginPath();g.arc(331,142,27*sa,0,7);g.fill()}
 else{const y=130+cam*.12;g.fillStyle='rgba(255,246,205,.35)';g.beginPath();g.arc(310,y,52,0,7);g.fill();g.fillStyle='#fff2b8';g.beginPath();g.arc(310,y,34,0,7);g.fill()}
 const G=gy();
 /* tog'lar */
 const m=G-cam*.55;if(m<H+260){g.fillStyle='#8fb8cf';g.beginPath();g.moveTo(-20,m);[[-20,-90],[45,-165],[95,-120],[165,-215],[225,-140],[290,-190],[350,-125],[420,-160],[420,0]].forEach(p=>g.lineTo(p[0],m+p[1]));g.lineTo(420,m+400);g.lineTo(-20,m+400);g.fill();g.fillStyle='#f4fbff';[[45,-165],[165,-215],[290,-190]].forEach(([x,y])=>{g.beginPath();g.moveTo(x,m+y);g.lineTo(x+21,m+y+29);g.lineTo(x+7,m+y+23);g.lineTo(x-4,m+y+33);g.lineTo(x-19,m+y+30);g.fill()})}
 /* shahar: gumbazlar */
 const s=G-cam*.28;if(s<H+200){g.fillStyle='#d9b98d';g.fillRect(-20,s-52,W+40,460);[[22,64,36],[96,46,26],[300,58,32],[372,74,40]].forEach(([x,h,r])=>{g.fillStyle='#cfa877';g.fillRect(x-r,s-h,r*2,h+20);g.fillStyle='#2f9fa8';g.beginPath();g.moveTo(x-r*.85,s-h);g.bezierCurveTo(x-r*1.2,s-h-r,x-r*.3,s-h-r*1.2,x,s-h-r*1.7);g.bezierCurveTo(x+r*.3,s-h-r*1.2,x+r*1.2,s-h-r,x+r*.85,s-h);g.fill();g.fillStyle='rgba(10,60,80,.22)';g.beginPath();g.moveTo(x,s-h);g.lineTo(x,s-h-r*1.7);g.bezierCurveTo(x+r*.3,s-h-r*1.2,x+r*1.2,s-h-r,x+r*.85,s-h);g.fill()});[[62,150],[340,128]].forEach(([x,h])=>{g.fillStyle='#c79a63';g.beginPath();g.moveTo(x-11,s);g.lineTo(x-7,s-h);g.lineTo(x+7,s-h);g.lineTo(x+11,s);g.fill();g.fillStyle='#2f9fa8';[.3,.55,.8].forEach(k=>g.fillRect(x-9,s-h*k,18,6));g.fillRect(x-10,s-h-8,20,9)})}
 clouds.forEach(c=>{const y=G-c.y+(cam*.15);if(y>-60&&y<H+60)cloud(((c.x+t*c.v)%560+560)%560-80,y,c.s,sa?.25:.85)})}
function ground(){const G=gy();if(G>H+40)return;const X=W/2-cx;g.save();g.translate(X,0);
 g.fillStyle='#5d9c4b';g.fillRect(-400,G,1200,300);g.fillStyle='#76b65a';g.fillRect(-400,G,1200,9);g.fillStyle='#c9b79a';g.fillRect(-400,G+34,1200,30);g.fillStyle='#b5a283';g.fillRect(-400,G+60,1200,4);
 [[-40,1],[52,.9],[352,1.05],[440,.9]].forEach(([x,s])=>{g.fillStyle='#7a4a22';g.fillRect(x-4*s,G-34*s,8*s,36*s);g.fillStyle='#3c7f3e';g.beginPath();[[0,58,27],[-18,42,18],[18,42,18]].forEach(([p,q,r])=>{g.moveTo(x+(p+r)*s,G-q*s);g.arc(x+p*s,G-q*s,r*s,0,7)});g.fill();g.fillStyle='#5aa352';g.beginPath();g.arc(x-7*s,G-64*s,16*s,0,7);g.fill()});
 g.restore()}
function floor(i,x,y,r){g.save();g.translate(x,y);if(r)g.rotate(r);g.drawImage(cache[i],-FW/2,-FH/2,FW,FH);g.restore()}
const sx=x=>x-cx+W/2,sy=y=>gy()-y;
function draw(){g.setTransform(K,0,0,K,0,0);if(shake>0)g.translate(Math.sin(t*70)*shake,Math.cos(t*61)*shake*.6);back();birds();varrak();ground();
 F.forEach((f,i)=>{const y=sy(i*FH+FH/2);if(y>-80&&y<H+80)floor(f.v,sx(f.x+off(i)),y,A*Math.cos(t*1.25)*.0006*i/Math.max(8,F.length))});
 if(dome)g.drawImage(roof,sx(F[F.length-1].x+off(F.length-1))-FW/2,sy(top()+dome.y)-95,FW,96);
 ppl.forEach(person);
 /* kran */
 if(!over){const px=W/2,py=-10;if(b.m=='swing'){const hx=sx(b.x),hy=sy(b.y+FH/2);g.strokeStyle='#33302b';g.lineWidth=2.6;g.beginPath();g.moveTo(px,py);g.lineTo(hx,hy-22);g.stroke();g.lineWidth=2;g.beginPath();g.moveTo(hx,hy-22);g.lineTo(hx-FW*.42,hy+1);g.moveTo(hx,hy-22);g.lineTo(hx+FW*.42,hy+1);g.stroke();g.fillStyle='#f0a92e';g.beginPath();g.roundRect(hx-9,hy-33,18,14,4);g.fill();g.fillStyle='rgba(90,50,0,.35)';g.fillRect(hx-9,hy-23,18,3)}
 floor(b.v,sx(b.x),sy(b.y),b.r)}
 parts.forEach(p=>{g.globalAlpha=Math.max(0,p.l);g.fillStyle=p.c;g.beginPath();g.arc(sx(p.x),sy(p.y),p.s,0,7);g.fill()});g.globalAlpha=1}
function burst(x,y,n,cs,v){for(let i=0;i<n;i++){const a=Math.random()*6.28;parts.push({x:x+(Math.random()-.5)*FW,y,vx:Math.cos(a)*v*Math.random(),vy:Math.abs(Math.sin(a))*v*Math.random(),l:1,s:2+Math.random()*4,c:rnd(cs)})}}
function lose(){lives--;combo=0;hud();snd('miss',.55);if(lives>0)say('miss',1);o.buzz('error');if(lives<=0)finish();else fresh()}
function finish(){over=true;snd(F.length>=10?'win':'end',.6,1,.7);if(F.length)dome={y:260,v:0};
 const n=F.length,rec=n>best,res={floors:n,score,people:aholi},g0=gen;if(rec)best=n;
 const saved=o.api('/minora/finish',{method:'POST',body:res}).catch(()=>null);
 later(()=>{if(g0!=gen)return;$('et').textContent=n+' '+t_('fl',n);$('ed').textContent='«'+t_(n>=30?'e4':n>=15?'e3':n>=5?'e2':'e1')+'»';$('ei').src=n>=15?IMG.ok:IMG.voy;$('eb').textContent=(rec&&n?t_('rec')+' ':'')+`${score} ${t_('pts')} · ${aholi} ${t_('ppl')}`;$('top').textContent='';$('end').classList.add('on');saved.then(d=>{if(alive&&g0==gen&&d)table(d)})},1700)}
function table(d){best=Math.max(best,d.best);const T=$('top');T.textContent='';if(!d.rows.length)return;const h=document.createElement('b');h.textContent=t_('top');T.append(h);
 const row=(p,x,me)=>{const e=document.createElement('div');if(me)e.className='me';[p,x.name,x.best].forEach(v=>{const s=document.createElement('span');s.textContent=v;e.append(s)});T.append(e)};
 d.rows.forEach((x,i)=>row(i+1,x,x.me));if(d.place>d.rows.length)row(d.place,{name:t_('you'),best:d.best},true)}
function begin(){o.api('/minora/start',{method:'POST',body:{}}).then(d=>{if(alive)best=Math.max(best,d.best)}).catch(()=>{})}
function land(){const T=F.length?F[F.length-1]:null,tx=T?T.x+off(F.length-1):b.x,d=b.x-tx,a=Math.abs(d);
 if(T&&a>FW*.52){if(a<FW*.98){b.m='topple';b.a=Math.sign(d)*3.2;b.vx=Math.sign(d)*70;b.vy=60;lean=Math.min(1,lean+.08)}else b.miss=1;return}
 const gold=b.v==5,tea=b.v==6;
 const ok=a<8;F.push({x:T?T.x+(ok?0:d):b.x,v:b.v});shake=ok?1.5:3;o.buzz(ok?'light':'medium');
 if(T&&ok){combo++;score+=(10+combo*5)*(gold?3:1);snd('land',.8);snd('perf',.5,Math.min(2,.9+combo*.09),.04);lean=Math.max(0,lean-.07);burst(b.x,top()-FH,16,['#ffe28a','#fff','#57d6d3'],170);if(gold){pop(t_('p_gold'));say('gold',1);snd('gold',.6,1,.1);burst(b.x,top()-FH/2,40,['#ffd23f','#fff3b8','#ffae00'],320)}else if(tea){say('tea',1);const add=lives<3;if(add)lives++;pop(t_(add?'p_tea1':'p_tea'));snd('gold',.6,1.1,.1)}else pop(t_('p_ok')+(combo>1?' x'+combo:''));if(!gold&&!tea){if(combo%7==0)say('laugh');else if(combo%3==1)say('perfect')}}
 else{combo=0;score+=T?Math.max(3,10-Math.round(a/9)):10;snd('land',1,.86);if(T){lean=Math.min(1,lean+a/FW*.34);burst(b.x,top()-FH,8,['#d9b98d','#c79a63'],90);if(a>FW*.2)say('off',1)}}
 if(lean>.6&&Math.random()<.35)say('sway');
 const mk=MARK.find(m=>m[0]==F.length);guests(ok?3+Math.min(3,combo):T?(a<FW*.26?2:1):2);if(mk){const g0=gen;later(()=>{if(g0!=gen)return;pop(mk[1]);if(mk[0]==16)say('kalon')},ok?900:0)};hud();fresh()}
function step(d){t+=d;shake=Math.max(0,shake-d*12);A+=((F.length>3?Math.min(46,2+F.length*.32+lean*34):0)-A)*Math.min(1,d*1.5);
 const L=F[F.length-1];cam+=((Math.max(0,top()-(H*.36)))-cam)*Math.min(1,d*4);if(over)cam+=0;cx+=((L?L.x:W/2)-cx)*Math.min(1,d*3);
 if(!over){idle+=d;if(idle>9&&F.length&&b.m=='swing')say('idle');if(b.m=='swing'){const n=F.length,w=1.55+Math.min(1.25,n*.03),R=Math.min(128,86+n*1.6);b.ph+=d*w;const s=Math.sin(b.ph);b.x=cx+s*R;b.vx=0;b.y=cam+H-150-Math.max(H*.2,insetTop/S+128)-14+s*s*14;b.r=-Math.cos(b.ph)*.05}
 else{b.vy-=1500*d;b.y+=b.vy*d;b.x+=b.vx*d;if(b.m=='topple')b.r+=b.a*d;else b.r*=.9;
  if(b.m=='fall'&&!b.miss&&b.y-FH/2<=top()){b.y=top()+FH/2;land()}
  else if(b.y<Math.max(-10,cam-260)){burst(b.x,Math.max(0,cam-150),18,['#d9b98d','#c79a63','#8d4f22'],220);shake=5;lose()}}}
 if(dome){dome.v-=900*d;dome.y+=dome.v*d;if(dome.y<0){dome.y=0;dome.v=Math.abs(dome.v)>60?-dome.v*.25:0}}
 ppl.forEach(p=>{p.w-=d;if(p.w>0)return;p.fade+=d*3;const f=F[p.f],tx=f.x+off(p.f),ty=p.f*FH+FH*.42,dx=tx-p.x,dy=ty-p.y,q=Math.hypot(dx,dy);if(q<14){p.in=1;aholi++;score+=1;hud();snd('in',.25,1.5+Math.random()*.4);return}const v=Math.min(150,60+q)*d;p.x+=dx/q*v+Math.sin(t*3+p.k)*.25;p.y+=dy/q*v});ppl=ppl.filter(p=>!p.in);
 parts=parts.filter(p=>(p.l-=d*1.3)>0);parts.forEach(p=>{p.vy-=420*d;p.x+=p.vx*d;p.y+=p.vy*d})}
let K=1,insetTop=0;function size(){const r=root.getBoundingClientRect(),dp=Math.min(2.5,devicePixelRatio||1);if(!r.width)return;S=r.width/W;insetTop=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--st'))||0;H=r.height/S;cv.width=r.width*dp;cv.height=r.height*dp;K=S*dp;bake()}
const ro=new ResizeObserver(size);
function tap(){audio();if(over||b.m!='swing')return;snd('drop',.35);b.m='fall';b.vy=0}
const press=e=>{if(!e.target.closest('#mn-end,button')){e.preventDefault();tap()}};
root.addEventListener('pointerdown',press);
const key=e=>{if(e.code=='Space'&&!over){e.preventDefault();tap()}};addEventListener('keydown',key);
const mu=()=>$('mu').classList.toggle('off',!o.sound());mu();
$('again').onclick=reset;$('home').onclick=$('back').onclick=()=>o.close();$('i').onclick=()=>o.info();$('mu').onclick=()=>{o.toggleSound();mu();audio()};
$('share').onclick=()=>o.share(t_('share').replace('{n}',F.length));
$('bi').src=IMG.ok;size();reset();pop(t_('tap'));ro.observe(root);
let last=0,raf=0;function loop(n){if(!alive)return;let d=Math.min(.05,(n-last)/1000||0);last=n;while(d>0){step(Math.min(d,1/90));d-=1/90}draw();raf=requestAnimationFrame(loop)}raf=requestAnimationFrame(loop);
const stop=()=>{alive=false;cancelAnimationFrame(raf);ro.disconnect();removeEventListener('keydown',key);timers.forEach(clearTimeout);if(ac)ac.close().catch(()=>{});root.remove()};
return{stop,tap,get s(){const T=F[F.length-1];return{n:F.length,lives,over,m:b.m,d:b.x-(T?T.x+off(F.length-1):b.x),score,A,aholi,snd:Object.keys(buf).length}}};
}
let cur=null;
window.Minora={open(o){if(cur)cur.stop();cur=start(o)},close(){if(cur)cur.stop();cur=null},get state(){return cur&&cur.s},tap(){cur&&cur.tap()}};
})();
