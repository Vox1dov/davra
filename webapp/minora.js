// Minora: kran bilan uy qavatlarini ustma-ust qo'yish (Bobo bilan bahslashib). Ilova uni kerak bo'lganda yuklaydi (app.js: openSolo).
// Menyu: qiyinlik (nechta xato), 6 manzara (WORLDS) va 6 kran (KR); tanlov localStorage "minora" da.
// Do'st bilan: D - jonli bahs (webapp/duel.js, app/duel.py), do'stning minorasi orqada, o'ng tomonda chiziladi.
// Hamma rasm canvas'da chiziladi; Boboning gaplari faqat yozuv, ovozi yo'q.
(() => {
"use strict";
const WORLDS={shahar:{},
rishton:{w:['#fbfdff','#b9cfe6'],t:['#123f9c','#ffffff','#4f86e0','#0a2560'],sky:[[120,196,240],[236,246,255]],d:'#2a62c8',c:'#e9eef6',m:'#9fc0e2'},
qish:{sky:[[150,188,222],[236,243,250]],g:['#dfe9f4','#f7fbff','#c8d6e6','#b3c4d8'],leaf:['#8fb3a6','#f4faff'],m:'#a9c0d8',snow:1,lit:1},
tun:{sky:[[14,20,62],[84,60,130]],night:1,lit:1,m:'#2c3470',c:'#4a3f78',d:'#3a6fae',g:['#25405a','#2f5470','#54508a','#433f74'],leaf:['#1f4a58','#2f6a70'],dim:.26},
bahor:{sky:[[146,214,240],[255,226,236]],leaf:['#f08cb0','#ffc4d8'],g:['#5fae4c','#86cc62','#ead9bd','#d3bf9e'],petal:1,m:'#a9c9d8',w:['#fff1dc','#e6c3a2'],t:['#d0527e','#ffe9f0','#ffb3c9','#8f2b54']},
oltin:{sky:[[226,104,70],[255,214,120]],m:'#b06a78',c:'#c98552',d:'#c8902a',g:['#a5783a','#c4974c','#e0bd84','#c79f62'],leaf:['#6b7d2e','#93a542'],w:['#f7cf86','#c17f3a'],t:['#8a2f1c','#ffd873','#e8993a','#5b1a0e'],lit:1}};
let TH=WORLDS.shahar;
const TXT={
uz:{pts:"ball",ppl:"aholi",t:"Minora",close:"Yopish",bot:"Bot bilan",friend:"Do'st bilan",call:"Do'stni chaqirish",send:"Havolani yuborish",inv:"Minora o'ynaymizmi? Kimning minorasi baland va tekis bo'larkin? 🏗",whint:"Do'stingiz havolani bossa, o'yin ikkalangizda birga boshlanadi",wback:"{n} qaytishi bilan o'yin boshlanadi",waiting:"Kutilmoqda",conn:"Ulanmoqda…",go1:"Boshladik!",evn:"Tekislik",fin:"Tugatdingiz! {n} hali quryapti…",off:"aloqa yo'q",flost:"{n} yutdi",tot:"Jami ball",re:"Davom etish",rew:"Do'stingizni kutyapmiz…",wants:"{n} davom etmoqchi!",gone:"{n} chiqib ketdi",mygone:"O'yindan chiqib ketgansiz",ask:"O'yindan chiqasizmi?",askp:"1 daqiqa ichida qaytmasangiz, yutqazasiz",stay:"O'yinda qolaman",exit:"Chiqaman",resume:"O'yinga qaytish",lvl:"Qiyinlik",lv:["Oson","O'rta","Qiyin"],er:["3 ta xato","2 ta xato","1 ta xato"],look:"Ko'rinish",change:"O'zgartirish",wt:"Manzara",kt:"Kran",w:["Eski shahar","Rishton","Qish","Tungi shahar","Bahor","Oltin kuz"],k:["Kran","Havo shari","Uchar gilam","Vertolyot","Dirijabl","Uchar likopcha"],ok:"Tayyor",go:"Boshlash",bobo:"Bobo",rdone:"tugatdi",won:"Siz yutdingiz!",lost:"Bobo yutdi",draw:"Durang",cont:"Davom etish",newg:"Yangi o'yin",exitg:"Chiqish",askb:"Chiqsangiz, yutqazgan hisoblanasiz",fl:["qavat"],p_gold:"Oltin qavat! Ball x3",p_tea1:"Choyxona! +1 imkon",p_tea:"Choyxona ochildi!",p_ok:"Aniq!",tap:"Ekranni bosing!",rec:"Yangi rekord!",top:"Eng baland minoralar",you:"Siz",share:"Men DAVRA'da {n} qavatli minora qurdim! Sen-chi? 🏗",shareb:"Do'stimga ko'rsataman",
 e1:"Bugunga yetar, uyga bor!",e2:"Bu uymi yo qovunmi? Qiyshiq-ku!",e3:"Yomon emas! Taslim bo'lmaymiz!",e4:"Kecha ustimdan kulganlar qani?!",
 mark:[[5,"5 qavat! Zo'r boshlanish"],[10,"10 qavat! Mahalla ko'rindi"],[16,"Kalon minorasidan baland!"],[20,"Islomxo'ja minorasidan baland!"],[35,"Bulutlardan o'tdingiz!"],[50,"50 qavat! Haqiqiy usta!"],[75,"Yulduzlarga oz qoldi!"],[126,"Toshkent teleminorasidan baland!"]],
 say:{start:["Iye, ha, qalay endi, usta?","Assalomu alaykum, ish bormi?"],perfect:["Erkak! Mana bu erkak!","O'-o'-o', gap yo'q!","Bizning kallaga kelmabdi-ya!","Senga nima bo'ldi, tuzalib qoldingmi?"],off:["Hoy bola, mabodo boshing lat yemaganmi?","Aqling yetmadimi?","Kim seni usta degan?"],miss:["Voy-voy-voy-voy!","E, tarqal, tarqal!","Endi mening boshim lat yeydi-ku!"],sway:["Uying raqsga tushyapti-ku!","Hoy, ushla, qulaydi!"],gold:["Iye, pul ko'payib ketdi-ku!","Faqat men boy bo'lay!"],tea:["Og'ir kun bo'ldi, dam olaylik!"],kalon:["Kalon minorasidan ham oshirding-a!"],laugh:["Ha-ha-ha! Qoyil!"],idle:["Uxlab qoldingmi, uka?"]}},
ru:{pts:"очк.",ppl:"жит.",t:"Башня",close:"Закрыть",bot:"С ботом",friend:"С другом",call:"Позвать друга",send:"Отправить ссылку",inv:"Сыграем в «Башню»? Чья башня будет выше и ровнее? 🏗",whint:"Друг нажмёт на ссылку, и игра начнётся у вас обоих",wback:"Начнём, как только вернётся {n}",waiting:"Ждём",conn:"Подключение…",go1:"Начали!",evn:"Ровность",fin:"Вы закончили! {n} ещё строит…",off:"нет связи",flost:"Победа: {n}",tot:"Всего очков",re:"Продолжить",rew:"Ждём друга…",wants:"{n} хочет продолжить!",gone:"{n} вышел(а) из игры",mygone:"Вы вышли из игры",ask:"Выйти из игры?",askp:"Если не вернётесь за 1 минуту, проиграете",stay:"Остаться",exit:"Выйти",resume:"Вернуться в игру",lvl:"Сложность",lv:["Легко","Средне","Сложно"],er:["3 ошибки","2 ошибки","1 ошибка"],look:"Вид",change:"Изменить",wt:"Пейзаж",kt:"Кран",w:["Старый город","Риштан","Зима","Ночной город","Весна","Золотая осень"],k:["Кран","Воздушный шар","Ковёр-самолёт","Вертолёт","Дирижабль","Летающая тарелка"],ok:"Готово",go:"Начать",bobo:"Бобо",rdone:"закончил",won:"Вы победили!",lost:"Бобо победил",draw:"Ничья",cont:"Продолжить",newg:"Новая игра",exitg:"Выйти",askb:"Если выйти, это будет поражение",fl:["этаж","этажа","этажей"],p_gold:"Золотой этаж! Очки x3",p_tea1:"Чайхана! +1 попытка",p_tea:"Чайхана открыта!",p_ok:"Точно!",tap:"Нажмите на экран!",rec:"Новый рекорд!",top:"Самые высокие башни",you:"Вы",share:"Моя башня в DAVRA: {n} эт.! А твоя? 🏗",shareb:"Показать другу",
 e1:"На сегодня хватит, иди домой!",e2:"Это дом или дыня? Криво же!",e3:"Неплохо! Мы не сдаёмся!",e4:"Ну и где те, кто вчера смеялся?!",
 mark:[[5,"5 этажей! Отличное начало"],[10,"10 этажей! Видно махаллю"],[16,"Выше минарета Калян!"],[20,"Выше минарета Ислам-Ходжа!"],[35,"Выше облаков!"],[50,"50 этажей! Настоящий мастер!"],[75,"До звёзд рукой подать!"],[126,"Выше Ташкентской телебашни!"]],
 say:{start:["О, ну как дела, мастер?","Салам алейкум, работа есть?"],perfect:["Мужик! Вот это мужик!","О-о-о, нет слов!","А мы и не додумались!","Что с тобой, исправился?"],off:["Эй, малый, ты головой не ударялся?","Ума не хватило?","Кто тебя мастером назвал?"],miss:["Ой-ой-ой-ой!","Эй, расходитесь!","Сейчас мне по голове прилетит!"],sway:["Твой дом танцует!","Эй, держи, упадёт!"],gold:["Ого, денег-то прибавилось!","Пусть только я разбогатею!"],tea:["Тяжёлый день, давай отдохнём!"],kalon:["Выше минарета Калян, надо же!"],laugh:["Ха-ха-ха! Молодец!"],idle:["Уснул, что ли, братишка?"]}}};
// Kranlar: qavatni nima olib keladi. (0,0) - qavat ustining o'rtasi, yuqoriga manfiy; "kran" ning o'zi draw() da chiziladi.
const KR=(()=>{
const P=(g,f,s,w)=>d=>{const p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(s){g.strokeStyle=s;g.lineWidth=w||2;g.stroke(p)}};
const L=(g,x0,y0,x1,y1,...c)=>{const q=g.createLinearGradient(x0,y0,x1,y1);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));return q};
const E=(g,f,x,y,a,b,r=0)=>{g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b||a,r,0,7);g.fill()};
const rope=(g,x,y,c='#5b3a1c')=>P(g,0,c,2)(`M${-x} ${y}L-46 1M${x} ${y}L46 1`);
return{kran:null,
shar:(g,t)=>{P(g,0,'#6b4423',1.6)('M-14 -36L-24 -58M14 -36L24 -58');rope(g,12,-20);
 const c=['#d8433b','#ffd873','#1c8f92','#ffd873','#d8433b','#ffd873','#1c8f92'];g.save();g.beginPath();const b=new Path2D('M0 -156C46 -156 58 -118 48 -92C42 -76 28 -68 22 -56L-22 -56C-28 -68 -42 -76 -48 -92C-58 -118 -46 -156 0 -156z');g.clip(b);
 g.fillStyle=c[0];g.fillRect(-60,-160,120,110);[[52,'#d8433b'],[38,'#ffd873'],[23,'#1c8f92'],[8,'#ffd873']].forEach(([w,f])=>E(g,f,0,-104,w,64));
 g.fillStyle='#fff6df';g.fillRect(-60,-112,120,15);for(let i=-4;i<5;i++){g.fillStyle=i%2?'#1c6fa8':'#d8433b';g.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,r=k%2?3:6;g.lineTo(i*13+Math.cos(a)*r,-104.5+Math.sin(a)*r)}g.fill()}
 g.fillStyle=L(g,-55,0,58,0,'rgba(255,255,255,.32)','rgba(255,255,255,0)','rgba(60,10,10,.32)');g.fillRect(-60,-160,120,110);g.restore();P(g,'#a5322b')('M-23 -58h46l-2 6h-42z');
 P(g,L(g,-15,0,15,0,'#c98a48','#8a5426'))('M-16 -38h32l-4 19q-1 3 -4 3h-16q-3 0 -4 -3z');P(g,0,'rgba(80,40,10,.5)',1)('M-15 -32h30M-14 -26h28M-7 -38l2 21M7 -38l-2 21');P(g,'#e8b56e')('M-18 -41h36v5h-36z');
 E(g,'#ffb347',0,-48,3,5+Math.sin(t*18))},
gilam:(g,t)=>{rope(g,40,-26,'#c08a2a');const w=Math.sin(t*3)*4;const d=`M-66 ${-38+w}C-44 ${-54-w} -22 ${-24+w} 0 ${-38}S44 ${-54+w} 66 ${-40-w}L66 ${-26-w}C44 ${-40+w} 22 ${-10} 0 -24S-44 ${-40-w} -66 ${-24+w}z`;
 g.save();g.clip(new Path2D(d));g.fillStyle=L(g,0,-55,0,-12,'#c42a4a','#7d1531');g.fillRect(-70,-60,140,55);for(let i=-5;i<6;i++){const x=i*13,y=-32+Math.sin(x*.07+t*3)*4;g.fillStyle=i%2?'#ffd873':'#38c1c4';g.beginPath();g.moveTo(x,y-7);g.lineTo(x+6,y);g.lineTo(x,y+7);g.lineTo(x-6,y);g.fill();E(g,'#7d1531',x,y,1.8)}g.restore();P(g,0,'#ffd873',2.6)(d);
 for(const s of[-1,1])for(let i=0;i<5;i++)P(g,0,'#ffd873',1.8)(`M${s*66} ${(s<0?-37+w:-39-w)+i*3.2}l${s*9} ${2+Math.sin(t*6+i)*2}`);
 /* Bobo o'tiribdi */
 P(g,L(g,-20,-80,22,-40,'#2e8f97','#165b66'))('M-24 -38C-24 -48 -16 -52 -14 -62C-12 -72 12 -72 14 -62C16 -52 24 -48 24 -38C12 -32 -12 -32 -24 -38z');P(g,0,'#ffd873',2)('M0 -68L0 -38');P(g,'#d8433b')('M-15 -52h30v5h-30z');
 E(g,'#f0c29a',0,-79,11,11.5);P(g,'#fff')('M-10 -78C-11 -62 -5 -58 0 -57C5 -58 11 -62 10 -78C6 -72 -6 -72 -10 -78z');P(g,'#c98d6a')('M-2.5 -78h5l-1 4h-3z');E(g,'#2b1c12',-4.2,-81,1.5);E(g,'#2b1c12',4.2,-81,1.5);P(g,0,'#fff',2)('M-7 -85q3 -2 5 0M2 -85q3 -2 5 0');P(g,0,'#c4545a',1.4)('M-2.5 -69.5q2.5 2 5 0');P(g,'#20252b')('M-11 -85C-10 -98 10 -98 11 -85C5 -88 -5 -88 -11 -85z');P(g,0,'#fff',1.2)('M-9 -88C-4 -90 4 -90 9 -88M-5 -92q1.5 -3 3 0M2 -92q1.5 -3 3 0')},
vert:(g,t)=>{rope(g,14,-32,'#33302b');P(g,0,'#33302b',2.6)('M-34 -33H26M-22 -44L-24 -33M12 -44L14 -33');P(g,L(g,0,-80,0,-56,'#1fa3ab','#0c5f77'))('M18 -74L70 -72L70 -64L18 -54z');P(g,'#ffd24a')('M62 -72L76 -92L82 -90L76 -64L66 -64z');g.save();g.translate(75,-78);g.rotate(t*14);P(g,'rgba(40,50,60,.75)')('M-12 -1.500h24v3h-24zM-1.5 -12h3v24h-3z');g.restore();
 P(g,L(g,-20,-96,10,-42,'#4fd0d8','#1c8f92','#0c5f77'))('M-44 -62C-44 -84 -20 -92 2 -92C24 -92 34 -78 32 -62C30 -48 14 -43 -8 -43C-32 -43 -44 -48 -44 -62z');P(g,L(g,-40,-88,-8,-56,'#eaffff','#7fc6e6'))('M-41 -63C-41 -80 -24 -87 -8 -87L-8 -61C-18 -59 -32 -60 -41 -63z');P(g,0,'#0c5f77',2)('M-8 -88V-60');P(g,'#ffd24a')('M-42 -57C-20 -53 14 -53 32 -60L31 -55C14 -48 -20 -48 -41 -52z');P(g,'#dff7fb')('M0 -82h16q6 0 7 14h-23z');P(g,'#33302b')('M-8 -100h8v9h-8z');
 const k=Math.abs(Math.cos(t*22));P(g,'rgba(40,50,60,.28)')('M-76 -102C-40 -106 32 -106 68 -102C32 -98 -40 -98 -76 -102z');P(g,'#2b333b')(`M${-4-70*k} -103h${140*k}v3h${-140*k}z`)},
dirij:(g,t)=>{rope(g,20,-30,'#33302b');P(g,'#d8433b')('M50 -92L80 -116L84 -112L74 -84L84 -56L80 -52L50 -74z');P(g,'rgba(80,0,0,.25)')('M50 -83H77L84 -56L80 -52L50 -74z');
 g.save();g.clip(new Path2D('M-72 -84C-72 -108 -34 -118 0 -118S66 -104 72 -84C66 -64 34 -50 0 -50S-72 -60 -72 -84z'));g.fillStyle=L(g,0,-118,0,-50,'#fff6df','#f0d9a4','#c89c5c');g.fillRect(-75,-120,150,72);g.fillStyle='#1c8f92';g.fillRect(-75,-93,150,18);for(let i=-5;i<6;i++){g.fillStyle=i%2?'#ffd873':'#fff';g.beginPath();for(let k=0;k<16;k++){const a=k*Math.PI/8,r=k%2?3.5:7;g.lineTo(i*14+Math.cos(a)*r,-84+Math.sin(a)*r)}g.fill()}g.fillStyle=L(g,0,-118,0,-50,'rgba(255,255,255,.35)','rgba(255,255,255,0)','rgba(60,20,0,.28)');g.fillRect(-75,-120,150,72);g.restore();
 P(g,L(g,0,-52,0,-30,'#a5602c','#6b3813'))('M-30 -51H30C30 -36 22 -30 14 -30H-16C-26 -30 -30 -40 -30 -51z');for(const x of[-20,-7,6])P(g,'#ffe08a')(`M${x} -47h9v8h-9z`);g.save();g.translate(34,-42);const k=Math.abs(Math.cos(t*20))*13;P(g,'#33302b')(`M-4 -2h6v4h-6zM1 ${-k}h3v${2*k}h-3z`);g.restore()},
ufo:(g,t)=>{g.fillStyle=L(g,0,-48,0,2,'rgba(150,255,220,.75)','rgba(150,255,220,.12)');g.fill(new Path2D('M-18 -50H18L54 2H-54z'));
 P(g,L(g,-24,-100,24,-66,'rgba(220,250,255,.95)','rgba(120,200,235,.75)'))('M-27 -68C-27 -92 -14 -102 0 -102S27 -92 27 -68z');
 E(g,'#7ed957',0,-76,10,11);E(g,'#20252b',-4,-78,2.6,3.8,.3);E(g,'#20252b',4,-78,2.6,3.8,-.3);P(g,0,'#2f7d2a',1.4)('M-3 -70q3 2.5 6 0');P(g,0,'#7ed957',2)('M-4 -86L-8 -93M4 -86L8 -93');E(g,'#ffd24a',-8,-94,2.3);E(g,'#ffd24a',8,-94,2.3);E(g,'rgba(255,255,255,.55)',-15,-86,3,8,.4);
 P(g,L(g,0,-74,0,-46,'#c9b6f2','#7d5cc9','#4a3190'))('M-66 -60C-50 -76 50 -76 66 -60C50 -44 -50 -44 -66 -60z');P(g,'#5b3fa8')('M-27 -68C-14 -63 14 -63 27 -68L26 -65C12 -60 -12 -60 -26 -65z');for(let i=0;i<5;i++)E(g,Math.floor(t*5+i)%2?'#ffd24a':'#ff7aa8',-44+i*22,-57+(i==2?2:i%4?1.2:-1),4)}}})();
