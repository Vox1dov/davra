// Shashka jumboqlari: Instagram videosidagi holatni odam o'zi yurib yechadi. Ro'yxat va yechimlar serverdan keladi (app/jumboq.py).
(() => {
"use strict";
const TXT={
uz:{list:"Jumboqlar",ask:"Qaysi jumboqni ko'rdingiz?",sub:"Videodagi raqam yoki taxta rasmidan toping",moves:"Oqlar {n} yurishda yutadi",done:"Yechilgan",fresh:"Yangi",title:"{n}-jumboq",
 start:"Oqlar {n} yurishda yutadi. Siz yurasiz!",good:["To'g'ri! Raqib urishga majbur","Ajoyib! Davom eting","Qoyil! Yana o'ylang"],finish:"Endi uring!",
 bad:["Bu yurish emas, yana o'ylang!","Yo'q, boshqacha yuring!","Shoshilmang, yaxshilab qarang!"],must:"Urish majburiy!",
 hint:"Yordam",hinted:"Mana shu dona yuradi",solve:"Yechimini ko'rish",solving:"Qarang, yechimi shunday",solved:"Yechimi shunday edi. Keyingisini o'zingiz toping!",
 win:"Zo'r! 🏆 Yechdingiz!",next:"Keyingi jumboq",bobo:"Bobo bilan o'ynash",all:"Hammasini ko'rib chiqdingiz! 🏆 Yangi jumboqni kuting",toList:"Ro'yxatga qaytish",again:"Boshidan",back:"Orqaga",err:"Yuklanmadi. Internetni tekshirib, qayta urinib ko'ring."},
ru:{list:"Задачи",ask:"Какую задачу вы видели?",sub:"Найдите по номеру из видео или по доске",moves:"Белые: победа в {n} хода",done:"Решена",fresh:"Новая",title:"Задача {n}",
 start:"Белые выигрывают в {n} хода. Ваш ход!",good:["Верно! Соперник обязан бить","Отлично! Продолжайте","Молодец! Думайте дальше"],finish:"Теперь бейте!",
 bad:["Не тот ход, подумайте ещё!","Нет, попробуйте иначе!","Не спешите, посмотрите внимательно!"],must:"Бить обязательно!",
 hint:"Подсказка",hinted:"Ходит вот эта шашка",solve:"Показать решение",solving:"Смотрите, вот решение",solved:"Вот такое решение. Следующую найдите сами!",
 win:"Отлично! 🏆 Решено!",next:"Следующая задача",bobo:"Играть с Бобо",all:"Вы посмотрели все задачи! 🏆 Ждите новую",toList:"К списку",again:"Сначала",back:"Назад",err:"Не загрузилось. Проверьте интернет и попробуйте снова."}
};
const FACE={ok:"/static/brand/bots/bobo.jpg?v=1",voy:"/static/brand/bots/bobo_voy.jpg?v=1"};
const SND={sel:"ssel.wav",move:"smove1.wav",cap1:"scap1.wav",cap2:"scap2.wav",king:"sking.wav",win:"swin.wav",bad:"slide.wav"};
const STEP=430; // bitta yurish yoki urish davomiyligi, ms
const rc=s=>[8-+s[1],"abcdefgh".indexOf(s[0])];
const board=p=>{let h="";for(let y=0;y<8;y++)for(let x=0;x<8;x++){const d=(x+y)%2,s="abcdefgh"[x]+(8-y);
 h+=`<div class="${d?"d":"l"}" data-s="${s}" style="left:${x*12.5}%;top:${y*12.5}%;background:url(/static/board/${p.style}_${d?"d":"l"}.jpg?v=1) ${p.style=="rish"?"0 0/100%":`${x*37%100}% ${y*41%100}%/300%`}">${x?"":`<i>${8-y}</i>`}${y==7?`<u>${"abcdefgh"[x]}</u>`:""}</div>`}
 p.rows.split("/").forEach((r,y)=>[...r].forEach((c,x)=>{if(c!=".")h+=`<img data-p="${"abcdefgh"[x]+(8-y)}" class="${c}" src="/static/checkers/${p.pieces}_${c}.webp?v=1" alt="" draggable="false" style="left:${x*12.5}%;top:${y*12.5}%">`}));
 return h};

function start(o){
const t=TXT[o.lang]||TXT.uz,f=(s,n)=>s.replace("{n}",n);
const root=document.createElement("div");root.id="jumboq";document.body.appendChild(root);
let alive=true,all=[],solved=new Set(),fresh=new Set(),G=null,seen;const timers=new Set();
const wait=ms=>new Promise(ok=>{const i=setTimeout(()=>{timers.delete(i);if(alive)ok()},ms);timers.add(i)});
try{seen=new Set(JSON.parse(localStorage.getItem("jqSeen")||"[]"))}catch(e){seen=new Set()}
const see=n=>{seen.add(n);try{localStorage.setItem("jqSeen",JSON.stringify([...seen]))}catch(e){}};
/* --- tovushlar: ilovadagi tovush tugmasiga bo'ysunadi --- */
let ac=null;const buf={};
function audio(){if(ac){if(ac.state=="suspended")ac.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C||!o.sound())return;ac=new C();ac.resume();
 for(const k in SND)fetch("/static/sounds/"+SND[k]+"?v=1").then(x=>x.arrayBuffer()).then(x=>ac.decodeAudioData(x,y=>{buf[k]=y},()=>{})).catch(()=>{})}
function snd(k,v=1){if(!ac||!buf[k]||!alive||!o.sound())return;const n=ac.createBufferSource(),g=ac.createGain();n.buffer=buf[k];g.gain.value=v;n.connect(g).connect(ac.destination);n.start()}
root.addEventListener("pointerdown",audio);
const mark=(n,s)=>o.api("/jumboq/mark",{method:"POST",body:{n,solved:s}}).catch(()=>{});
const head=(title)=>`<header><button class="jq-back" aria-label="${t.back}">‹</button><h1>${title}</h1></header>`;

function list(){
 G=null;root.className="lst";
 root.innerHTML=head(t.list)+`<p class="jq-ask">${t.ask}<small>${t.sub}</small></p><div class="jq-list">${all.map(p=>`<button data-n="${p.n}"${solved.has(p.n)?' class="ok"':""}><div class="jq-b mini">${board(p)}</div><div class="jq-t"><b>${f(t.title,p.n)}</b>${solved.has(p.n)?`<em class="ok">✅ ${t.done}</em>`:fresh.has(p.n)?`<em>${t.fresh}</em>`:""}<span>${f(t.moves,p.k)}</span></div><s>›</s></button>`).join("")}</div>`;
 root.scrollTop=0;
 root.querySelector(".jq-back").onclick=()=>o.close();
 root.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{o.buzz("light");open(all.find(p=>p.n==b.dataset.n))});
}

function open(p){
 see(p.n);mark(p.n,false);
 const g=G={p,i:0,errs:0,sel:null,busy:false,over:false,shown:false};
 root.className="play";
 root.innerHTML=head(f(t.title,p.n))+`<div class="jq-say"><img src="${FACE.ok}" alt=""><div>${f(t.start,p.k)}</div></div><div class="jq-b">${board(p)}<strong class="jq-n"></strong></div><div class="jq-foot"></div>`;
 root.scrollTop=0;
 const B=root.querySelector(".jq-b"),sq=s=>B.querySelector(`[data-s="${s}"]`),pc=s=>B.querySelector(`[data-p="${s}"]`);
 const live=()=>alive&&G===g;
 const say=(s,voy)=>{const b=root.querySelector(".jq-say");b.lastElementChild.textContent=s;b.firstElementChild.src=voy?FACE.voy:FACE.ok;b.classList.remove("on");void b.offsetWidth;b.classList.add("on")};
 const clear=()=>{B.querySelectorAll(".sel,.to,.hint").forEach(e=>e.classList.remove("sel","to","hint"));g.sel=null};
 const place=(e,s)=>{const[y,x]=rc(s);e.style.left=x*12.5+"%";e.style.top=y*12.5+"%"};
 const legal=()=>p.moves[g.i/2];
 const foot=()=>{const el=root.querySelector(".jq-foot");
  if(g.over){const left=all.some(q=>!seen.has(q.n));
   el.innerHTML=`${left?"":`<p>${t.all}</p>`}<button class="main" id="jq-next">${left?"🧩 "+t.next:t.toList}</button><button id="jq-bobo">♟ ${t.bobo}</button>`;
   el.querySelector("#jq-next").onclick=()=>{o.buzz("light");left?next():list()};el.querySelector("#jq-bobo").onclick=()=>o.play();return}
  el.innerHTML=`<div class="two"><button id="jq-hint">💡 ${t.hint}</button><button id="jq-again">↺ ${t.again}</button></div>${g.errs>1&&!g.shown?`<button id="jq-solve">👀 ${t.solve}</button>`:""}`;
  el.querySelector("#jq-hint").onclick=()=>{if(g.busy)return;clear();pc(p.line[g.i][0]).classList.add("hint");say(t.hinted)};
  el.querySelector("#jq-again").onclick=()=>open(p);
  const s=el.querySelector("#jq-solve");if(s)s.onclick=()=>{if(!g.busy){g.shown=true;foot();solve()}}};
 /* dona yo'l bo'ylab yuradi, ustidan o'tganlari olinadi */
 async function walk(path,count){
  const e=pc(path[0]);e.classList.add("up");let n=0,cap=false;const gone=[];
  for(let i=1;i<path.length;i++){
   const[y0,x0]=rc(path[i-1]),[y1,x1]=rc(path[i]),L=Math.abs(y1-y0);
   for(let k=1;k<L;k++){const q=pc("abcdefgh"[x0+(x1-x0)/L*k]+(8-(y0+(y1-y0)/L*k)));if(q&&q!==e&&!gone.includes(q)){gone.push(q);cap=true}}
   place(e,path[i]);
   await wait(STEP*.6);if(!live())return;
   const q=gone[n];
   if(q){n++;q.classList.add("die");snd(n%2?"cap1":"cap2");if(count){const c=B.querySelector(".jq-n");c.textContent=n;c.classList.remove("on");void c.offsetWidth;c.classList.add("on");o.buzz("medium")}}
   else snd("move");
   if(e.classList.contains("w")&&y1==0&&!e.dataset.k){e.dataset.k=1;e.src=`/static/checkers/${p.pieces}_kw.webp?v=1`;snd("king",.7)}
   await wait(STEP*.55);if(!live())return;
  }
  e.classList.remove("up");e.dataset.p=path[path.length-1];gone.forEach(q=>q.remove());
 }
 /* to'g'ri yurish, keyin raqibning majburiy javobi */
 async function step(){
  const last=g.i==p.line.length-1;
  await walk(p.line[g.i],last);if(!live())return;
  if(last){g.over=true;await wait(250);if(!live())return;
   if(g.shown)say(t.solved);else{say(t.win);snd("win");o.buzz("heavy");solved.add(p.n);mark(p.n,true)}
   foot();return}
  if(!g.shown)say(t.good[g.i/2%t.good.length]);
  await wait(500);if(!live())return;
  await walk(p.line[g.i+1]);if(!live())return;
  g.i+=2;if(!g.shown&&g.i==p.line.length-1)say(t.finish);
 }
 async function solve(){g.busy=true;clear();say(t.solving);await wait(700);
  while(live()&&!g.over){pc(p.line[g.i][0]).classList.add("hint");await wait(550);if(!live())return;clear();await step();await wait(350)}}
 async function go(a,b){
  g.busy=true;clear();const L=p.line[g.i];
  if(L[0]==a&&L[1]==b){await step();if(live())g.busy=g.over;return}
  const e=pc(a);e.classList.add("up");place(e,b);await wait(STEP);if(!live())return;
  e.classList.add("no");snd("bad",.7);o.buzz("error");say(t.bad[g.errs%t.bad.length],true);g.errs++;foot();
  await wait(380);if(!live())return;
  place(e,a);e.classList.remove("no");await wait(STEP);if(!live())return;e.classList.remove("up");g.busy=false;
 }
 B.onclick=ev=>{
  if(g.busy||g.over)return;const r=B.getBoundingClientRect(),x=Math.floor((ev.clientX-r.left-B.clientLeft)/B.clientWidth*8),y=Math.floor((ev.clientY-r.top-B.clientTop)/B.clientHeight*8);
  if(x<0||x>7||y<0||y>7)return;const s="abcdefgh"[x]+(8-y),e=pc(s);
  if(g.sel&&legal().includes(g.sel+s))return go(g.sel,s);
  clear();if(!e||!e.classList.contains("w"))return;
  const to=legal().filter(m=>m.startsWith(s));
  if(!to.length){if(p.line[g.i].length>2||Math.abs(rc(p.line[g.i][0])[0]-rc(p.line[g.i][1])[0])>1)say(t.must,true);return}
  g.sel=s;e.classList.add("sel");to.forEach(m=>sq(m.slice(2)).classList.add("to"));snd("sel",.6);o.buzz("light")};
 root.querySelector(".jq-back").onclick=back;
 foot();
}
/* tasodifiy, lekin bir marta tushgani qayta tushmaydi */
function next(){const L=all.filter(p=>!seen.has(p.n));L.length?open(L[Math.random()*L.length|0]):list()}
const back=()=>{G?list():o.close()};
root.innerHTML=head(t.list)+`<div class="jq-load"></div>`;root.querySelector(".jq-back").onclick=()=>o.close();
o.api("/jumboq").then(r=>{if(!alive)return;all=r.list;solved=new Set(r.solved);fresh=new Set(r.fresh);r.solved.forEach(see);
 const p=all.find(q=>q.n==o.n);p?open(p):list()},()=>{if(alive){o.toast(t.err);o.close()}});
return{back,close(){alive=false;timers.forEach(clearTimeout);if(ac)ac.close();root.remove()}}
}
let game=null;
window.Jumboq={open(o){this.close();game=start(o)},back(){game&&game.back()},close(){if(game){const g=game;game=null;g.close()}}};
})();