const IMG={ok:"/static/brand/bots/bobo.jpg?v=1",voy:"/static/brand/bots/bobo_voy.jpg?v=1"};
const pic=k=>`/static/brand/minora/${k}.webp?v=1`;
const HTML=t=>`<div id="mn-set"><div class="row"><button class="icon-btn" id="mn-sb" aria-label="${t.close}">‹</button><h1 class="grow">${t.t}</h1><button class="info-btn" id="mn-si" aria-label="info">i</button></div>
<div id="mn-stage"><canvas id="mn-c"></canvas></div>
<div class="field"><div class="seg seg-who" id="mn-who"><button data-v="bot"><img class="boti" src="/static/brand/bot.jpg?v=1" alt=""> ${t.bot}</button><button data-v="fr">👥 ${t.friend}</button></div></div>
<div class="field"><div class="label">${t.lvl}</div><div class="seg qd-3" id="mn-lvl">${t.lv.map((x,i)=>`<button data-v="${i}">${x}<small>${t.er[i]}</small></button>`).join("")}</div></div>
<div class="field"><div class="label">${t.look}</div><button class="shs-pick" id="mn-pick"><img id="mn-pw1" alt=""><img id="mn-pw2" alt=""><span class="grow" id="mn-pn"></span><span class="shs-ch">${t.change}</span></button></div>
<button class="btn" id="mn-play">${t.go}</button><button class="btn secondary" id="mn-res" hidden>${t.resume}</button>
<div class="sb-box" id="mn-bt" hidden></div><div id="mn-wait"><div class="vs"><div id="mn-w1"></div><b>VS</b><div id="mn-w2"></div></div><p id="mn-wl"></p><button class="btn" id="mn-send">${t.send}</button><p id="mn-wh"></p></div></div>
<div id="mn-sheet"><div class="card"><div class="label">${t.wt}</div><div class="qd-g" id="mn-w">${Object.keys(WORLDS).map((k,i)=>`<button data-v="${k}"><img src="${pic("w_"+k)}" alt="">${t.w[i]}</button>`).join("")}</div>
<div class="label">${t.kt}</div><div class="qd-g" id="mn-k">${Object.keys(KR).map((k,i)=>`<button data-v="${k}"><img src="${pic("k_"+k)}" alt="">${t.k[i]}</button>`).join("")}</div><button class="btn" id="mn-ok">${t.ok}</button></div></div>
<div id="mn-full"><button id="mn-back" aria-label="${t.close}">‹</button>
<div id="mn-hud"><div><span id="mn-n">0</span><small id="mn-m"></small></div><div id="mn-r"><div id="mn-lv"></div><span id="mn-sc"></span><small id="mn-ah"></small></div></div>
<button id="mn-mu" aria-label="sound"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/><path class="w1" d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/><path class="w0" d="M17 9l5 6M22 9l-5 6"/></svg></button>
<button id="mn-i" aria-label="info">i</button>
<div id="mn-pop"></div><div id="mn-wt"></div>
<div id="mn-bobo"><div id="mn-say"></div><div id="mn-rv"><img id="mn-bi" alt=""><span id="mn-av"></span><div><span id="mn-nm">${t.bobo}</span><b id="mn-rn"></b></div></div></div>
<div id="mn-end"><div id="mn-card"><img id="mn-ei" alt=""><h1 id="mn-et"></h1><p id="mn-vs"></p><p id="mn-ed"></p><p id="mn-eb"></p><div id="mn-bal"></div><div id="mn-top"></div><button id="mn-again">▶&nbsp; ${t.cont}</button><button id="mn-home" class="alt">🎲&nbsp; ${t.newg}</button><button id="mn-bye" class="alt">✕&nbsp; ${t.exitg}</button><button id="mn-share" class="lnk">${t.shareb}</button></div></div>
<div id="mn-ask"><div><h3>${t.ask}</h3><p id="mn-ap">${t.askp}</p><button id="mn-stay">${t.stay}</button><button id="mn-exit">${t.exit}</button></div></div></div>`;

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
const LIVES=[3,2,1],AIM=[[6,12],[9,18],[12,24]]; // daraja: imkonlar soni; Bobo necha qavatgacha quradi
let st={lv:1,w:'shahar',k:'kran'};try{Object.assign(st,JSON.parse(localStorage.getItem('minora')||'{}'))}catch(e){}
if(!WORLDS[st.w])st.w='shahar';if(!(st.k in KR))st.k='kran';if(!LIVES[st.lv])st.lv=1;TH=WORLDS[st.w];
let D=null;const lvl=()=>D?D.s.lv:st.lv,nm=(k,n)=>X[k].replace('{n}',n);
let full=false,R=null,fly=null; // full - o'yin ketyapti (aks holda menyudagi namuna); R - Boboning minorasi; fly - qavatni tashlab ketayotgan kran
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
function say(k,force){if(D)return;const L=SAY[k];const i=LAST[k]===undefined?(k=='off'?0:Math.random()*L.length|0):(LAST[k]+1)%L.length;LAST[k]=i;const el=$('say');el.textContent=L[i];el.classList.add('on');$('bi').src=k=='miss'||k=='sway'?IMG.voy:IMG.ok;clearTimeout(sayT);sayT=later(()=>{el.classList.remove('on');$('bi').src=IMG.ok},2300);idle=0}
function pop(s){const el=$('pop');el.textContent=s;el.classList.remove('on');void el.offsetWidth;el.classList.add('on')}
function hud(){if(D){const r=mine();$('n').textContent=r.n;$('m').textContent=`${t_('fl',r.n)} · ${r.n*3} m`;$('sc').textContent=r.ball+' '+t_('pts');$('ah').textContent=X.evn+' '+r.even+'%';lamps();return}$('n').textContent=F.length;$('m').textContent=`${t_('fl',F.length)} · ${F.length*3} m`;$('sc').textContent=score+' '+t_('pts');$('ah').textContent=aholi?aholi+' '+t_('ppl'):'';$('lv').innerHTML='';lamps()}
const lamps=()=>$('lv').innerHTML=LIVES.slice(lvl()).map((_,i)=>`<i class="${i<lives?'':'x'}"></i>`).join('');
let inn=1; /* kran tepadan kirib keladi: 1 dan 0 gacha */
function fresh(){inn=1;b={m:'swing',v:!F.length?0:F.length%12==11?6:D?1+(F.length*7+(F.length>>2)+D.round*3)%4:F.length%8==7?5:1+(Math.random()*4|0),ph:Math.random()*6.28,x:0,y:0,vx:0,vy:0,r:0,a:0}}
let gen=0;
function reset(){gen++;F=[];lives=LIVES[lvl()];fly=null;score=combo=lean=cam=t=shake=0;cx=W/2;A=0;parts=[];ppl=[];aholi=0;over=false;dome=null;fresh();hud();$('end').classList.remove('on');idle=0;$('wt').textContent='';if(D)return;rival();say('start');begin()}
/* --- Bobo ham o'z minorasini quradi: balandligi oldindan tanlanadi, xatolari yo'l-yo'lakay chiqadi --- */
function rival(){const[a,z]=AIM[st.lv],aim=a+(Math.random()*(z-a+1)|0);R={n:0,score:0,aim,miss:Array.from({length:LIVES[st.lv]-1},()=>1+(Math.random()*(aim-1)|0)),next:2.5,done:false};rshow()}
function rshow(){$('rn').textContent=R.n+' '+t_('fl',R.n)+(R.done?' · '+X.rdone:'')}
function rstep(d){if(D||R.done||(R.next-=d)>0)return;const i=R.miss.indexOf(R.n);if(R.n>=R.aim)R.done=true;else if(i>=0)R.miss.splice(i,1);else{R.n++;R.score+=9+(Math.random()*16|0)}
 R.next=over?Math.min(.14,1.6/(R.aim-R.n+1)):2.2+Math.random()*1.5;rshow()}
/* --- menyudagi namuna --- */
function demo(){gen++;full=false;over=false;TH=WORLDS[st.w];F=[0,4,3].map((v,i)=>({x:W/2+[0,5,-4][i],v}));score=combo=lean=cam=t=shake=A=0;cx=W/2;ppl=[];parts=[];dome=fly=null;b={m:'swing',v:2,ph:2.6,x:0,y:0,vx:0,vy:0,r:0,a:0}}

/* --- qavat rasmlari: bir marta chiziladi, keyin tayyor rasm ishlatiladi --- */
function arch(c,x,y,w,h){c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+h*.45);c.quadraticCurveTo(x+w*.04,y+h*.16,x+w/2,y);c.quadraticCurveTo(x+w*.96,y+h*.16,x+w,y+h*.45);c.lineTo(x+w,y+h);c.closePath()}
function win(c,x,y,w,h,lit){lit=lit||TH.lit;c.fillStyle='#fbe7bf';arch(c,x-4,y-5,w+8,h+5);c.fill();c.fillStyle='#8d4f22';arch(c,x-1.5,y-1.5,w+3,h+1.5);c.fill();const q=c.createLinearGradient(0,y,0,y+h);lit?(q.addColorStop(0,'#fff2b0'),q.addColorStop(1,'#f7a83c')):(q.addColorStop(0,'#1d5f8a'),q.addColorStop(1,'#6cc3da'));c.fillStyle=q;arch(c,x,y,w,h);c.fill();c.strokeStyle='#8d4f22';c.lineWidth=1.8;c.beginPath();c.moveTo(x+w/2,y+2);c.lineTo(x+w/2,y+h);c.moveTo(x,y+h*.52);c.lineTo(x+w,y+h*.52);c.stroke();if(!lit){c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.moveTo(x+3,y+h*.95);c.lineTo(x+3,y+h*.62);c.lineTo(x+w*.42,y+h*.56);c.fill()}}
function tiles(c,y,h){const T4=TH.t||['#0f6f86','#f6e3b4','#38c1c4','#0b4f70'];c.fillStyle=T4[0];c.fillRect(0,y,FW,h);for(let i=0;i<8;i++){const x=7+i*14,m=y+h/2,r=h*.42;c.fillStyle=i%2?T4[1]:T4[2];c.beginPath();for(let k=0;k<16;k++){const a=k*Math.PI/8,q=k%2?r*.55:r;c.lineTo(x+Math.cos(a)*q,m+Math.sin(a)*q)}c.fill();c.fillStyle=T4[3];c.beginPath();c.arc(x,m,r*.28,0,7);c.fill()}c.fillStyle='rgba(255,255,255,.35)';c.fillRect(0,y,FW,1.2);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,y+h-1.4,FW,1.4)}
function wall(c,a,d){if(TH.w&&a!='#ffd65c')[a,d]=TH.w;const q=c.createLinearGradient(0,0,FW,0);q.addColorStop(0,a);q.addColorStop(.55,a);q.addColorStop(1,d);c.fillStyle=q;c.fillRect(0,0,FW,FH);c.strokeStyle='rgba(110,60,20,.16)';c.lineWidth=.8;for(let y=6,j=0;y<FH;y+=6,j++){c.beginPath();c.moveTo(0,y);c.lineTo(FW,y);c.stroke();for(let x=j%2?0:7;x<FW;x+=14){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+6);c.stroke()}}}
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
 cache=DRAW.map(f=>mk(FW,FH,c=>{c.beginPath();c.roundRect(0,0,FW,FH,3);c.clip();f(c);c.fillStyle='rgba(60,25,5,.22)';c.fillRect(0,FH-3,FW,3);c.fillStyle='rgba(70,30,10,.16)';c.fillRect(FW-9,0,9,FH);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(0,0,2.4,FH);if(TH.snow){c.fillStyle='#fff';c.beginPath();c.moveTo(0,0);c.lineTo(FW,0);c.lineTo(FW,7);for(let i=7;i>=0;i--)c.quadraticCurveTo(i*16+8,i%2?17:11,i*16,6);c.fill()}if(TH.dim){c.fillStyle='rgba(20,20,90,'+TH.dim+')';c.globalCompositeOperation='multiply';c.fillRect(0,0,FW,FH);c.globalCompositeOperation='source-over'}}));
 roof=mk(FW,96,c=>{c.fillStyle='#e9c188';c.fillRect(14,74,84,22);c.save();c.translate(0,74);c.beginPath();c.rect(14,0,84,12);c.clip();tiles(c,0,12);c.restore();const q=c.createLinearGradient(20,0,92,0);q.addColorStop(0,'#5fdcd8');q.addColorStop(.45,'#1fa3ab');q.addColorStop(1,'#0c5f77');c.fillStyle=q;c.beginPath();c.moveTo(20,74);c.bezierCurveTo(6,44,34,30,56,12);c.bezierCurveTo(78,30,106,44,92,74);c.fill();c.strokeStyle='rgba(8,70,90,.45)';c.lineWidth=1.6;[-26,-13,0,13,26].forEach(d=>{c.beginPath();c.moveTo(56+d,74);c.quadraticCurveTo(56+d*1.45,42,56,13);c.stroke()});c.strokeStyle='#f4c95a';c.lineWidth=2.4;c.beginPath();c.moveTo(56,13);c.lineTo(56,2);c.stroke();c.fillStyle='#f4c95a';c.beginPath();c.arc(56,5,3.4,0,7);c.fill()})}

/* --- fon --- */
const SKY=()=>[[0,...(TH.sky||[[92,190,225],[255,226,178]])],[12,[66,150,214],[190,228,240]],[28,[232,120,92],[255,205,128]],[45,[60,40,104],[222,104,110]],[70,[12,18,52],[54,46,110]],[130,[4,6,22],[20,22,62]]];
function sky(n){const L=SKY();let i=0;while(i<L.length-2&&L[i+1][0]<n)i++;const a=L[i],z=L[i+1],k=Math.max(0,Math.min(1,(n-a[0])/(z[0]-a[0])));return[mix(a[1],z[1],k),mix(a[2],z[2],k)]}
const stars=[...Array(70)].map((_,i)=>[(i*97.3)%W,(i*53.7)%900,.6+(i%3)*.5]);
const clouds=[...Array(26)].map((_,i)=>({x:(i*143)%560-80,y:330+i*170+(i*61)%90,s:.7+(i*37%60)/80,v:4+(i%4)*3}));
function cloud(x,y,s,a){g.globalAlpha=a;g.fillStyle='#fff';g.beginPath();[[0,0,20],[22,-9,24],[48,-3,20],[66,4,13],[-17,5,13]].forEach(([p,q,r])=>{g.moveTo(x+(p+r)*s,y+q*s);g.arc(x+p*s,y+q*s,r*s,0,7)});g.fill();g.globalAlpha=1}
let VX=0; /* 400 lik maydonning ikki yonidagi ortiqcha joy */
const wide=f=>{f();if(VX>0)for(const x of[-40,2*W+40]){g.save();g.translate(x,0);g.scale(-1,1);f();g.restore()}};
const gy=()=>H-(full?150:40)+cam; /* yer sathi ekranda */
function back(){const n=cam/FH,[a,z]=sky(n);let q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,rgb(a));q.addColorStop(1,rgb(z));g.fillStyle=q;g.fillRect(-20-VX,-20,W+40+VX*2,H+40);
 const sa=TH.night?1:Math.max(0,Math.min(1,(n-38)/22));if(sa){g.fillStyle='#fff';stars.forEach(([q,y,r],i)=>{const x=q/W*(W+VX*2)-VX;g.globalAlpha=sa*(.55+.45*Math.sin(t*1.6+i));g.beginPath();g.arc(x,(y+cam*.05)%H,r,0,7);g.fill()});g.globalAlpha=1;g.fillStyle='#fff4d2';g.beginPath();g.arc(318,150,30*sa,0,7);g.fill();g.fillStyle=rgb(a);g.beginPath();g.arc(331,142,27*sa,0,7);g.fill()}
 else{const y=130+cam*.12;g.fillStyle='rgba(255,246,205,.35)';g.beginPath();g.arc(310,y,52,0,7);g.fill();g.fillStyle='#fff2b8';g.beginPath();g.arc(310,y,34,0,7);g.fill()}
 const G=gy();
 /* tog'lar */
 const m=G-cam*.55;if(m<H+260)wide(()=>{g.fillStyle=TH.m||'#8fb8cf';g.beginPath();g.moveTo(-20,m);[[-20,-90],[45,-165],[95,-120],[165,-215],[225,-140],[290,-190],[350,-125],[420,-160],[420,0]].forEach(p=>g.lineTo(p[0],m+p[1]));g.lineTo(420,m+400);g.lineTo(-20,m+400);g.fill();g.fillStyle='#f4fbff';[[45,-165],[165,-215],[290,-190]].forEach(([x,y])=>{g.beginPath();g.moveTo(x,m+y);g.lineTo(x+21,m+y+29);g.lineTo(x+7,m+y+23);g.lineTo(x-4,m+y+33);g.lineTo(x-19,m+y+30);g.fill()})})
 /* shahar: gumbazlar */
 const s=G-cam*.28;if(s<H+200)wide(()=>{g.fillStyle=TH.c||'#d9b98d';g.fillRect(-20,s-52,W+40,460);[[22,64,36],[96,46,26],[300,58,32],[372,74,40]].forEach(([x,h,r])=>{g.fillStyle=TH.c||'#cfa877';g.fillRect(x-r,s-h,r*2,h+20);g.fillStyle=TH.d||'#2f9fa8';g.beginPath();g.moveTo(x-r*.85,s-h);g.bezierCurveTo(x-r*1.2,s-h-r,x-r*.3,s-h-r*1.2,x,s-h-r*1.7);g.bezierCurveTo(x+r*.3,s-h-r*1.2,x+r*1.2,s-h-r,x+r*.85,s-h);g.fill();g.fillStyle='rgba(10,60,80,.22)';g.beginPath();g.moveTo(x,s-h);g.lineTo(x,s-h-r*1.7);g.bezierCurveTo(x+r*.3,s-h-r*1.2,x+r*1.2,s-h-r,x+r*.85,s-h);g.fill()});[[62,150],[340,128]].forEach(([x,h])=>{g.fillStyle=TH.c||'#c79a63';g.beginPath();g.moveTo(x-11,s);g.lineTo(x-7,s-h);g.lineTo(x+7,s-h);g.lineTo(x+11,s);g.fill();g.fillStyle=TH.d||'#2f9fa8';[.3,.55,.8].forEach(k=>g.fillRect(x-9,s-h*k,18,6));g.fillRect(x-10,s-h-8,20,9)})})
 clouds.forEach(c=>{const y=G-c.y+(cam*.15);if(y>-60&&y<H+60)cloud(((c.x+t*c.v)%(560+VX*2)+560)%(560+VX*2)-80-VX,y,c.s,sa?.25:.85)})}
function ground(){const G=gy();if(G>H+40)return;const X=W/2-cx;g.save();g.translate(X,0);
 g.fillStyle=TH.g?TH.g[0]:'#5d9c4b';g.fillRect(-400,G,1200,300);g.fillStyle=TH.g?TH.g[1]:'#76b65a';g.fillRect(-400,G,1200,9);g.fillStyle=TH.g?TH.g[2]:'#c9b79a';g.fillRect(-400,G+34,1200,30);g.fillStyle=TH.g?TH.g[3]:'#b5a283';g.fillRect(-400,G+60,1200,4);
 [[-40,1],[52,.9],[352,1.05],[440,.9]].forEach(([x,s])=>{if(D&&full&&x>300)return;g.fillStyle='#7a4a22';g.fillRect(x-4*s,G-34*s,8*s,36*s);g.fillStyle=TH.leaf?TH.leaf[0]:'#3c7f3e';g.beginPath();[[0,58,27],[-18,42,18],[18,42,18]].forEach(([p,q,r])=>{g.moveTo(x+(p+r)*s,G-q*s);g.arc(x+p*s,G-q*s,r*s,0,7)});g.fill();g.fillStyle=TH.leaf?TH.leaf[1]:'#5aa352';g.beginPath();g.arc(x-7*s,G-64*s,16*s,0,7);g.fill()});
 g.restore()}
function floor(i,x,y,r){g.save();g.translate(x,y);if(r)g.rotate(r);g.drawImage(cache[i],-FW/2,-FH/2,FW,FH);g.restore()}
const sx=x=>x-cx+W/2,sy=y=>gy()-y;
/* --- do'st bilan bahs: hisob, raqib minorasi --- */
const even=d=>{d=Math.abs(d);return d<8?1:Math.max(0,1-(d-8)/50)}; // app/duel.py dagi bilan bir xil
const mine=()=>{const e=D.log.filter(m=>m[0]=='f').map(m=>even(m[2])),s=e.reduce((a,z)=>a+z,0);return{n:e.length,ball:Math.round(10*e.length+5*s),even:e.length?Math.round(100*s/e.length):100}};
const started=()=>!D||performance.now()>=D.go;
const Q=.56; // do'stning minorasi shuncha marta kichik (uzoqroqda)
function emit(e){D.log.push(e);D.c.send({type:'ev',round:D.round,i:D.log.length-1,e});hud()}
function foe(log){D.f={F:[],q:[],got:0,cx:W/2,ph:1,a:null};feed(log,true)}
function feed(log,now){const f=D.f;log.slice(f.got).forEach(e=>{f.got++;now?e[0]=='f'&&f.F.push({x:e[1],v:e[3]}):f.q.push(e)});if(now&&f.F.length)f.cx=f.F[f.F.length-1].x;badge()}
const fv=n=>!n?0:n%12==11?6:1+(n*7+(n>>2)+D.round*3)%4;
function fstep(d){const f=D.f,L=f.F[f.F.length-1];f.ph+=d*1.9;f.cx+=((L?L.x:W/2)-f.cx)*Math.min(1,d*3);
 if(!f.a&&f.q.length){const e=f.q.shift();f.a={e,k:0}}
 if(f.a){f.a.k+=d/(f.a.e[0]=='m'?.7:.38)*(f.q.length>1?3:1);if(f.a.k>=1){if(f.a.e[0]=='f')f.F.push({x:f.a.e[1],v:f.a.e[3]});f.a=null;badge()}}}
function friend(){const f=D.f,h=FH*Q,w=FW*Q,n=f.F.length,X0=W-64+Math.min(VX,60),px=x=>X0+(x-f.cx)*Q,G=gy();
 let y=H-150+cam*Q;const lo=H*.36,hi=H-150;y+=Math.max(0,lo-(y-n*h))+Math.min(0,hi-(y-n*h));if(cam<1)y=Math.max(y,G);
 if(y<G){g.fillStyle=TH.g?TH.g[3]:'#7fae63';g.fillRect(-20-VX,y,W+40+VX*2,G-y+2)}
 g.save();f.F.forEach((q,i)=>{const t=y-(i+1)*h;if(t<H+40&&t>-80)g.drawImage(cache[q.v],px(q.x)-w/2,t,w,h)});
 const T=y-n*h,o=D.s.opp;if(o.done&&!f.a&&!f.q.length){if(n)g.drawImage(roof,px(f.F[n-1].x)-w/2,T-95*Q,w,96*Q)}
 else if(started()){const cX=X0+Math.sin(f.ph)*24,cY=T-h*1.9;g.save();g.translate(cX,cY);g.scale(Q,Q);craneOf(o.look in KR?o.look:'kran',-400);g.restore();
  if(!f.a)g.drawImage(cache[fv(n)],cX-w/2,cY,w,h);
  else{const k=f.a.k,e=f.a.e,m=e[0]=='m',x=m?cX+k*46:cX+(px(e[1])-cX)*Math.min(1,k*2);g.save();g.translate(x,cY+h/2+(m?k*k*(H*.6):k*k*h*.9));g.rotate(m?k*2.4:0);g.globalAlpha=m?1-k*.6:1;g.drawImage(cache[m?fv(n):e[3]],-w/2,-h/2,w,h);g.restore()}}
 g.restore()}
function badge(){const o=D&&D.s.opp;if(!o)return;const n=D.f?D.f.F.length:o.n;$('nm').textContent=o.name;$('rn').textContent=n+' '+t_('fl',n)+(o.done?' · '+X.rdone:!o.on?' · '+X.off:'')}
function craneOf(k,up){if(KR[k]){g.scale(.92,.92);KR[k](g,t);return}g.strokeStyle='#33302b';g.lineWidth=2.6;g.beginPath();g.moveTo(0,up);g.lineTo(0,-22);g.stroke();g.lineWidth=2;g.beginPath();g.moveTo(-FW*.42,1);g.lineTo(0,-22);g.lineTo(FW*.42,1);g.stroke();g.fillStyle='#f0a92e';g.beginPath();g.roundRect(-9,-33,18,14,4);g.fill()}
function crane(x,y){if(KR[st.k]){g.save();g.translate(x,y);g.scale(.92,.92);KR[st.k](g,t);g.restore();return}
 g.strokeStyle='#33302b';g.lineWidth=2.6;g.beginPath();g.moveTo(W/2,Math.min(-10,y-40));g.lineTo(x,y-22);g.stroke();g.lineWidth=2;g.beginPath();g.moveTo(x,y-22);g.lineTo(x-FW*.42,y+1);g.moveTo(x,y-22);g.lineTo(x+FW*.42,y+1);g.stroke();g.fillStyle='#f0a92e';g.beginPath();g.roundRect(x-9,y-33,18,14,4);g.fill();g.fillStyle='rgba(90,50,0,.35)';g.fillRect(x-9,y-23,18,3)}
function draw(){g.setTransform(K,0,0,K,VX*K,0);if(shake>0)g.translate(Math.sin(t*70)*shake,Math.cos(t*61)*shake*.6);back();birds();varrak();if(D&&full)friend();ground();
 F.forEach((f,i)=>{const y=sy(i*FH+FH/2);if(y>-80&&y<H+80)floor(f.v,sx(f.x+off(i)),y,A*Math.cos(t*1.25)*.0006*i/Math.max(8,F.length))});
 if(dome)g.drawImage(roof,sx(F[F.length-1].x+off(F.length-1))-FW/2,sy(top()+dome.y)-95,FW,96);
 ppl.forEach(person);
 /* kran */
 if(!over){if(b.m=='swing')started()&&crane(sx(b.x),sy(b.y+FH/2));else if(fly)crane(sx(fly.x),sy(fly.y));
 if(!D||b.m!='swing'||started())floor(b.v,sx(b.x),sy(b.y),b.r)}
 if(TH.snow||TH.petal){g.fillStyle=TH.snow?'#fff':'#ff9dbd';for(let i=0;i<46;i++){const y=(i*71+t*30)%H,x=(i*89+Math.sin(t+i)*16+400)%(W+VX*2)-VX;g.globalAlpha=.85;g.beginPath();TH.snow?g.arc(x,y,1.4+i%3,0,7):g.ellipse(x,y,3.4,1.9,i,0,7);g.fill()}g.globalAlpha=1}parts.forEach(p=>{g.globalAlpha=Math.max(0,p.l);g.fillStyle=p.c;g.beginPath();g.arc(sx(p.x),sy(p.y),p.s,0,7);g.fill()});g.globalAlpha=1}
function burst(x,y,n,cs,v){for(let i=0;i<n;i++){const a=Math.random()*6.28;parts.push({x:x+(Math.random()-.5)*FW,y,vx:Math.cos(a)*v*Math.random(),vy:Math.abs(Math.sin(a))*v*Math.random(),l:1,s:2+Math.random()*4,c:rnd(cs)})}}
function lose(){lives--;combo=0;if(D)emit(['m']);hud();snd('miss',.55);if(lives>0)say('miss',1);o.buzz('error');if(lives<=0)finish();else fresh()}
let sent=false;
function finish(){over=true;if(R)R.next=Math.min(R.next,.5);if(F.length)dome={y:260,v:0};if(D){later(()=>{if(D&&D.s.state=='play'&&over)$('wt').textContent=nm('fin',D.s.opp.name)},1300);return}
 const n=F.length,rec=n>best,g0=gen;if(rec)best=n;
 const bob=R,sum=()=>Math.sign(n-bob.n||score-bob.score);let saved=null;$('bal').innerHTML='';
 const show=()=>{if(g0!=gen)return;if(!R.done){later(show,150);return}const w=sum();saved=send(n,['loss','draw','win'][w+1]);$('et').textContent=w>0?X.won:w<0?X.lost:X.draw;$('vs').textContent=`${X.you}: ${n} ${t_('fl',n)} · ${X.bobo}: ${R.n} ${t_('fl',R.n)}`;$('ed').textContent='«'+t_(w>0?'e3':n>=12?'e4':n>=5?'e2':'e1')+'»';$('ei').src=w<0?IMG.ok:IMG.voy;$('eb').textContent=(rec&&n?t_('rec')+' ':'')+`${score} ${t_('pts')} · ${aholi} ${t_('ppl')}`;$('top').textContent='';snd(w>0?'win':'end',.6);$('end').classList.add('on');saved.then(d=>{if(alive&&g0==gen&&d)table(d)})};later(show,1700)}
function table(d){$('bal').innerHTML=o.bal(d.bal);best=Math.max(best,d.best);const T=$('top');T.textContent='';if(!d.rows.length)return;const h=document.createElement('b');h.textContent=t_('top');T.append(h);
 const row=(p,x,me)=>{const e=document.createElement('div');if(me)e.className='me';[p,x.name,x.best].forEach(v=>{const s=document.createElement('span');s.textContent=v;e.append(s)});T.append(e)};
 d.rows.forEach((x,i)=>row(i+1,x,x.me));if(d.place>d.rows.length)row(d.place,{name:t_('you'),best:d.best},true)}
const send=(n,res,left)=>{sent=true;return o.api('/minora/finish',{method:'POST',body:{floors:n,score,people:aholi,lv:st.lv,res,left:!!left}}).catch(()=>null)};
function begin(){sent=false;o.api('/minora/start',{method:'POST',body:{}}).then(d=>{if(alive)best=Math.max(best,d.best)}).catch(()=>{})}
function land(){const T=F.length?F[F.length-1]:null,tx=T?T.x+off(F.length-1):b.x,d=b.x-tx,a=Math.abs(d);
 if(T&&a>FW*.52){if(a<FW*.98){b.m='topple';b.a=Math.sign(d)*3.2;b.vx=Math.sign(d)*70;b.vy=60;lean=Math.min(1,lean+.08)}else b.miss=1;return}
 const gold=b.v==5,tea=b.v==6;
 const ok=a<8;F.push({x:T?T.x+(ok?0:d):b.x,v:b.v});if(D)emit(['f',+F[F.length-1].x.toFixed(1),+(T?d:0).toFixed(1),b.v]);shake=ok?1.5:3;o.buzz(ok?'light':'medium');
 if(T&&ok){combo++;score+=(10+combo*5)*(gold?3:1);snd('land',.8);snd('perf',.5,Math.min(2,.9+combo*.09),.04);lean=Math.max(0,lean-.07);burst(b.x,top()-FH,16,['#ffe28a','#fff','#57d6d3'],170);if(gold){pop(t_('p_gold'));say('gold',1);snd('gold',.6,1,.1);burst(b.x,top()-FH/2,40,['#ffd23f','#fff3b8','#ffae00'],320)}else if(tea){say('tea',1);const add=lives<LIVES[lvl()];if(add)lives++;pop(t_(add?'p_tea1':'p_tea'));snd('gold',.6,1.1,.1)}else pop(t_('p_ok')+(combo>1?' x'+combo:''));if(!gold&&!tea){if(combo%7==0)say('laugh');else if(combo%3==1)say('perfect')}}
 else{combo=0;score+=T?Math.max(3,10-Math.round(a/9)):10;snd('land',1,.86);if(T){lean=Math.min(1,lean+a/FW*.34);burst(b.x,top()-FH,8,['#d9b98d','#c79a63'],90);if(a>FW*.2)say('off',1)}}
 if(lean>.6&&Math.random()<.35)say('sway');
 const mk=MARK.find(m=>m[0]==F.length);guests(ok?3+Math.min(3,combo):T?(a<FW*.26?2:1):2);if(mk){const g0=gen;later(()=>{if(g0!=gen)return;pop(mk[1]);if(mk[0]==16)say('kalon')},ok?900:0)};hud();fresh()}
function step(d){t+=d;if(full)rstep(d);if(full&&D)fstep(d);inn=Math.max(0,inn-d*2.6);if(fly){fly.v+=900*d;fly.y+=fly.v*d}shake=Math.max(0,shake-d*12);A+=((full&&F.length>3?Math.min(46,2+F.length*.32+lean*34):0)-A)*Math.min(1,d*1.5);
 const L=F[F.length-1];if(full)cam+=((Math.max(0,top()-(H*.36)))-cam)*Math.min(1,d*4);cx+=((L?L.x:W/2)-cx)*Math.min(1,d*3);
 if(!over){if(full)idle+=d;if(idle>9&&F.length&&b.m=='swing')say('idle');if(b.m=='swing'){const n=F.length,w=1.55+Math.min(1.25,n*.03),R=Math.min(128,86+n*1.6);b.ph+=d*w;const s=Math.sin(b.ph);b.x=cx+s*R;b.vx=0;b.y=(full?cam+H-150-Math.max(H*.2,insetTop/S+128)-14:290)+s*s*14+inn*inn*190;b.r=-Math.cos(b.ph)*.05}
 else{b.vy-=1500*d;b.y+=b.vy*d;b.x+=b.vx*d;if(b.m=='topple')b.r+=b.a*d;else b.r*=.9;
  if(b.m=='fall'&&!b.miss&&b.y-FH/2<=top()){b.y=top()+FH/2;land()}
  else if(b.y<Math.max(-10,cam-260)){burst(b.x,Math.max(0,cam-150),18,['#d9b98d','#c79a63','#8d4f22'],220);shake=5;lose()}}}
 if(dome){dome.v-=900*d;dome.y+=dome.v*d;if(dome.y<0){dome.y=0;dome.v=Math.abs(dome.v)>60?-dome.v*.25:0}}
 ppl.forEach(p=>{p.w-=d;if(p.w>0)return;p.fade+=d*3;const f=F[p.f],tx=f.x+off(p.f),ty=p.f*FH+FH*.42,dx=tx-p.x,dy=ty-p.y,q=Math.hypot(dx,dy);if(q<14){p.in=1;aholi++;score+=1;hud();snd('in',.25,1.5+Math.random()*.4);return}const v=Math.min(150,60+q)*d;p.x+=dx/q*v+Math.sin(t*3+p.k)*.25;p.y+=dy/q*v});ppl=ppl.filter(p=>!p.in);
 parts=parts.filter(p=>(p.l-=d*1.3)>0);parts.forEach(p=>{p.vy-=420*d;p.x+=p.vx*d;p.y+=p.vy*d})}
let K=1,insetTop=0;function size(){const r=cv.parentElement.getBoundingClientRect(),dp=Math.min(2.5,devicePixelRatio||1);if(!r.width)return;S=Math.min(r.width/W,r.height/(full?560:470));VX=(r.width/S-W)/2;insetTop=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--st'))||0;H=r.height/S;cv.style.width=r.width+'px';cv.style.height=r.height+'px';cv.width=r.width*dp;cv.height=r.height*dp;K=S*dp;bake()}
const ro=new ResizeObserver(size);
function tap(){if(!full)return;audio();if(over||b.m!='swing'||!started())return;fly={x:b.x,y:b.y+FH/2,v:0};snd('drop',.35);b.m='fall';b.vy=0}
const press=e=>{if(full&&!e.target.closest('#mn-end,button')){e.preventDefault();tap()}};
root.addEventListener('pointerdown',press);
const key=e=>{if(e.code=='Space'&&full&&!over){e.preventDefault();tap()}};addEventListener('keydown',key);
const mu=()=>$('mu').classList.toggle('off',!o.sound());mu();
const store=()=>{try{localStorage.setItem('minora',JSON.stringify(st))}catch(e){}};
const mark=(id,v)=>$(id).querySelectorAll('button').forEach(e=>e.classList.toggle('on',e.dataset.v==v));
const pick=(id,f)=>$(id).addEventListener('click',e=>{const q=e.target.closest('button');if(!q)return;f(q.dataset.v);mark(id,q.dataset.v);store();o.buzz('light')});
const look=()=>{$('pw1').src=pic('w_'+st.w);$('pw2').src=pic('k_'+st.k);$('pn').textContent=X.w[Object.keys(WORLDS).indexOf(st.w)]+' · '+X.k[Object.keys(KR).indexOf(st.k)]};
const sheet=on=>$('sheet').classList.toggle('on',on);
$('pick').onclick=()=>{$('set').scrollTo({top:0,behavior:'smooth'});sheet(true);o.buzz('light')};$('ok').onclick=()=>sheet(false);$('sheet').onclick=e=>{if(e.target==$('sheet'))sheet(false)};
pick('lvl',v=>{st.lv=+v});pick('w',v=>{st.w=v;TH=WORLDS[v];bake();look()});pick('k',v=>{st.k=v;inn=1;look()});
mark('lvl',st.lv);mark('w',st.w);mark('k',st.k);look();
let who='bot';const setWho=v=>{who=v;mark('who',v);$('play').textContent=v=='fr'?X.call:X.go};
$('who').onclick=e=>{const q=e.target.closest('button');if(q){setWho(q.dataset.v);o.buzz('light')}};setWho('bot');
function arena(){sheet(false);full=true;root.classList.add('play');root.classList.toggle('duel',!!D);$('full').prepend(cv);size();reset()}
function play(){audio();if(who=='fr'){$('play').disabled=true;o.api('/duel',{method:'POST',body:{game:'minora',lv:st.lv}}).then(d=>{if(alive)join(d.code)}).catch(e=>o.toast(e.message)).finally(()=>$('play').disabled=false);return}
 arena();$('nm').textContent=X.bobo;pop(t_('tap'))}
/* --- do'st bilan: ulanish, kutish oynasi, sanoq, natija --- */
const keep=c=>{try{c?localStorage.setItem('duel',JSON.stringify({c,at:Date.now()})):localStorage.removeItem('duel')}catch(e){}$('res').hidden=true};
function join(code){keep(code);D={code,s:{lv:st.lv,state:'wait',opp:null},round:0,log:[],go:0,n:9,f:null};waitView();D.c=window.Duel.join(o,code,st.k,{state:onState,ev:m=>{if(D&&m.round==D.round&&D.f&&m.i==D.f.got){D.s.opp.lives=m.lives;feed([...Array(m.i),m.e])}},
 dead:(m,c)=>{keep();o.toast(o.err(m,c));quit()},net:ok=>{if(D&&full&&!ok)pop(X.conn)}})}
const face=(p,el)=>{el.innerHTML=o.avatar(p.name,p.photo)+'<span></span>';el.lastChild.textContent=p.name};
function waitView(){root.classList.add('wait');const s=D.s,me=s.you||o.me();face(me,$('w1'));if(s.opp)face(s.opp,$('w2'));else $('w2').innerHTML='<i class="q">?</i><span>'+X.waiting+'</span>';
 $('wl').textContent=X.lv[s.lv]+' · '+X.er[s.lv];$('send').hidden=!!s.opp;$('wh').textContent=!s.you?X.conn:s.opp?nm('wback',s.opp.name):X.whint}
function onState(s){if(!alive||!D)return;const was=D.s;D.s=s;const run=s.state=='count'||s.state=='play';
 if(s.state=='wait'){if(full)toMenu();waitView();return}
 if(s.round!=D.round||!full){const back=s.you.log;D.round=s.round;D.log=back.slice();D.shown=0;root.classList.remove('wait');arena();foe(s.opp.log);$('av').innerHTML=o.avatar(s.opp.name,s.opp.photo);
  back.forEach(e=>{if(e[0]=='f')F.push({x:e[1],v:e[3]})});lives=s.you.lives;if(F.length){cx=F[F.length-1].x;cam=Math.max(0,top()-H*.36)}fresh();hud();if(s.you.done&&run){over=true;$('wt').textContent=nm('fin',s.opp.name)}}
 else{feed(s.opp.log);for(let i=s.you.log.length;i<D.log.length&&run;i++)D.c.send({type:'ev',round:D.round,i,e:D.log[i]})}
 if(s.state=='count'){D.go=performance.now()+s.go*1000;D.n=9}
 badge();if(s.state=='end'){over=true;$('wt').textContent='';$('ask').classList.remove('on');if(!D.shown){D.shown=1;const r=D.round;later(()=>{if(D&&D.round==r&&D.s.state=='end')card()},was.state=='end'||s.opp.left||s.you.left?0:1200)}else card()}}
function counter(){if(!D||!full||D.n<0)return;const k=Math.ceil((D.go-performance.now())/1000);if(k<D.n){D.n=k;if(k>0){if(k<4){pop(k);root.classList.add('cnt');snd('land',.6,1.3)}}else{D.n=-1;root.classList.remove('cnt');if(D.s.state!='end'&&!F.length){pop(X.go1);snd('perf',.6);o.buzz('medium')}}}}
function card(){const s=D.s,y=s.you,p=s.opp;$('ei').hidden=true;$('et').textContent=s.res>0?X.won:s.res<0?nm('flost',p.name):X.draw;$('vs').textContent=y.left?X.mygone:p.left?nm('gone',p.name):'';
 const T=$('top');T.textContent='';[['',X.you,p.name],[t_('fl',5).replace(/^./,c=>c.toUpperCase()),y.n,p.n],[X.evn,y.even+'%',p.even+'%'],[X.tot,y.ball,p.ball]].forEach((r,i)=>{const e=document.createElement('div');e.className='du'+(i==3?' me':'');r.forEach(v=>{const q=document.createElement('span');q.textContent=v;e.append(q)});T.append(e)});
 $('ed').textContent='';$('eb').textContent=p.again?nm('wants',p.name):!p.on&&!p.left?nm('gone',p.name):'';const A=$('again');A.textContent=y.again?X.rew:'▶\u00a0 '+X.re;$('bal').innerHTML=o.bal(s.bal);A.disabled=y.again;A.hidden=!p.on;$('share').hidden=true;
 if(!$('end').classList.contains('on')){snd(s.res>0?'win':'end',.6);$('end').classList.add('on')}}
function toMenu(){o.top($('bt'));$('end').classList.remove('on');$('ask').classList.remove('on');root.classList.remove('play','duel','cnt');$('stage').prepend(cv);demo();size()}
function quit(){if(D){if(D.c)D.c.close();const live=D.s.state=='play'||D.s.state=='count';if(!live)keep();D=null;$('res').hidden=!live}root.classList.remove('wait');$('ei').hidden=$('again').hidden=$('share').hidden=$('again').disabled=false;$('again').textContent='▶\u00a0 '+X.cont;if(full)toMenu()}
const saved=()=>{try{const d=JSON.parse(localStorage.getItem('duel')||'null');if(d&&Date.now()-d.at<9e5)return d.c}catch(e){}};
$('send').onclick=()=>o.share(X.inv,'duel_'+D.code);$('res').onclick=()=>{const c=saved();audio();c?join(c):keep()};$('stay').onclick=()=>$('ask').classList.remove('on');$('exit').onclick=()=>{$('ask').classList.remove('on');leave()};$('bye').onclick=()=>{if(D)quit();else leave();o.close()};
// bot bilan boshlangan o'yindan chiqsa, yutqazgan hisoblanadi (Bobo tugatmagan bo'lsa ham)
function giveUp(){if(!D&&full&&!sent&&F.length>=3)send(F.length,over&&R&&R.done&&(F.length-R.n||score-R.score)>0?'win':'loss',!over)}
function leave(){$('say').classList.remove('on');if(D)quit();else{giveUp();toMenu()}}
function goBack(){if($('sheet').classList.contains('on'))sheet(false);else if($('ask').classList.contains('on'))$('ask').classList.remove('on');else if(full&&!over&&(D||F.length>=3)){$('ap').textContent=D?X.askp:X.askb;$('ask').classList.add('on')}else if(D)quit();else if(full)leave();else o.close()}
$('play').onclick=play;$('again').onclick=()=>{if(D){D.c.send({type:'again'});o.buzz('light')}else reset()};$('home').onclick=leave;$('sb').onclick=$('back').onclick=goBack;$('si').onclick=$('i').onclick=()=>o.info();$('mu').onclick=()=>{o.toggleSound();mu();audio()};
$('share').onclick=()=>o.share(t_('share').replace('{n}',F.length));
$('bi').src=IMG.ok;demo();size();o.top($('bt'));ro.observe(root);ro.observe($('stage'));if(o.duel)join(o.duel);else if(saved())o.api('/duel/'+saved()).then(d=>{if(!alive||D)return;d.mine&&d.state!='end'?$('res').hidden=false:keep()}).catch(()=>keep());
let last=0,raf=0;function loop(n){if(!alive)return;let d=Math.min(.05,(n-last)/1000||0);last=n;counter();if(full&&!D&&document.getElementById('sheet'))d=0;/* ⓘ ochiq: o'yin kutib turadi */while(d>0){step(Math.min(d,1/90));d-=1/90}draw();raf=requestAnimationFrame(loop)}raf=requestAnimationFrame(loop);
const stop=()=>{alive=false;if(D&&D.c)D.c.close();cancelAnimationFrame(raf);ro.disconnect();removeEventListener('keydown',key);timers.forEach(clearTimeout);if(ac)ac.close().catch(()=>{});root.remove()};
return{stop,tap,back:goBack,get s(){const T=F[F.length-1];return{n:F.length,lives,over,m:b.m,d:b.x-(T?T.x+off(F.length-1):b.x),score,A,aholi,full,bobo:R&&{...R},duel:D&&{code:D.code,state:D.s.state,round:D.round,log:D.log.length,foe:D.f&&D.f.F.length,go:started()},snd:Object.keys(buf).length}}};
}
let cur=null;
window.Minora={open(o){if(cur)cur.stop();cur=start(o)},close(){if(cur)cur.stop();cur=null},back(){cur&&cur.back()},get state(){return cur&&cur.s},tap(){cur&&cur.tap()}};
})();
