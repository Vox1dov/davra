// Quvlashmachoq: Nevara do'ppini olib qochadi, Bobo quvlaydi (bot yoki do'st bilan, 2 raund, vaqt cheklovi yo'q). Ilova uni kerak bo'lganda yuklaydi (app.js: openQochdi).
// Sahna three.js r128 da (webapp/lib/three.min.js) kod bilan chiziladi; gaplar faqat yozuv, ovozi yo'q.
(() => {
"use strict";
const Quvla=(()=>{
const T=THREE,uB={value:new THREE.Vector2(0,.00125)};
// yo'l uzoqda pastga va yonga egiladi (hamma materialga bir xil)
T.ShaderChunk.common+='\nuniform vec2 uB;\n';
T.ShaderChunk.project_vertex=T.ShaderChunk.project_vertex.replace('gl_Position = projectionMatrix * mvPosition;','#ifndef NOBEND\nmvPosition.xy-=uB*mvPosition.z*mvPosition.z;\n#endif\ngl_Position = projectionMatrix * mvPosition;');
T.Material.prototype.onBeforeCompile=function(s){s.uniforms.uB=uB};
const C=h=>new T.Color(h).convertSRGBToLinear();
const mats=new Map(),M=(h,o)=>{const k=h+JSON.stringify(o||'');if(!mats.has(k))mats.set(k,new T.MeshLambertMaterial({color:C(h),...o}));return mats.get(k)};
const tex=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t};
const TM=(t,o)=>new T.MeshLambertMaterial({map:t,...o});
const G={box:new T.BoxGeometry(1,1,1),sph:new T.SphereGeometry(1,18,14),cyl:new T.CylinderGeometry(1,1,1,16),cone:new T.ConeGeometry(1,1,14),ico:new T.IcosahedronGeometry(1,1)};
const m=(g,mat,p=[0,0,0],s=[1,1,1],r)=>{const o=new T.Mesh(g,mat);o.position.set(...p);o.scale.set(...s);if(r)o.rotation.set(...r);return o};
const grp=(...a)=>{const g=new T.Group();a.forEach(x=>x&&g.add(x));return g};
const lathe=(pts,seg=22)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),seg);
/* ---------- naqshlar ---------- */
const arch=(c,x,y,w,h)=>{c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+h*.42);c.quadraticCurveTo(x+w*.04,y+h*.14,x+w/2,y);c.quadraticCurveTo(x+w*.96,y+h*.14,x+w,y+h*.42);c.lineTo(x+w,y+h);c.closePath()};
const star=(c,x,y,r,q,n=8)=>{c.beginPath();for(let k=0;k<n*2;k++){const a=k*Math.PI/n;c.lineTo(x+Math.cos(a)*(k%2?r*q:r),y+Math.sin(a)*(k%2?r*q:r))}c.fill()};
const tiles=(c,x,y,w,h,a=['#0f6f86','#f6e3b4','#38c1c4','#0b4f70'])=>{c.fillStyle=a[0];c.fillRect(x,y,w,h);const n=Math.round(w/h),s=w/n;for(let i=0;i<n;i++){const X=x+s*(i+.5),Y=y+h/2;c.fillStyle=a[i%2?1:2];star(c,X,Y,h*.42,.55);c.fillStyle=a[3];c.beginPath();c.arc(X,Y,h*.12,0,7);c.fill()}c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x,y,w,3);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x,y+h-3,w,3)};
const win=(c,x,y,w,h,lit,fr='#fbe7bf',wd='#8d4f22')=>{c.fillStyle=fr;arch(c,x-9,y-12,w+18,h+18);c.fill();c.fillStyle=wd;arch(c,x-3,y-4,w+6,h+7);c.fill();const q=c.createLinearGradient(0,y,0,y+h);q.addColorStop(0,lit?'#fff2b0':'#1d5f8a');q.addColorStop(1,lit?'#f7a83c':'#6cc3da');c.fillStyle=q;arch(c,x,y,w,h);c.fill();c.strokeStyle=wd;c.lineWidth=5;c.beginPath();c.moveTo(x+w/2,y+4);c.lineTo(x+w/2,y+h);c.moveTo(x,y+h*.5);c.lineTo(x+w,y+h*.5);c.stroke();c.fillStyle=wd;c.fillRect(x-14,y+h+4,w+28,9)};
const door=(c,x,y,w,h,a='#9a5a28',b='#5e300f')=>{c.fillStyle='#fbe7bf';arch(c,x-13,y-18,w+26,h+18);c.fill();const q=c.createLinearGradient(x,0,x+w,0);q.addColorStop(0,a);q.addColorStop(1,b);c.fillStyle=q;arch(c,x,y,w,h);c.fill();c.strokeStyle='rgba(40,18,4,.65)';c.lineWidth=4;c.beginPath();c.moveTo(x+w/2,y+4);c.lineTo(x+w/2,y+h);c.stroke();[0,1].forEach(i=>[.4,.62,.82].forEach(k=>{const X=x+w*(i?.57:.1),s=w*.33;c.strokeRect(X,y+h*k,s,h*.15);c.fillStyle='rgba(255,214,140,.5)';star(c,X+s/2,y+h*(k+.075),h*.05,.5)}));c.fillStyle='#ffd873';[-.08,.08].forEach(d=>{c.beginPath();c.arc(x+w*(.5+d),y+h*.58,5,0,7);c.fill()})};
const brick=(c,w,h,a,b,line='rgba(110,60,20,.17)')=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,a);q.addColorStop(1,b);c.fillStyle=q;c.fillRect(0,0,w,h);c.strokeStyle=line;c.lineWidth=2;for(let y=16,j=0;y<h;y+=16,j++){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();for(let x=j%2?0:20;x<w;x+=40){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+16);c.stroke()}}};
const clay=(c,w,h,a,b)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,a);q.addColorStop(1,b);c.fillStyle=q;c.fillRect(0,0,w,h);for(let i=0;i<150;i++){c.fillStyle=i%2?'rgba(255,240,205,.16)':'rgba(120,75,30,.1)';c.beginPath();c.ellipse((i*137)%w,(i*89)%h,16+i%22,4+i%5,(i%7-3)*.1,0,7);c.fill()}};
const ikat=(c,w,h,cs)=>{c.fillStyle=cs[0];c.fillRect(0,0,w,h);const n=4,s=w/n;for(let i=0;i<n;i++)for(let j=0;j<3;j++){const x=s*(i+.5),y=h*(j+.5)/3;[[.48,.46,1],[.34,.33,2],[.2,.2,3]].forEach(([p,q,k])=>{c.fillStyle=cs[(k+i%2*(k==1))%cs.length];c.beginPath();for(let a=0;a<=20;a++){const u=a/20*Math.PI*2,z=1+(a%2?.13:-.05);c.lineTo(x+Math.cos(u)*s*p*z*(Math.abs(Math.cos(u))+.35)/1.1,y+Math.sin(u)*h/3*q*z)}c.fill()})}};
/* ---------- ko'chalar: facade(c,i) uy yuzi, ekstra(i) old tomondagi narsalar ---------- */
const W=512,H=448;
const tree=(leaf,s=1,snow)=>grp(m(G.cyl,M('#7a4a22'),[0,1.1*s,0],[.14*s,2.2*s,.14*s]),m(G.ico,M(leaf),[0,2.9*s,0],[1.05*s,1.05*s,1.05*s]),m(G.ico,M(leaf),[.5*s,2.4*s,.35*s],[.7*s,.65*s,.7*s]),snow&&m(G.sph,M('#ffffff'),[0,3.45*s,0],[.85*s,.55*s,.85*s]));
const poplar=()=>grp(m(G.cyl,M('#8a6a45'),[0,.8,0],[.12,1.6,.12]),m(G.sph,M('#5f9e3f'),[0,4,0],[.75,3,.75]),m(G.sph,M('#79b84e'),[.18,4.5,.25],[.52,2.2,.5]));
const melon=(x,y,z,r,yel)=>m(G.sph,yel?M('#f2b632'):TM(melonT()),[x,y,z],[r*1.15,r,r],[x*3,z*5,.2]);
let mT;const melonT=()=>mT||(mT=tex(256,64,(c,w,h)=>{c.fillStyle='#3f8f3a';c.fillRect(0,0,w,h);c.strokeStyle='#1d5a26';c.lineWidth=9;for(let i=0;i<9;i++){c.beginPath();for(let y=0;y<=h;y+=8)c.lineTo(i*30+Math.sin(y*.5+i)*5,y);c.stroke()}}));
const aw=(a,b)=>TM(tex(256,64,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?a:b;c.fillRect(i*32,0,32,h)}}));
const lamp=(on)=>grp(m(G.cyl,M('#3a2a1c'),[0,1.7,0],[.06,3.4,.06]),m(G.box,M('#3a2a1c'),[0,3.72,0],[.5,.08,.5]),m(G.box,on?new T.MeshBasicMaterial({color:C('#ffd98a')}):M('#ffe9b8'),[0,3.45,0],[.34,.46,.34]),m(G.cone,M('#3a2a1c'),[0,3.95,0],[.38,.4,.38]));
const dome=(r,x,y,z)=>{const t=TM(tex(256,128,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#57d6d3');q.addColorStop(1,'#13818f');c.fillStyle=q;c.fillRect(0,0,w,h);c.strokeStyle='rgba(6,70,95,.55)';c.lineWidth=4;for(let i=0;i<16;i++){c.beginPath();c.moveTo(i*16,0);c.lineTo(i*16,h);c.stroke()}c.fillStyle='#f6e3b4';for(let i=0;i<16;i++)star(c,i*16+8,h-16,6,.5)}));return grp(m(lathe([[.82,0],[1,.35],[.98,.75],[.72,1.2],[.32,1.6],[.02,1.95]]),t,[x,y,z],[r,r,r]),m(G.cyl,M('#f4c95a'),[x,y+r*2.05,z],[.05,r*.35,.05]))};
const WORLDS={
 mahalla:{n:'Eski mahalla',sky:['#4fb3e6','#ffe3b0'],fog:'#f7dcae',sun:['#fff1d0',.95],amb:['#cfe8ff','#d8a86a',.75],road:['#d9b683','#c79d66','#e8cb9d'],wall:'#d9ad72',
  f:(c,i)=>{clay(c,W,H,'#eac48c','#cf9c5e');if(i==0){door(c,176,150,160,298);win(c,46,190,70,120);win(c,396,190,70,120)}else if(i==1){win(c,70,150,90,150);win(c,210,150,90,150,1);win(c,350,150,90,150)}else{door(c,60,170,140,278,'#3f8f9a','#1d5661');win(c,290,160,80,140);win(c,400,160,80,140)}tiles(c,0,0,W,34)},
  x:(i,s)=>i%3==0?grp(...[-2.6,0,2.6].map(z=>m(G.cyl,M('#8a5a2e'),[0,1.75,z],[.08,3.5,.08])),m(G.box,M('#8a5a2e'),[0,3.5,0],[.1,.1,5.6]),...[...Array(9)].map((_,k)=>m(G.ico,M(k%2?'#5da044':'#78b955'),[-s*(.2+k%3*.35),3.62+(k%2)*.14,-2.6+k*.65],[.52,.28,.52])),...[0,1,2,3].map(k=>m(G.sph,M('#7b3fa0'),[-s*(.1+k%2*.4),3.12,-2+k*1.3],[.16,.3,.16]))):i%3==1?tree('#5a9f47'):grp(m(G.box,M('#8d5426'),[0,.42,0],[.75,.12,2.2]),m(G.box,M('#6b3b17'),[0,.2,.85],[.6,.4,.14]),m(G.box,M('#6b3b17'),[0,.2,-.85],[.6,.4,.14]),m(G.box,M('#c0392b'),[0,.52,0],[.7,.09,2]))},
 bozor:{n:"Bozor",sky:['#3aa7df','#fff0c4'],fog:'#ffe9bd',sun:['#fff4d8',1],amb:['#d8efff','#e2b070',.8],road:['#cdbfa8','#b3a389','#ded3c0'],wall:'#e6c48e',
  f:(c,i)=>{brick(c,W,H,'#f2d7a4','#d9ab6d');c.fillStyle='#5a3215';c.fillRect(30,170,452,278);const q=c.createLinearGradient(0,170,0,448);q.addColorStop(0,'#ffd987');q.addColorStop(1,'#a9652c');c.fillStyle=q;c.fillRect(44,184,424,264);if(i==0){for(let k=0;k<7;k++){c.save();c.beginPath();c.rect(56+k*59,190,48,150);c.clip();c.translate(56+k*59,190);ikat(c,96,150,[['#c0392b','#ffd24a','#1f7f8c','#fff3da'],['#1f7f8c','#fff3da','#c0392b','#ffd24a'],['#7a3fa0','#ffd24a','#fff3da','#e0752d']][k%3]);c.restore()}}else if(i==1){for(let r=0;r<2;r++)for(let k=0;k<6;k++){c.fillStyle='#1c6fa8';c.beginPath();c.arc(88+k*67,235+r*78,28,0,7);c.fill();c.fillStyle='#fff';star(c,88+k*67,235+r*78,20,.5)}}else{for(let r=0;r<2;r++)for(let k=0;k<7;k++){c.fillStyle='#d98f3a';c.beginPath();c.arc(80+k*58,240+r*70,26,0,7);c.fill();c.fillStyle='#f3c577';c.beginPath();c.arc(80+k*58,240+r*70,13,0,7);c.fill()}}tiles(c,0,0,W,34)},
  x:(i,s)=>{const a=[['#e2483d','#fff3da'],['#1c8f92','#fff3da'],['#f0a92e','#fff6e2']][i%3];const g=grp(m(G.box,aw(...a),[-s*.75,3.05,0],[2,.09,6.4],[0,0,s*.3]),...[-3,3].map(z=>m(G.cyl,M('#8a5a2e'),[-s*1.55,1.35,z],[.07,2.7,.07])),m(G.box,M('#9a6433'),[-s*.35,.45,0],[1.1,.9,5]));const cs=['#e2483d','#f0a92e','#7ab648'];for(let k=0;k<12;k++)g.add(i%3==0?melon(-s*(.15+k%2*.5),1.1+(k%3==0?.25:0),-2.1+k*.38,.28,k%4==0):m(G.sph,M(cs[(k>>2)%3]),[-s*(.15+k%3*.27),1.02+(k%2)*.12,-2.1+k*.38],[.2,.2,.2]));return g}},
 registon:{n:'Registon',sky:['#3b7fc4','#ffc98a'],fog:'#f9c793',sun:['#ffdca8',1.05],amb:['#c9defa','#d99a5c',.72],road:['#d8c4a2','#c2ab85','#e9dabd'],wall:'#d6ab6c',h:5.6,
  f:(c,i)=>{brick(c,W,H,'#eccb92','#cf9f5f');tiles(c,14,14,W-28,46);tiles(c,14,60,40,374);tiles(c,W-54,60,40,374);if(i==0){c.fillStyle='#0f5f86';arch(c,110,90,292,358);c.fill();c.fillStyle='#38c1c4';for(let y=0;y<9;y++)for(let x=0;x<8;x++){c.save();arch(c,110,90,292,358);c.clip();c.fillStyle=(x+y)%2?'#2fa9b8':'#f6e3b4';star(c,130+x*38,115+y*40,13,.5);c.restore()}door(c,186,220,140,228)}else{[90,214,338].forEach((x,k)=>{c.fillStyle='#0f6f86';arch(c,x-14,120,112,250);c.fill();win(c,x,150,84,190,k==1)});tiles(c,54,400,W-108,34)}},
  x:(i,s)=>i%3==0?grp(m(G.cyl,TM(tex(128,512,(c,w,h)=>{brick(c,w,h,'#ecc98e','#cc9a59');for(let k=0;k<5;k++)tiles(c,0,30+k*100,w,32)})),[s*.2,4.2,3.4],[.62,8.4,.62]),m(G.cyl,M('#2fa9b8'),[s*.2,8.5,3.4],[.8,.4,.8]),m(lathe([[.7,0],[.85,.3],[.5,.9],[.02,1.3]]),M('#2f9fb0'),[s*.2,8.7,3.4])):i%3==1?dome(1.7,s*2.2,5.6,0):lamp()},
 qish:{n:'Qishki mahalla',sky:['#8fb9dc','#eaf3fb'],fog:'#e3eef8',sun:['#ffffff',.72],amb:['#e8f3ff','#a9bbd0',.82],road:['#d3dfec','#bccbdc','#dde7f1'],wall:'#cfa874',snow:1,
  f:(c,i)=>{clay(c,W,H,'#dfba86','#c2935c');if(i==0){door(c,176,150,160,298,'#b03a2e','#64190f');win(c,46,190,70,120,1);win(c,396,190,70,120,1)}else{[70,210,350].forEach((x,k)=>win(c,x,150,90,150,k!=1))}tiles(c,0,0,W,34);c.fillStyle='#fff';c.beginPath();c.moveTo(0,448);for(let x=0;x<=W;x+=32)c.lineTo(x,412+Math.sin(x*.05+i)*11);c.lineTo(W,448);c.fill();const cs=['#ff5a4f','#ffd24a','#57d66f','#4fb8ff'];for(let k=0;k<17;k++){c.fillStyle=cs[k%4];c.beginPath();c.arc(k*32,64+Math.sin(k%8/7*Math.PI)*24,8,0,7);c.fill()}},
  x:(i,s)=>i%3==0?grp(m(G.cyl,M('#6b4423'),[0,.3,0],[.16,.6,.16]),...[[1.25,1.5,1],[1,1.4,1.85],[.7,1.2,2.65]].map(([r,h,y])=>m(G.cone,M('#2c7a4b'),[0,y+.2,0],[r,h,r])),...[...Array(12)].map((_,k)=>m(G.sph,new T.MeshBasicMaterial({color:C(['#ff5a4f','#ffd24a','#4fb8ff'][k%3])}),[Math.cos(k*2.4)*(1.05-k*.07),.75+k*.18,Math.sin(k*2.4)*(1.05-k*.07)],[.1,.1,.1])),m(G.ico,new T.MeshBasicMaterial({color:C('#ffd24a')}),[0,3.6,0],[.2,.2,.2])):i%3==1?grp(m(G.sph,M('#ffffff'),[0,.5,0],[.62,.58,.62]),m(G.sph,M('#ffffff'),[0,1.25,0],[.44,.42,.44]),m(G.sph,M('#ffffff'),[0,1.82,0],[.31,.3,.31]),m(G.cone,M('#f08a2e'),[-s*.1,1.82,.36],[.06,.34,.06],[1.57,0,0]),m(G.box,M('#20252b'),[0,2.15,0],[.42,.18,.42]),m(G.cyl,M('#c0392b'),[0,1.55,0],[.33,.12,.33])):tree('#a9c2cf',1,1)},
 tun:{n:'Tungi shahar',sky:['#0d1440','#54407e'],fog:'#3a3266',sun:['#a9b8ff',.42],amb:['#8494e0','#54406a',.72],road:['#565a80','#474b70','#686d96'],wall:'#8a6f86',night:1,
  f:(c,i)=>{brick(c,W,H,'#b08d92','#775c7c','rgba(40,20,60,.25)');if(i==0){door(c,176,150,160,298);win(c,46,180,76,130,1,'#e9c9a6');win(c,390,180,76,130,1,'#e9c9a6')}else[60,214,368].forEach(x=>win(c,x,140,84,160,1,'#e9c9a6'));tiles(c,0,0,W,34,['#123c66','#ffd98a','#48c8d8','#0b2446']);if(i){c.strokeStyle='#ff6fae';c.lineWidth=7;c.shadowColor='#ff6fae';c.shadowBlur=22;c.strokeRect(150,350,212,62);c.shadowBlur=0;c.fillStyle='#ffe0f0';c.font='800 38px Inter,sans-serif';c.textAlign='center';c.fillText('CHOYXONA',256,395)}},
  x:(i)=>i%2?tree('#3f5f78'):lamp(1)},
 qishloq:{n:"Tog' qishlog'i",sky:['#3f9fe0','#dff3ff'],fog:'#d3ecf5',sun:['#fffbe6',1],amb:['#d6efff','#8fbf6a',.8],road:['#c9a877','#b18d5b','#dcc093'],wall:'#c9b79a',grass:'#74b552',h:3.3,
  f:(c,i)=>{c.fillStyle='#b5a68c';c.fillRect(0,0,W,H);for(let y=0;y<9;y++)for(let x=0;x<10;x++){c.fillStyle=['#cfc1a6','#a7977b','#bfb095','#d9ccb3'][(x*3+y*5+i)%4];c.beginPath();c.roundRect(x*54-(y%2)*26+3,y*50+3,48,44,13);c.fill()}if(i==0)door(c,180,150,150,298,'#4f8f57','#26532e');else{win(c,100,170,90,140);win(c,320,170,90,140)}c.fillStyle='#8d5426';c.fillRect(0,0,W,30)},
  x:(i,s)=>i%3==0?poplar():i%3==1?grp(...[-2.4,-.8,.8,2.4].map(z=>m(G.box,M('#a8743f'),[0,.55,z],[.14,1.1,.14])),...[.4,.85].map(y=>m(G.box,M('#b98249'),[0,y,0],[.08,.13,5.4])),...[...Array(8)].map((_,k)=>m(G.sph,M(['#e2483d','#ffd24a','#ff9ac2'][k%3]),[-s*.35,.42,-2.4+k*.68],[.15,.15,.15])),...[...Array(8)].map((_,k)=>m(G.sph,M('#4f9a3f'),[-s*.35,.2,-2.4+k*.68],[.24,.24,.24]))):tree('#e9a7c4',.95)}};
/* ---------- Bobo kiyimlari ---------- */
const stripes=(a,b,d)=>tex(256,128,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);for(let i=0;i<16;i++){c.fillStyle=i%2?b:d;c.fillRect(i*16+5,0,6,h)}});
const FITS={
 ton:{n:"Yo'l-yo'l to'n",t:()=>stripes('#4c5138','#c8b98a','#23271c'),belt:'#a83232',sl:'#4c5138',leg:'#3a2f25',shoe:'#17181b'},
 zar:{n:'Zarchopon',t:()=>tex(256,192,(c,w,h)=>{c.fillStyle='#7d1330';c.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=0;x<6;x++){c.fillStyle='#f4c95a';star(c,x*43+(y%2)*21+10,y*44+16,15,.42);c.fillStyle='#7d1330';c.beginPath();c.arc(x*43+(y%2)*21+10,y*44+16,4,0,7);c.fill()}c.fillStyle='#f4c95a';c.fillRect(0,h-20,w,20)}),belt:'#f4c95a',sl:'#7d1330',leg:'#2a1420',shoe:'#3a1420'},
 adras:{n:'Adras',t:()=>tex(256,192,(c,w,h)=>ikat(c,w,h,['#1f7f8c','#ffd24a','#c0392b','#fff3da'])),belt:'#fff3da',sl:'#1f7f8c',leg:'#23303a',shoe:'#5b3216'},
 qor:{n:'Qorbobo',t:()=>tex(256,192,(c,w,h)=>{c.fillStyle='#d42a2f';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.fillRect(0,h-34,w,34);star(c,64,70,22,.3,6);star(c,192,70,22,.3,6);star(c,128,110,16,.3,6);star(c,0,110,16,.3,6)}),belt:'#1d1d22',sl:'#d42a2f',leg:'#b3222a',shoe:'#1d1d22',cuff:'#ffffff',hat:'#d42a2f'},
 sport:{n:'Sportchi',t:()=>tex(256,128,(c,w,h)=>{c.fillStyle='#1f58c9';c.fillRect(0,0,w,h);c.fillStyle='#fff';[56,184].forEach(x=>{c.fillRect(x-14,0,6,h);c.fillRect(x-3,0,6,h);c.fillRect(x+8,0,6,h)})}),belt:'#ffffff',sl:'#1f58c9',leg:'#1f58c9',shoe:'#ffffff',short:1},
 pahl:{n:'Pahlavon',t:()=>tex(256,128,(c,w,h)=>{c.fillStyle='#f7f1e3';c.fillRect(0,0,w,h);c.fillStyle='#c0392b';c.fillRect(0,0,w,14);for(let i=0;i<12;i++){c.fillStyle=i%2?'#1c8f92':'#c0392b';star(c,i*22+8,h-14,8,.5)}}),belt:'#1c8f92',sl:'#f7f1e3',leg:'#f1e7d0',shoe:'#7a4218',short:1}};
const doppi=(a='#16181c')=>{const t=TM(tex(256,64,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=4;for(let i=0;i<8;i++){c.beginPath();c.arc(i*32+16,h-6,12,Math.PI,0);c.stroke();c.beginPath();c.arc(i*32+16,h-6,5,Math.PI,0);c.stroke()}c.fillStyle='#fff';c.fillRect(0,h-5,w,5)}));return grp(m(new T.CylinderGeometry(.33,.42,.3,24),[t,M(a),M(a)]))};
const limb=(mat,end,L,r,endR,off=[0,0])=>{const h=L/2,k=grp(m(new T.CylinderGeometry(r*.92,r*.8,h,12),mat,[0,-h/2,0]),m(G.sph,mat,[0,0,0],[r*.95,r*.95,r*.95]),m(G.sph,end,[0,-h-off[1],off[0]],endR));k.position.y=-h;const g=grp(m(new T.CylinderGeometry(r,r*.94,h,12),mat,[0,-h/2,0]),m(G.sph,mat,[0,0,0],[r,r,r]),k);g.k=k;return g};
const skin='#e8b088';
function body(o){ /* old tomoni -z: orqasidan ko'rinadi */
 const g=new T.Group(),b=new T.Group();g.add(b);
 const lg=[-1,1].map(s=>{const l=limb(M(o.leg),M(o.shoe),o.L,.17,[.17,.13,.3],[-.1,.02]);l.position.set(s*.2,o.L+.12,0);b.add(l);return l});
 const y=o.L+.05;b.add(m(lathe(o.robe),o.mat,[0,y,0]));
 b.add(m(G.cyl,M(o.belt),[0,y+o.by,0],[o.br,.13,o.br]));if(o.knot)b.add(m(G.box,M(o.belt),[.12,y+o.by-.2,o.br+.02],[.13,.42,.05],[0,0,.12]),m(G.box,M(o.belt),[-.06,y+o.by-.18,o.br+.02],[.12,.36,.05],[0,0,-.15]));
 const sh=y+o.sh,ar=[-1,1].map(s=>{const a=limb(M(o.sl),M(skin),.62,.15,[.13,.13,.13],[0,.05]);if(o.cuff)a.k.add(m(G.cyl,M(o.cuff),[0,-.25,0],[.19,.13,.19]));a.position.set(s*o.sw,sh,0);b.add(a);return a});
 const h=new T.Group();h.position.set(0,sh+.52,0);b.add(h);h.add(m(G.sph,M(skin),[0,0,0],[.4,.42,.4]),m(G.sph,M(skin),[-.41,-.03,0],[.08,.12,.08]),m(G.sph,M(skin),[.41,-.03,0],[.08,.12,.08]));
 return{g,b,lg,ar,h}}
const santa=h=>grp(m(G.cone,M(h),[0,.2,0],[.38,.62,.38]),m(G.cyl,M('#ffffff'),[0,-.08,0],[.42,.15,.42]),m(G.sph,M('#ffffff'),[0,.54,0],[.11,.11,.11]));
function bobo(k){const f=FITS[k],mat=TM(f.t(),{side:T.DoubleSide});
 const p=body({L:.72,leg:f.leg,shoe:f.shoe,mat,belt:f.belt,sl:f.sl,cuff:f.cuff,knot:1,by:.62,br:.525,sh:1.22,sw:.5,robe:f.short?[[.44,.12],[.48,.35],[.46,.62],[.5,.95],[.44,1.22],[.2,1.38],[.02,1.4]]:[[.66,-.28],[.58,.1],[.47,.6],[.5,.95],[.44,1.22],[.2,1.38],[.02,1.4]]});
 const wh=M('#f1f1ee');p.h.add(m(G.sph,wh,[0,-.06,.1],[.42,.3,.35]),m(G.sph,wh,[-.32,-.02,.05],[.14,.24,.22]),m(G.sph,wh,[.32,-.02,.05],[.14,.24,.22]),m(G.sph,M('#f3c39d'),[0,.13,.02],[.375,.32,.375]),m(G.sph,wh,[0,-.36,-.2],[.33,.42,.24]));
 const dk=M('#1b1410');[-1,1].forEach(s=>p.h.add(m(G.sph,M('#ffffff'),[s*.15,.06,-.34],[.095,.11,.07]),m(G.sph,dk,[s*.14,.05,-.4],[.045,.055,.03]),m(G.box,wh,[s*.16,.21,-.36],[.2,.07,.08],[0,0,s*-.35]),m(G.sph,wh,[s*.11,-.17,-.39],[.15,.06,.08],[0,0,s*.25])));p.lid=grp(...[-1,1].flatMap(s=>[m(G.sph,M('#dfa27c'),[s*.15,.06,-.35],[.105,.118,.09]),m(G.box,M('#5b3a26'),[s*.15,.02,-.445],[.13,.018,.02])]));p.lid.visible=false;p.h.add(p.lid,m(G.sph,M('#dc9a72'),[0,-.05,-.43],[.09,.1,.1]));
 const kal=grp(m(G.sph,M('#111216'),[0,0,-.06],[.15,.11,.34]),m(G.cyl,M('#c0392b'),[0,.07,.1],[.11,.05,.14]));kal.position.set(0,-.55,-.08);kal.rotation.x=1.2;p.ar[1].k.add(kal);p.kal=kal;p.hat=f.hat?santa(f.hat):doppi();p.hat.position.set(0,.37,.03);p.hat.visible=false;p.h.add(p.hat);p.kind='bobo';return p}
function nevara(hat){const p=body({L:.62,leg:'#2f4a7d',shoe:'#e8482f',mat:TM(tex(128,128,(c,w,h)=>{c.fillStyle='#2f7fd0';c.fillRect(0,0,w,h);c.fillStyle='#256bb3';c.fillRect(0,h-16,w,16)}),{side:T.DoubleSide}),belt:'#256bb3',sl:'#2f7fd0',by:.12,br:.405,sh:.86,sw:.42,robe:[[.37,.06],[.4,.2],[.38,.55],[.35,.86],[.16,1],[.02,1.02]]});
 p.b.add(m(G.sph,M('#256bb3'),[0,.62+.9,.2],[.3,.16,.2]));p.h.add(m(G.sph,M('#2a1a12'),[0,.06,.05],[.42,.4,.39]));[-1,1].forEach(s=>p.h.add(m(G.sph,M('#ffffff'),[s*.15,.02,-.34],[.09,.11,.07]),m(G.sph,M('#1b1410'),[s*.14,.01,-.4],[.05,.06,.03])));p.h.add(m(G.sph,M(skin),[0,-.05,-.03],[.39,.36,.39]),m(G.sph,M('#dc9a72'),[0,-.08,-.42],[.06,.06,.06]));const d=doppi('#1b4f8f');d.position.y=.36;d.rotation.x=.08;p.h.add(d);
 const s=hat?santa(hat):doppi();s.position.set(0,-.55,0);s.rotation.x=2.6;p.ar[1].k.add(s);p.hat=s;p.kind='nevara';return p}
function pose(p,t,o={}){const s=Math.sin(t),c=Math.cos(t),k=p.kind=='bobo',[l0,l1]=p.lg,[a0,a1]=p.ar,b=p.b;b.scale.set(1,1,1);b.position.set(0,0,0);p.h.rotation.set(0,-s*.06,0);
 if(o.roll){const q=1-o.roll,th=-q*Math.PI*2,C=k?.95:.8;b.scale.set(.88,.8,.88);b.rotation.set(th,0,0);b.position.set(0,.66-C*.8*Math.cos(th),-C*.8*Math.sin(th));p.lg.forEach(l=>{l.rotation.x=1.9;l.k.rotation.x=-2.2});p.ar.forEach((a,i)=>{a.rotation.set(1.5,0,i?.2:-.2);a.k.rotation.x=1.3});p.h.rotation.x=-.6;return}
 if(o.jump){l0.rotation.x=1.25;l0.k.rotation.x=-1.5;l1.rotation.x=-.35;l1.k.rotation.x=-1.05;a0.rotation.set(-.5,0,-1.15);a0.k.rotation.x=.5}
 else if(o.fly){l0.rotation.x=.25;l1.rotation.x=-.25;l0.k.rotation.x=l1.k.rotation.x=-.35;a0.rotation.set(0,0,-1.35);a0.k.rotation.x=.2}
 else{l0.rotation.x=.25+s*.95;l0.k.rotation.x=-.35-Math.max(0,-c)*1.5;l1.rotation.x=.25-s*.95;l1.k.rotation.x=-.35-Math.max(0,c)*1.5;a0.rotation.set(-s*1.05,0,-.2);a0.k.rotation.x=1.35}
 a1.rotation.set(k?-2.5+s*.42:-2.55+c*.25,0,k?-.18:.38);a1.k.rotation.x=k?.35+s*.25:0;
 b.position.y=o.jump||o.fly?0:Math.abs(c)*.13;b.rotation.set(k?-.2:-.16,s*.1-(o.lean||0)*.9,o.lean||0);if(o.stum){b.rotation.z+=Math.sin(o.stum*22)*.35;b.rotation.x-=.3}if(o.duck)b.scale.y=.52}
/* ---------- to'siqlar ---------- */
const OB={
 arava:()=>{const g=grp(m(G.box,M('#a8682f'),[0,.72,0],[1.5,.14,1.7]),m(G.box,M('#8a4f20'),[-.72,.95,0],[.08,.36,1.7]),m(G.box,M('#8a4f20'),[.72,.95,0],[.08,.36,1.7]),m(G.box,M('#8a4f20'),[0,.95,.82],[1.5,.36,.08]));[-.8,.8].forEach(x=>{g.add(m(new T.TorusGeometry(.42,.07,8,20),M('#5a3010'),[x,.45,.1],[1,1,1],[0,1.57,0]),m(G.box,M('#5a3010'),[x,.45,.1],[.05,.8,.07]),m(G.box,M('#5a3010'),[x,.45,.1],[.05,.07,.8]))});[[-.4,1.05,.35],[.05,1.08,.45],[.45,1.05,.3],[-.2,1.05,-.2],[.3,1.06,-.3],[0,1.42,.15],[-.35,1.4,.05]].forEach((q,i)=>g.add(melon(...q,.3,i==2)));g.userData={low:0};return g},
 tandir:()=>{const g=grp(m(lathe([[.75,0],[.8,.35],[.66,.8],[.46,.95],[.42,.95],[.42,.7]]),M('#c98a55',{side:T.DoubleSide})),m(G.cyl,new T.MeshBasicMaterial({color:C('#ff8a2a')}),[0,.74,0],[.42,.02,.42]));[[-.3,.98,.4],[.35,.98,.35],[0,1,.55]].forEach(q=>g.add(m(G.sph,M('#e0a04a'),q,[.25,.08,.25]),m(G.sph,M('#b9722a'),[q[0],q[1]+.05,q[2]],[.11,.05,.11])));g.userData={low:1};return g},
 arqon:()=>{const g=grp(...[-.95,.95].map(x=>m(G.cyl,M('#8a5a2e'),[x,1.35,0],[.06,2.7,.06])),m(G.cyl,M('#efe6d0'),[0,2.55,0],[.025,1.9,.025],[0,0,1.57]));g.add(m(G.box,TM(tex(256,192,(c,w,h)=>ikat(c,w,h,['#c0392b','#ffd24a','#1f7f8c','#fff3da']))),[0,1.95,0],[1.6,1.1,.06]));g.userData={low:2};return g},
 eshak:()=>{const a=M('#8d8a88'),b=M('#5d5a5a'),w=M('#efe9df');const g=grp(m(G.sph,a,[0,1,0],[.42,.45,.8]),...[[-.22,.5],[.22,.5],[-.22,-.5],[.22,-.5]].map(([x,z])=>m(G.cyl,a,[x,.4,z],[.09,.8,.09])),m(G.cyl,a,[0,1.45,-.75],[.17,.8,.17],[-.55,0,0]),m(G.sph,a,[0,1.85,-1.05],[.22,.24,.4]),m(G.sph,w,[0,1.76,-1.38],[.17,.17,.16]),m(G.sph,a,[-.15,2.25,-.85],[.07,.32,.05],[0,0,.2]),m(G.sph,a,[.15,2.25,-.85],[.07,.32,.05],[0,0,-.2]),m(G.cyl,b,[0,1.05,.85],[.035,.7,.035],[.5,0,0]),m(G.sph,b,[0,.72,1],[.08,.16,.08]),m(G.box,TM(tex(128,96,(c,w,h)=>ikat(c,w,h,['#c0392b','#ffd24a','#fff3da','#1f7f8c']))),[0,1.42,.05],[.72,.1,.75]));g.userData={low:0};return g}};
const HT=2.1,YL=10,RL=3.6;
const YUK=(cs,ramp)=>{const side=TM(tex(512,96,(c,w,h)=>{c.fillStyle=cs[0];c.fillRect(0,0,w,h);for(let i=0;i<8;i++){c.save();c.beginPath();c.rect(i*64+7,20,50,56);c.clip();c.translate(i*64+7,20);ikat(c,50,56,[cs[1],cs[2],cs[0],'#fff3da']);c.restore();c.strokeStyle=cs[2];c.lineWidth=3;c.strokeRect(i*64+7,20,50,56)}c.fillStyle=cs[2];c.fillRect(0,0,w,8);c.fillRect(0,h-8,w,8)})),back=TM(tex(192,160,(c,w,h)=>{c.fillStyle=cs[0];c.fillRect(0,0,w,h);[8,100].forEach(x=>{c.fillStyle=cs[1];c.fillRect(x,12,84,116);c.fillStyle=cs[2];star(c,x+42,66,30,.5);c.fillStyle=cs[0];star(c,x+42,66,13,.5)});c.fillStyle='#ddd';c.fillRect(90,50,4,44);c.fillRect(98,50,4,44);c.fillStyle='#ff4d3d';c.fillRect(8,136,34,16);c.fillRect(150,136,34,16);c.fillStyle='#fff';c.fillRect(66,134,60,20)})),top=M('#dcc598');
 const g=grp(m(G.box,[side,side,top,top,back,back],[0,1.33,-YL/2],[1.86,1.5,YL]),m(G.box,M('#2a2a2e'),[0,.5,-YL/2],[1.5,.24,YL-.3]));[-1.2,-2.6,-7.4,-8.8].forEach(z=>g.add(m(G.cyl,M('#17181b'),[0,.4,z],[.4,1.9,.4],[0,0,1.57]),m(G.cyl,M('#b9bcc2'),[0,.4,z],[.17,1.94,.17],[0,0,1.57])));
 if(ramp)g.add(m(G.box,aw('#ffd24a','#7a4a22'),[0,HT/2-.03,RL/2],[1.7,.12,Math.hypot(HT,RL)],[Math.atan2(HT,RL),0,0]),m(G.box,M('#5a3010'),[-.75,HT*.4,.7],[.1,HT*.8,.1]),m(G.box,M('#5a3010'),[.75,HT*.4,.7],[.1,HT*.8,.1]));return g};
[['#c0392b','#1f7f8c','#ffd24a'],['#1f6fb0','#c0392b','#ffe3a0'],['#2f8f57','#e0752d','#fff3da']].forEach((c,i)=>[0,1].forEach(q=>{OB['yuk'+i+q]=()=>{const g=YUK(c,q);g.userData={low:9};return g}}));
const VL=4.4,VAN=c=>{const gl=M('#243a4a'),on=new T.MeshBasicMaterial({color:C('#fff3b8')}),wh=M(c);
 const g=grp(m(G.box,wh,[0,1.05,-VL/2],[1.7,1.3,VL]),m(G.box,wh,[0,1.87,-VL/2-.15],[1.56,.46,VL-.5]),m(G.box,gl,[0,1.62,.02],[1.44,.58,.06],[-.12,0,0]),m(G.box,M('#c0392b'),[0,.86,-VL/2],[1.73,.13,VL+.03]),m(G.box,M('#2a2a2e'),[0,.42,.05],[1.7,.2,.16]),m(G.box,M('#eef2f5'),[0,.64,.04],[.5,.14,.04]));
 [-1,1].forEach(s=>{g.add(m(G.sph,on,[s*.62,.9,.02],[.19,.19,.08]),m(G.box,M('#ff9a2a'),[s*.62,.64,.03],[.24,.08,.05]),m(G.sph,wh,[s*.98,1.45,-.25],[.08,.17,.1]));[-.9,-2,-3.1].forEach(z=>g.add(m(G.box,gl,[s*.84,1.62,z],[.06,.46,.9])));[-.85,-3.55].forEach(z=>g.add(m(G.cyl,M('#17181b'),[s*.78,.36,z],[.36,.26,.36],[0,0,1.57]),m(G.cyl,M('#b9bcc2'),[s*.8,.36,z],[.17,.27,.17],[0,0,1.57])))});
 const bm=new T.MeshBasicMaterial({color:C('#fff0a8'),transparent:true,opacity:.22,depthWrite:false});g.add(m(new T.PlaneGeometry(1.7,5),bm,[0,.06,2.6],[1,1,1],[-Math.PI/2,0,0]));return g};
['#f4f1ea','#8fc7d8','#f0c64a'].forEach((c,i)=>OB['dam'+i]=()=>{const g=VAN(c);g.userData={low:9};return g});
/* usti yopiq bozor yo'lagi (toqi): old peshtoq, gumbazli shift, tuynuklardan tushgan nur */
const TL=26,TOQI=w=>{const g=new T.Group(),R0=4.15,H0=10.4,W0=8,s=new T.Shape();s.moveTo(-W0,0);s.lineTo(-W0,H0);s.lineTo(W0,H0);s.lineTo(W0,0);s.lineTo(R0,0);s.lineTo(R0,4.1);s.quadraticCurveTo(R0-.1,7.1,0,8.5);s.quadraticCurveTo(-R0+.1,7.1,-R0,4.1);s.lineTo(-R0,0);
 const geo=new T.ShapeGeometry(s,10),p=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+W0)/(2*W0),p.getY(i)/H0);
 const face=tex(1024,666,(c,W,H)=>{brick(c,W,H,'#d9a864','#c08a4a');const e=(x)=>512+x*64,y=v=>H-v*64;const path=d=>{c.beginPath();c.moveTo(e(-R0-d),H);c.lineTo(e(-R0-d),y(4.1));c.quadraticCurveTo(e(-R0+.1-d),y(7.1+d*.7),e(0),y(8.5+d));c.quadraticCurveTo(e(R0-.1+d),y(7.1+d*.7),e(R0+d),y(4.1));c.lineTo(e(R0+d),H)};
  c.fillStyle='#0b4f70';c.fillRect(14,14,W-28,H);c.fillStyle='#157b93';c.fillRect(34,34,W-68,H);for(let i=0;i<16;i++)for(let j=0;j<11;j++){c.fillStyle=(i+j)%2?'#38c1c4':'#f6e3b4';star(c,34+i*64,66+j*64,17,.45)}
  tiles(c,14,14,W-28,40);path(1);c.fillStyle='#f6e3b4';c.fill();path(.82);c.fillStyle='#0b4f70';c.fill();for(let i=0;i<9;i++)[-1,1].forEach(q=>{c.fillStyle='#ffd24a';star(c,e(q*(R0+.42)),H-20-i*30,10,.45)});path(.16);c.fillStyle='#ffd24a';c.fill()});
 const fm=new T.MeshLambertMaterial({map:face,side:T.DoubleSide});g.add(m(geo,fm,[0,0,0]));
 const inn=(rep)=>{const x=tex(256,256,(c,W,H)=>{brick(c,W,H,'#a87643','#8a5a30');c.fillStyle='#0f6f86';c.fillRect(0,0,W,20);c.fillStyle='#ffd24a';c.fillRect(0,20,W,5)},rep);return x};
 [-1,1].forEach(q=>{const a=m(new T.PlaneGeometry(TL,4.1,13,1),new T.MeshLambertMaterial({map:inn([7,1])}),[q*4.1,2.05,-TL/2],[1,1,1],[0,-q*Math.PI/2,0]);g.add(a)});
 const vm=tex(512,512,(c,W,H)=>{brick(c,W,H,'#9a6a3a','#9a6a3a');c.strokeStyle='#d9a864';c.lineWidth=22;c.strokeRect(0,0,W,H);c.strokeStyle='#157b93';c.lineWidth=8;c.strokeRect(18,18,W-36,H-36);c.fillStyle='#fff0b0';star(c,256,256,80,.5);c.fillStyle='#fffbe6';star(c,256,256,46,.5)},[4,5]);
 g.add(m(new T.CylinderGeometry(4.1,4.1,TL,18,13,true,-Math.PI/2,Math.PI),new T.MeshLambertMaterial({map:vm,side:T.BackSide,emissive:0xffffff,emissiveMap:vm,emissiveIntensity:w.night?.25:.32}),[0,4.1,-TL/2],[1.01,1,1.07],[-Math.PI/2,0,0]));
 if(w.snow)g.add(m(G.box,M('#ffffff'),[0,H0+.15,-.3],[16.4,.4,1]));
 for(let i=0;i<5;i++)[-1,1].forEach(q=>g.add(m(G.cyl,M('#3a2a1c'),[q*3.8,4.4,-3-i*5],[.02,1,.02]),m(G.sph,new T.MeshBasicMaterial({color:C('#ffce6a')}),[q*3.8,3.8,-3-i*5],[.2,.27,.2])));
 return g};
const PW={mag:()=>grp(m(new T.TorusGeometry(.34,.13,10,20,Math.PI),M('#e2332d'),[0,.1,0]),m(G.box,M('#eef2f5'),[-.34,-.04,0],[.26,.26,.26]),m(G.box,M('#eef2f5'),[.34,-.04,0],[.26,.26,.26])),
 fly:()=>gilam(.62),shoe:()=>grp(m(G.sph,M('#111216'),[0,0,-.08],[.22,.16,.46]),m(G.cyl,M('#c0392b'),[0,.12,.14],[.17,.1,.17]),...[-1,1].map(s=>m(G.sph,M('#ffffff'),[s*.3,.14,.16],[.2,.1,.24],[0,0,s*.6])))};
let gT;const gilam=(s=1)=>{gT=gT||TM(tex(256,320,(c,w,h)=>{ikat(c,w,h,['#a8243a','#ffd24a','#1f7f8c','#fff3da']);c.strokeStyle='#ffd24a';c.lineWidth=16;c.strokeRect(8,8,w-16,h-16)}));const g=grp(m(G.box,gT,[0,0,0],[1.7*s,.07*s,2.2*s]));for(let i=0;i<7;i++)[-1,1].forEach(z=>g.add(m(G.box,M('#ffd24a'),[(-.72+i*.24)*s,0,z*1.18*s],[.05*s,.04*s,.2*s])));return g};
const proto={},spawn=k=>(proto[k]||(proto[k]=OB[k]())).clone();
function skyT(w){return tex(16,512,(c,W,H)=>{const q=c.createLinearGradient(0,0,0,H);q.addColorStop(0,w.sky[0]);q.addColorStop(.62,w.sky[1]);q.addColorStop(1,w.fog);c.fillStyle=q;c.fillRect(0,0,W,H)})}
function backT(w,k){return tex(1024,384,(c,W,H)=>{const mt=(col,b,a,f)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=16)c.lineTo(x,b-Math.abs(Math.sin(x*f+a)*70+Math.sin(x*f*2.3+a)*34));c.lineTo(W,H);c.fill()};
 if(w.night){c.fillStyle='#fff';for(let i=0;i<90;i++){c.globalAlpha=.4+i%5*.12;c.fillRect((i*173)%W,(i*67)%230,3,3)}c.globalAlpha=1;c.fillStyle='#fff2c9';c.beginPath();c.arc(660,90,38,0,7);c.fill()}else{c.fillStyle='rgba(255,255,255,.85)';[[180,80],[760,60],[480,120]].forEach(([x,y])=>{c.beginPath();[[0,0,26],[30,-12,32],[64,-2,26],[92,6,17]].forEach(([p,q,r])=>{c.moveTo(x+p+r,y+q);c.arc(x+p,y+q,r,0,7)});c.fill()})}
 mt(w.night?'#2c2a5c':k=='qishloq'?'#7fb0cf':'#a9c6d6',270,1,.008);if(k=='qishloq'||k=='qish')mt(k=='qish'?'#f3f8fd':'#6fa862',330,3,.012);
 if(k!='qishloq'){[[150,60],[330,40],[640,46],[860,66],[500,30]].forEach(([x,r],i)=>{c.fillStyle=w.night?'#4a3f74':'#d3aa72';c.fillRect(x-r,H-90,r*2,90);c.fillStyle=w.night?'#2d6d92':'#2f9fa8';c.beginPath();c.moveTo(x-r*.85,H-90);c.bezierCurveTo(x-r*1.2,H-90-r,x-r*.3,H-90-r*1.2,x,H-90-r*1.7);c.bezierCurveTo(x+r*.3,H-90-r*1.2,x+r*1.2,H-90-r,x+r*.85,H-90);c.fill();if(w.snow){c.fillStyle='#fff';c.beginPath();c.ellipse(x,H-90-r*1.15,r*.5,r*.34,0,0,7);c.fill()}});[[235,170],[760,190]].forEach(([x,h])=>{c.fillStyle=w.night?'#5a4b80':'#c79a63';c.beginPath();c.moveTo(x-15,H);c.lineTo(x-9,H-h);c.lineTo(x+9,H-h);c.lineTo(x+15,H);c.fill();c.fillStyle=w.night?'#2d6d92':'#2f9fa8';[.4,.65,.9].forEach(q=>c.fillRect(x-12,H-h*q,24,8))})}})}
function roadT(w){return tex(512,512,(c,W,H)=>{c.fillStyle=w.road[1];c.fillRect(0,0,W,H);for(let y=0;y<8;y++)for(let x=0;x<9;x++){c.fillStyle=[w.road[0],w.road[2],w.road[0],w.road[0]][(x*7+y*3)%4];c.beginPath();c.roundRect(x*64-(y%2)*32+3,y*64+3,58,58,w.snow?26:12);c.fill()}},[3,14])}
/* ---------- sahna ---------- */
const used={has:q=>q===gT||q===mT||[...mats.values()].includes(q)};
const LN=[-2,0,2],SEG=8,NS=9,LEN=SEG*NS;
function create(canvas,opt){
 const R=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:!!opt.keep});R.outputEncoding=T.sRGBEncoding;
 const S=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.1,160);let w,houses=[],road,world=new T.Group(),bob,nev,act=[],obs=[],coins=[],t=0,sp=13,role=opt.role||'run',key={},shadowM=new T.MeshBasicMaterial({map:tex(64,64,(c)=>{const q=c.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(20,10,0,.55)');q.addColorStop(1,'rgba(20,10,0,0)');c.fillStyle=q;c.fillRect(0,0,64,64)}),transparent:true,depthWrite:false});
 const sh=r=>{const o=m(new T.PlaneGeometry(1,1),shadowM,[0,.03,0],[r,r,1],[-Math.PI/2,0,0]);S.add(o);return o};
 const hemi=new T.HemisphereLight(),sun=new T.DirectionalLight();sun.position.set(-5,9,7);S.add(hemi,sun,world);
 const flakes=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([...Array(900)].map((_,i)=>i%3==0?(Math.random()-.5)*18:i%3==1?Math.random()*11:-Math.random()*36+6),3)),new T.PointsMaterial({color:0xffffff,size:.12}));S.add(flakes);
 function free(o){o.traverse(x=>{if(x.isMesh){if(x.geometry&&!Object.values(G).includes(x.geometry))x.geometry.dispose()}})}
 const drop=o=>o.traverse(x=>x.isMesh&&[].concat(x.material).forEach(q=>{if(q.map&&q.map!==mT&&q!==shadowM&&!used.has(q)){q.map.dispose();q.dispose()}}));
 function setWorld(k){S.background&&S.background.dispose&&S.background.dispose();key.w=k;w=WORLDS[k];world.children.slice().forEach(c=>{world.remove(c);free(c);drop(c)});houses=[];gate=TOQI(w);gate.position.z=-150;gate.visible=false;world.add(gate);S.background=skyT(w);S.fog=new T.Fog(C(w.fog),26,LEN-8);hemi.color=C(w.amb[0]);hemi.groundColor=C(w.amb[1]);hemi.intensity=w.amb[2];sun.color=C(w.sun[0]);sun.intensity=w.sun[1];flakes.visible=!!w.snow;
  road=m(new T.PlaneGeometry(7.4,LEN+20),TM(roadT(w)),[0,0,-LEN/2+10],[1,1,1],[-Math.PI/2,0,0]);world.add(road);
  [-1,1].forEach(s=>{world.add(m(G.box,w.grass?M(w.grass):M(w.road[2]),[s*5.6,.04,-LEN/2+10],[4,.22,LEN+20]));if(!w.grass)world.add(m(G.box,M(w.snow?'#ffffff':w.road[1]),[s*3.72,.08,-LEN/2+10],[.22,.3,LEN+20]))});
  const bk=new T.Mesh(new T.PlaneGeometry(150,46),new T.MeshBasicMaterial({map:backT(w,key.w),transparent:true,fog:false,depthWrite:false}));bk.material.defines={NOBEND:''};bk.position.set(0,14,-LEN-18);world.add(bk);
  const F=[0,1,2].map(i=>TM(tex(W,H,c=>w.f(c,i)))),side=M(w.wall),h0=w.h||4.2;
  [-1,1].forEach(s=>{for(let i=0;i<NS;i++){const j=(i*2+(s>0?1:0))%3,h=h0+((i*5+(s>0?2:0))%3)*.45,g=new T.Group();const ms=[side,side,side,side,side,side];ms[s<0?0:1]=F[j];g.add(m(G.box,ms,[s*6.3,h/2,0],[2.6,h,SEG-(w.grass?2.2:.25)]));g.add(m(G.box,M(w.snow?'#ffffff':w.night?'#5a4668':'#9a6433'),[s*6.2,h+.1,0],[3.1,w.snow?.42:.2,SEG-(w.grass?1.9:.05)]));const e=w.x(i+(s>0?1:0),s);e.position.set(s*4.55,.12,(i%2?1.2:-.8));g.add(e);g.position.z=-i*SEG+6;world.add(g);houses.push(g)}})}
 let gate=new T.Group(),dist=0;
 const lineM=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,fog:false}),LS=[...Array(18)].map((_,i)=>{const o=m(G.box,lineM,[0,0,-i*2.4],[.035,.035,3.4]);o.a=i*2.4;S.add(o);return o});
 // tezlik chiziqlari: uchganda kuchli, tez yugurganda yengil
 function lines(d,v,A){const k=mode=='play'?(A.fly>0?.6:Math.max(0,sp-15)*.05):0;lineM.opacity+=(Math.min(.6,k)-lineM.opacity)*Math.min(1,d*4);LS.forEach(o=>{o.visible=lineM.opacity>.02;o.position.z+=v*1.7;if(o.position.z>5||o.position.z<-50){const r=3+Math.random()*2.4,q=Math.random()*Math.PI;o.position.set(cam.position.x+Math.cos(q)*r,cam.position.y-1.6+Math.sin(q)*r*.9,-34-Math.random()*10)}});if(A.fly>0&&Math.random()<d*40)burst(A.x+(Math.random()-.5)*1.2,A.y,A.z+1.2,1,Math.random()<.5?'#ffd24a':'#ffffff',1.2,.13)}
 function setFit(k){key.f=k;[bob,nev].forEach(p=>{if(p){S.remove(p.g);free(p.g);drop(p.g)}});bob=bobo(k);nev=nevara(FITS[k].hat);S.add(bob.g,nev.g);act=[{p:nev,l:1,x:0,v:0,y:0,duck:0,s:act[0]?act[0].s:sh(1.5)},{p:bob,l:1,x:0,v:0,y:0,duck:0,s:act[1]?act[1].s:sh(1.8)}];place()}
 function place(){const run=role=='run';stars.visible=seat.visible=false;act.forEach(a=>{a.x=0;a.l=1;a.y=0;a.v=0;a.duck=0;a.act=a.seen=a.from=null;a.pl=1;a.g=a.air=a.fly=a.mag=a.shoe=a.im=a.st=0;a.p.g.rotation.y=0});act[1].p.kal.visible=true;act[1].p.lid.visible=false;hats(false);noFly();cy=0;act[0].z=run?-3.4:-6.5;act[1].z=run?0:1.4;if(mode=='demo'){act[1].l=act[1].pl=2;act[1].x=2}act[0].s0=act[1].s0=1}
 const coin=(l,y,z)=>{if(z>clr)return;const c=grp(m(G.cyl,M('#ffcf3f',{emissive:C('#8a5600')}),[0,0,0],[.36,.1,.36],[Math.PI/2,0,0]),m(G.cyl,M('#e09a1a',{emissive:C('#5a3000')}),[0,0,0],[.23,.12,.23],[Math.PI/2,0,0]));c.position.set(LN[l],y,z);c.rotation.y=z*.4;S.add(c);coins.push(c)};
 const place1=(kk,l,z)=>{const dam=kk.startsWith('dam');if(dam)z+=.3*Math.max(0,z+76);if(z>clr)return;const o=spawn(kk),yuk=kk.startsWith('yuk')||dam,ln=dam?VL:YL;o.position.set(LN[l],0,z);const q=m(new T.PlaneGeometry(1,1),shadowM,[0,.03,yuk?-ln/2:0],yuk?[2.9,ln+2,1]:[2.3,2.6,1],[-Math.PI/2,0,0]);o.add(q);o.userData={low:o.userData.low,l,k:dam?'dam':yuk?'yuk':kk,ramp:yuk&&!dam&&kk[4]=='1',len:yuk?ln:0,on:dam};S.add(o);obs.push(o)};
 // yo'l masofaga bog'langan: do'st bilan ikkala telefonda bitta urug'dan (seed) aynan bir xil chiqadi
 let rnd=Math.random;const mulb=s=>()=>{s=s+0x6D2B79F5|0;let q=Math.imul(s^s>>>15,1|s);q=q+Math.imul(q^q>>>7,61|q)^q;return((q^q>>>14)>>>0)/4294967296};
 // T soniyada bosilgan yo'l va tezlik (app/duel.py dagi meters() bilan bir xil)
 const way=q=>{const a=q<45?q*q/90:q-22.5,u=Math.max(0,q-45),b=u<120?u*u/240:u-60;return cfg.sp*(q+.28*a+.3*b)},pace=q=>cfg.sp*(1+.28*Math.min(1,q/45)+.3*Math.min(1,Math.max(0,q-45)/120)),wide=s=>cfg.gap*(1+.3*Math.min(1,Math.max(0,s-700)/2500));
 let nx=0,clr=12;const lay=()=>{while(nx<=dist+62){const s=nx;nx+=wide(s)+row(dist-s,s)}};
 const SM=['arava','tandir','arqon','eshak'],rn=n=>rnd()*n|0;let noVan=1;let pk=122,lastP='';
 function row(z,s){const play=mode=='play';let fr=rn(3);if(play&&Math.abs(fr-lastFr)>1)fr=1;lastFr=fr;
  // qarshidan keladigan mikroavtobus: tezroq yaqinlashadi, shuning uchun oldingi qatordan uzoqroq qo'yiladi
  if(play&&!noVan&&s>100&&rnd()<cfg.van){noVan=1;const L=[0,1,2].filter(l=>l!=fr),two=rnd()<.3;(two?L:[L[rn(2)]]).forEach(l=>place1('dam'+rn(3),l,z-14));for(let i=0;i<6;i++)coin(fr,1,z-2-i*1.6);return 14}
  noVan=0;
  if(rnd()<(play?cfg.yuk:.3)){const ot=[0,1,2].filter(l=>l!=fr),two=rnd()<.45,L=two?ot:[ot[rn(2)]],rp=rnd()<.7?L[rn(L.length)]:-1;L.forEach(l=>place1('yuk'+rn(3)+(l==rp?1:0),l,z));
   if(rp>=0){for(let i=0;i<3;i++)coin(rp,1.35+i*.75,z+2.9-i*1.4);for(let i=0;i<5;i++)coin(rp,HT+1,z-1.4-i*1.6)}else for(let i=0;i<6;i++)coin(fr,1,z-i*1.5);
   if(!two&&rnd()<cfg.fill){const l=ot.find(x=>x!=L[0]);place1(SM[rn(4)],l,z-5)}return YL}
  let arc=0;for(let l=0;l<3;l++){if(l==fr)continue;if(rnd()<(play?cfg.fill:.62)){const kk=SM[rn(4)];place1(kk,l,z);if(kk=='tandir'&&!arc&&rnd()<.45){arc=1;for(let i=-2;i<=2;i++)coin(l,1+1.5*(1-i*i/5),z+i*1.35)}}}
  if(!arc&&rnd()<.8)for(let i=0;i<5;i++)coin(fr,1,z+2-i*1.5);
  if(play&&s>=pk){pk=s+95+rn(40);const K=Object.keys(PW).filter(k=>k!=lastP),k=K[rn(K.length)];lastP=k;if(z-7.6>clr)return 0;const g=grp(PW[k](),m(new T.TorusGeometry(.72,.045,8,28),new T.MeshBasicMaterial({color:C('#fff2a8')})));g.position.set(LN[fr],1.25,z-7.6);g.pw=k;S.add(g);coins.push(g)}
  return 0}
 let next=0,mode='demo',it=0,et=0,res=null,cfg={sp:13,gap:15,fill:.62,err:.03,drift:.014},T0=0,gap=.55,lastFr=1;
 const stars=grp(...[0,1,2,3,4].map(k=>m(new T.OctahedronGeometry(.13),new T.MeshBasicMaterial({color:C('#ffd93b')}),[Math.cos(k*1.257)*.6,0,Math.sin(k*1.257)*.6])));stars.visible=false;S.add(stars);
 const seat=grp(m(G.box,M('#9a6433'),[0,.62,0],[1.15,.12,.9]),m(G.box,M('#c0392b'),[0,.7,0],[1.05,.07,.8]),...[[-.48,-.35],[.48,-.35],[-.48,.35],[.48,.35]].map(([x,z])=>m(G.box,M('#6b3b17'),[x,.3,z],[.1,.6,.1])));seat.visible=false;S.add(seat);
 const hats=own=>{act[1].p.hat.visible=own;act[0].p.hat.visible=!own};
 function seed(){obs.concat(coins).forEach(o=>S.remove(o));obs=[];coins=[];if(mode=='play'){pk=122;lastP='';nx=34;lay();return}let z=-16;while(z>-62)z-=15+row(z);next=-62-z}
 /* zarrachalar */
 const parts=[...Array(36)].map(()=>{const o=m(G.ico,new T.MeshBasicMaterial(),[0,0,0]);o.visible=false;o.l=0;S.add(o);return o});let pi=0;
 function burst(x,y,z,n,col,sp0=3,s=.1){for(let i=0;i<n;i++){const o=parts[pi=(pi+1)%36];o.material.color.copy(C(col));o.position.set(x,y,z);o.v=[(Math.random()-.5)*sp0,Math.random()*sp0,(Math.random()-.2)*sp0];o.l=.45;o.s=s*(.6+Math.random()*.8);o.visible=true}}
 const carpets=[gilam(),gilam()],noFly=()=>carpets.forEach(c=>c.visible=false);noFly();S.add(...carpets);let shake=0;
 const top=(o,z,y)=>{const u=o.userData,q=o.position.z-z;if(!u.len)return 0;if(u.ramp&&q<0&&q>=-RL)return HT*(1+q/RL);return q>=0&&q<=u.len&&y>=HT-.8?HT:0};
 const ground=a=>{let g=0;for(const o of obs)if(o.userData.len&&Math.abs(o.position.x-a.x)<1.05)g=Math.max(g,top(o,a.z,a.y));return g};
 const jump=a=>{if(!a.air&&!(a.fly>0)){a.v=a.shoe>0?11.6:8.3;a.air=1;a.y+=.03;a.duck=0}},duck=a=>{a.duck=.6};
 const busy=(l,z0,z1,a)=>obs.some(o=>{const u=o.userData;if(u.l!=l||(u.len&&a.y>1.4))return false;return o.position.z+(u.ramp?RL:0)>z1&&o.position.z-(u.len||1)<z0});
 function brain(a){const ah=obs.filter(o=>o.position.z<a.z-.5&&o.position.z>a.z-Math.max(7.5,sp*.62)*(o.userData.on?1.45:1)-(o.userData.ramp?RL:0)&&o.userData.l==a.l).sort((x,y)=>y.position.z-x.position.z)[0];if(!ah)return;if(a.seen!=ah){a.seen=ah;a.bad=mode=='play'&&Math.random()<cfg.err*(1+T0/60);a.pref=Math.random()<.75}const u=ah.userData;if(a.bad||a.im>.1||(a.act&&a.act[1]==ah)||(u.len&&(u.ramp||a.y>1.4)))return;if(u.low==1&&a.pref){a.act=['j',ah];return}if(u.low==2&&a.pref){a.act=['d',ah];return}
  const far=ah.position.z-3,c=[a.l-1,a.l+1,a.l-2,a.l+2].filter(l=>l>=0&&l<3&&!busy(l,a.z+1.3,far,a)&&(Math.abs(l-a.l)<2||!busy(1,a.z+1.3,a.z-5,a)));if(c.length)a.l=c[0];else if(u.low==1)a.act=['j',ah];else if(u.low==2)a.act=['d',ah]}
 function step(d){if(mode=='intro')return intro(d);if(mode=='idle')return;t+=d;const v=mode=='play'?way(T0+d)-dist:sp*d;houses.forEach(h=>{h.position.z+=v;if(h.position.z>14)h.position.z-=LEN});road.material.map.offset.y+=v*14/(LEN+20);
  const A=me(),cz=cam.position.z;if(mode=='play'||mode=='demo'){gate.position.z+=v;if(gate.position.z>TL+8)gate.position.z=-150-Math.random()*60;gate.visible=gate.position.z>-84;houses.forEach(h=>h.children[2].visible=!gate.visible||h.position.z>gate.position.z+2.5||h.position.z<gate.position.z-TL-2.5)}if(mode=='play')dist+=v;lines(d,v,A);
  for(let i=obs.length-1;i>=0;i--){const o=obs[i],u=o.userData;o.position.z+=v;if(u.on&&mode=='play'){o.position.z+=v*.3;if(!u.h&&o.position.z>A.z-26){u.h=1;if(Math.abs(u.l-A.l)<2)opt.horn&&opt.horn()}}o.visible=o.position.z-o.userData.len<cz-1&&(o.userData.len>0||o.position.z<cz-1.4);if(o.position.z-o.userData.len>12){S.remove(o);obs.splice(i,1)}}
  for(let i=coins.length-1;i>=0;i--){const o=coins[i],p=o.position;p.z+=v;o.rotation.y+=d*4;if(mode=='play'||mode=='demo'){const hy=A.y+1;if(!o.pw&&A.mag>0&&p.z>A.z-10&&p.z<A.z+1.5){const k=Math.min(1,d*11);p.x+=(A.x-p.x)*k;p.y+=(hy-p.y)*k;p.z+=(A.z-.2-p.z)*k*.6}
    if(Math.abs(p.z-A.z)<.75&&Math.abs(p.x-A.x)<.9&&Math.abs(p.y-hy)<1.25){S.remove(o);coins.splice(i,1);if(o.pw)power(o.pw);else{burst(p.x,p.y,p.z,3,'#ffe27a',3.2,.09);opt.coin&&opt.coin()}continue}}
   o.visible=p.z<cz-1.5;if(p.z>9){S.remove(o);coins.splice(i,1)}}
  if(mode=='play')lay();else if((next-=v)<=0)next=15+row(-62);
  parts.forEach(o=>{if(o.l>0){o.l-=d;o.v[1]-=9*d;o.position.x+=o.v[0]*d;o.position.y+=o.v[1]*d;o.position.z+=o.v[2]*d+v*.35;const s=Math.max(0,o.l/.45)*o.s;o.scale.set(s,s,s);if(o.l<=0)o.visible=false}});
  act.forEach((a,i)=>{const mine=a==A;if(mode=='demo'||(mode=='play'&&!mine&&!cfg.duel))brain(a);if(a.act){const o=a.act[1],dz=a.z-o.position.z,k=sp/13;if(dz<(a.act[0]=='j'?3.7:2.3)*k){a.act[0]=='j'?jump(a):duck(a);a.act=null}}
   if(a.l!=a.pl){a.from=a.pl;a.pl=a.l}const dx=LN[a.l]-a.x;a.x+=Math.sign(dx)*Math.min(Math.abs(dx),(5+Math.abs(dx)*9)*d);for(const k of['im','st','mag','shoe','duck'])a[k]=Math.max(0,(a[k]||0)-d);
   if(a.fly>0){a.fly-=d;a.y+=(4.4+Math.sin(t*3)*.12-a.y)*Math.min(1,d*5);a.v=0;a.air=1;a.im=1.2;const carpet=carpets[i];if(a.fly<=0)carpet.visible=false;else{carpet.visible=true;carpet.position.set(a.x,a.y+.02,a.z);carpet.rotation.set(.06*Math.sin(t*5),0,-dx*.18)}}
   else{const g=ground(a);if(a.air||a.y>g+.35){a.air=1;a.v-=23*d;a.y+=a.v*d;if(a.y<=g){const hard=a.v<-5;a.y=g;a.v=0;a.air=0;if(hard)burst(a.x,g+.1,a.z+.2,5,w.snow?'#ffffff':'#d9c29a',2.6,.13)}}else{a.y=g;a.v=0}a.g=g}
   if(mode=='play'){const z=role=='run'?(i?.3+gap*9:-1.2):(i?1.4:-.6-gap*12);a.z+=(z-a.z)*Math.min(1,d*4)}
   pose(a.p,t*(i?11:12.8)+i,{jump:a.air&&!(a.fly>0),fly:a.fly>0,roll:a.duck>0?a.duck/.6:0,lean:-dx*.16,stum:a.st});put(a,i)});
  uB.value.x=mode=='play'?Math.sin(T0*.22)*.0013:0;
  if(mode=='play'){T0+=d;sp=pace(T0);gap=Math.min(1,gap+(cfg.duel?-(.006+T0*.0001):role=='run'?-cfg.near*(1+T0/120):cfg.drift)*d);
   for(const a of act){if(a.im>0||(cfg.duel&&a!=me()))continue;for(const o of obs){const u=o.userData,q=o.position.z-a.z,ax=Math.abs(o.position.x-a.x);let hit=false,side=false;
     if(u.len){if(ax>1.2)continue;if(q>=0&&q<=u.len&&a.y<HT-.8){hit=true;side=q>1.1}else if(u.ramp&&q<0&&q>-RL&&a.y<HT*(1+q/RL)-1.1)hit=side=true}
     else hit=Math.abs(q)<(u.low==2?.35:u.low==1?.55:.8)&&ax<1.05&&a.y<2&&!(u.low==1&&a.y>.5)&&!(u.low==2&&a.duck>0);
     if(!hit)continue;const mv=a.from!=null&&a.from!=a.l&&Math.abs(LN[a.l]-a.x)>.3;
     // yondan tegsa qoqiladi va joyiga qaytadi, ro'paradan ursa yutqazadi
     if(mv){a.l=a.pl=a.from;a.act=null;a.im=.5;a.st=.45;const mine=a==me();nudge((role=='run'?-1:1)*(mine?.15:-.15));tell('s',a.l);burst(a.x,a.y+1,a.z-.3,5,'#ffffff',3,.1);if(mine){shake=.35;opt.bump&&opt.bump()}break}
     finish(a==act[0]?'nev':'bob',u.k);return cams(d)}}
   if(gap<=.015&&!(cfg.duel&&role!='run'))finish('catch')}
  if(mode=='end')ending(d);
  snow(d,v);cams(d)}
 function put(a,i){a.p.g.position.set(a.x,a.y+.1,a.z);const h=a.y-(a.g||0);a.s.position.set(a.x,(a.g||0)+.045,a.z);const q=(i?1.9:1.5)*Math.max(.35,1-h*.18);a.s.scale.set(q,q,1)}
 function finish(k,ob){mode='end';et=0;res={k,ob,win:(k=='nev'||k=='catch')==(role!='run'),t:T0};shake=k=='nev'||k=='bob'?.5:0;next=15;noFly();act.forEach(a=>{a.act=null;a.g=ground(a);a.y=a.g;a.duck=a.fly=a.mag=a.shoe=0});if(role=='run'&&k=='bob')act[1].z=1.3;opt.hit&&opt.hit(res)}
 const fall=(p,q)=>{pose(p,0);p.lg.concat(p.ar).forEach(l=>l.k.rotation.x=0);p.b.rotation.set(1.35*q,0,0);p.b.position.y=.28*q;p.lg[0].rotation.x=.5;p.lg[1].rotation.x=.2;p.ar[0].rotation.set(-2.2*q,0,-.7);p.ar[1].rotation.set(-2.4*q,0,.7)};
 function ending(d){const w0=et;et+=d;const [n,b]=act,k=res.k,q=Math.min(1,et*4);sp=0;
  if(k=='nev'||k=='catch'){if(k=='nev'){if(w0==0)n.z+=.9;fall(n.p,q);star(n)}else pose(n.p,0,{duck:true});n.x+=0;put(n,0);const tz=n.z+(k=='nev'?2.3:1.2),mv=Math.abs(b.z-tz)>.15;b.z+=(tz-b.z)*Math.min(1,d*5);b.x+=(n.x+.75-b.x)*Math.min(1,d*6);pose(b.p,mv?et*12:0);if(et>.9){hats(true);b.p.kal.visible=false;b.p.ar[0].rotation.set(-2.7,0,-.4);b.p.ar[1].rotation.set(-2.7,0,.4);b.y=(b.g=n.g)+Math.abs(Math.sin(et*7))*.35}put(b,1)}
  else{if(w0==0)b.z+=.9;fall(b.p,q);star(b);put(b,1);n.z-=9*d;pose(n.p,et*13);put(n,0)}
  if(w0<2.3&&et>=2.3){opt.end&&opt.end(res)}}
 const star=a=>{stars.visible=true;stars.position.set(a.x,1.5+Math.sin(et*5)*.06,a.z+1.4);stars.rotation.y=et*5};
 /* ---------- sahna: do'ppi o'g'irlandi ---------- */
 const E1=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
 function intro(d){const p0=it;it+=d;t+=d;const [n,b]=act,s=(k,x)=>{if(p0<=x&&it>x)opt.say&&opt.say(k)};s('snore',.15);s('take',2.5);s('where',4.4);s('stop',5.9);
  const rest=(p)=>{pose(p,0);p.b.rotation.set(0,0,0);p.b.position.y=0;p.lg.concat(p.ar).forEach(l=>{l.rotation.x=0;l.k.rotation.x=0});p.ar[0].rotation.set(0,0,-.2);p.ar[1].rotation.set(0,0,.2);p.h.rotation.set(0,0,0)};
  /* Bobo */
  rest(b.p);const up=E1(4.3,4.8,it),go=E1(5.9,6.2,it);b.x=0;b.y=0;b.z=.35*(1-go)-Math.max(0,it-6.1)**2*7-up*.0+(up-go)*.6*up;b.p.g.rotation.y=Math.PI*(1-go);
  if(it<4.8){b.p.lg.forEach((l,i)=>{l.rotation.x=1.35*(1-up);l.k.rotation.x=-1.25*(1-up)});b.p.b.position.y=-.02*(1-up);b.p.h.rotation.x=-.42*(1-up)+Math.sin(it*3)*.06*(1-up);b.p.ar.forEach((a,i)=>a.rotation.set(.7*(1-up),0,i?-.25:.25))}
  if(it>4.5&&go==0){const q=E1(4.5,4.9,it);b.p.ar[0].rotation.set(2.75*q,0,.38*q);b.p.ar[1].rotation.set(2.75*q,0,-.38*q);b.p.h.rotation.y=Math.sin(it*9)*.35}
  b.p.lid.visible=it<4.2;b.p.kal.visible=it>5.9;if(go>0){pose(b.p,it*12);b.p.g.rotation.y=Math.PI*(1-go)}
  /* Nevara */
  rest(n.p);const c=E1(.3,2.1,it),f=E1(3.7,4,it);n.y=0;n.x=3.1-2.05*c;n.z=-.75;n.p.g.rotation.y=1.57;
  if(it<2.1){const q=it*7;n.p.lg[0].rotation.x=Math.sin(q)*.5;n.p.lg[1].rotation.x=-Math.sin(q)*.5;n.p.ar.forEach((a,i)=>a.rotation.set(1.1+Math.sin(q+i*3)*.15,0,0));n.p.b.rotation.x=-.2;n.y=Math.abs(Math.sin(q))*.05}
  else if(it<2.5)n.p.ar[1].rotation.set(2.1*E1(2.1,2.4,it),0,-.1);
  else if(it<3.8){n.p.g.rotation.y=1.57+1.57*E1(2.5,2.8,it);n.p.ar[1].rotation.set(-2.7,0,.35);n.y=Math.abs(Math.sin((it-2.5)*7))*.32}
  if(it>=3.7){pose(n.p,it*13);n.p.g.rotation.y=3.14*(1-f);n.x=1.05-.4*f;n.z=-.75-Math.max(0,it-3.85)**1.5*3.6}
  hats(it<2.45);if(it>=5.9)b.p.hat.visible=false;put(b,1);put(n,0);if(it<4.4)b.p.g.position.y=.1;
  const z=E1(0,1.6,it),bk=E1(4.2,5,it);cam.position.set(.35-.35*bk,2.5+.7*bk,7.6-1.2*z+2.2*bk);cam.lookAt(.35*(1-bk),1.45,-.5-2*bk);snow(d,0);if(it>7.3){mode='idle';opt.introEnd&&opt.introEnd()}}
 function snow(d,v){if(w.snow){const p=flakes.geometry.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-d*2.2,z=p.getZ(i)+v*.5;if(y<0)y+=11;if(z>7)z-=40;p.setY(i,y);p.setZ(i,z)}p.needsUpdate=true}}
 function cams(d){const a=me(),Z=role=='run'?-1.2:1.4,k=Math.min(1,d*7),y=a.y*.72;shake=Math.max(0,shake-d);const sx=shake>0?Math.sin(t*70)*shake*.35:0;cy+=(y-cy)*Math.min(1,d*6);cam.position.x+=(a.x*.72-cam.position.x)*k;cam.position.y=4.35+cy+sx*.6;cam.position.z=Z+6.1;cam.lookAt(cam.position.x*.9+sx,1.25+cy*.92,Z-5);const f=fov0+(mode=='play'?Math.max(0,sp-12)*.7+(a.fly>0?7:0):0);if(Math.abs(cam.fov-f)>.05){cam.fov+=(f-cam.fov)*Math.min(1,d*3);cam.updateProjectionMatrix()}}
 let cy=0,fov0=60;
 // do'st bilan: o'z harakatim serverga ketadi (tell), do'stniki remote() orqali keladi
 const tell=(k,x)=>{if(cfg.duel&&mode=='play')opt.tell({e:[k,x,+T0.toFixed(2)]})},nudge=x=>{gap=Math.max(0,Math.min(1,gap+x));if(cfg.duel&&mode=='play'&&role!='run')opt.tell({P:x})};
 function remote(k,x,at){if(mode!='play')return;const a=act[role=='run'?1:0],l=Math.max(0,Math.min(2,x|0)),q=Math.max(0,Math.min(.25,T0-at||0));
  if(k=='l')a.l=l;if(k=='s'){a.l=a.pl=l;a.im=.5;a.st=.45;burst(a.x,a.y+1,a.z-.3,5,'#ffffff',3,.1)}if(k=='d'){duck(a);if(a.air&&!(a.fly>0))a.v=-15}if(k=='p'&&PW[x])power(x,a);
  if(k=='u'&&!(a.fly>0)){a.air=0;jump(a);a.y+=a.v*q-11.5*q*q;a.v-=23*q}}
 function power(k,a=me()){const mine=a==me();if(mine)tell('p',k);burst(a.x,a.y+1.2,a.z,8,'#fff2a8',4.5,.14);if(k=='mag')a.mag=8;if(k=='shoe')a.shoe=8;if(k=='fly'){a.fly=5;a.duck=0;let l=a.l;if(mine)for(let i=0;i<Math.floor(sp*4.4/1.9);i++){if(i%8==7)l=Math.max(0,Math.min(2,l+(l==1?(Math.random()<.5?-1:1):1-l)));coin(l,5.4,a.z-9-i*1.9)}}mine&&opt.pick&&opt.pick(k)}
 const me=()=>act[role=='run'?0:1];
 function size(W,H,dp){R.setPixelRatio(Math.min(dp||devicePixelRatio||1,2));R.setSize(W,H,false);cam.aspect=W/H;fov0=cam.fov=W/H<.75?66:W/H>1.3?44:54;cam.updateProjectionMatrix()}
 return{setWorld,setFit,seed,step,size,render:()=>R.render(S,cam),setRole(r){role=r;place()},input(k){if(mode!='play')return;const a=me();a.act=null;const l0=a.l;if(k=='l')a.l=Math.max(0,a.l-1);if(k=='r')a.l=Math.min(2,a.l+1);if(a.l!=l0)tell('l',a.l);if(k=='u'){if(!a.air)tell('u',0);jump(a)}if(k=='d'){tell('d',0);duck(a);if(a.air&&!(a.fly>0))a.v=-15}},boost(){nudge(role=='run'?cfg.up:-cfg.up)},remote,push(x){if(mode=='play')gap=Math.max(0,Math.min(1,gap+x))},pull(x){if(mode=='play')gap+=(x-gap)*.5},over(k,ob){if(mode!='end'||res.k!=k)finish(k,ob)},get s(){return{mode,gap,dist,air:!!me().air||me().duck>0,pw:{mag:me().mag/8,fly:Math.max(0,me().fly)/5,shoe:me().shoe/8},T:T0,l:me().l,l2:act[role=='run'?1:0].l,res,role,sp}},map:()=>obs.map(o=>[o.userData.k,o.userData.l,+(dist-o.position.z).toFixed(2)]),
  demo(){mode='demo';sp=13;rnd=Math.random;place();seed()},intro(){cam.fov=fov0;cam.updateProjectionMatrix();uB.value.x=0;place();obs.concat(coins).forEach(o=>S.remove(o));obs=[];coins=[];mode='intro';gate.visible=false;lineM.opacity=0;LS.forEach(o=>o.visible=false);it=0;seat.visible=true;intro(0)},skip(){if(mode=='intro'){it=7.4;intro(0)}},
  ready(r,c){role=r;cfg=c;mode='play';sp=c.sp;T0=c.T||0;gap=c.duel?c.G:r=='run'?.55:.6;dist=way(T0);rnd=c.duel?mulb(c.seed):Math.random;clr=T0?-22:12;noVan=1;gate.position.z=-120;gate.visible=false;place();lastFr=1;seed();clr=12;act[0].z=r=='run'?-1.2:-.6-gap*12;act[1].z=r=='run'?.3+gap*9:1.4;act.forEach((a,i)=>{pose(a.p,1);put(a,i)});cam.position.x=0;cams(1);mode='idle'},play(){mode='play'},pause(){if(mode!='play')return false;mode='idle';return true},gate(z){gate.position.z=z;gate.visible=true},spawn(k,l,z){place1(k,l,z)},
  auto(on){this._a=on},pilot(e,g){const a=me(),x=cfg.err;if(g){const c=coins.filter(c=>Math.abs(c.position.y-a.y-1)<1.6&&c.position.z<a.z&&c.position.z>a.z-9)[0];if(c){const l=LN.indexOf(c.position.x);if(l>=0&&l!=a.l&&Math.random()<g&&!busy(l,a.z+1.5,a.z-9,a))a.l=l}}cfg.err=e;brain(a);cfg.err=x},dbg(){const a=me();return{y:a.y,air:a.air,fly:a.fly,duck:a.duck,calls:R.info.render.calls}},get info(){return R.info},
 dispose(){obs.concat(coins).forEach(free);drop(S);S.background&&S.background.dispose();R.dispose();R.forceContextLoss&&R.forceContextLoss()}}}
return{create,WORLDS,FITS}})();
const TXT={
uz:{t:"Quvlashmachoq",s:"Nevara Boboning do'ppisini olib qochdi!",lvl:"Bot darajasi",lv:["Oson","O'rta","Qiyin"],r1:"1-raund",r2:"2-raund",bot:"Bot bilan",friend:"Do'st bilan",diff:"Qiyinlik",call:"Do'stni chaqirish",send:"Havolani yuborish",inv:"Quvlashmachoq o'ynaymizmi? Biringiz qochasiz, biringiz quvlaysiz! 🏃",whint:"Do'stingiz havolani bossa, o'yin ikkalangizda birga boshlanadi",wback:"{n} qaytishi bilan o'yin boshlanadi",waiting:"Kutilmoqda",conn:"Ulanmoqda…",resume:"O'yinga qaytish",off:"{n} chiqib ketdi",offp:"1 daqiqa ichida qaytmasa, siz yutasiz",ask:"O'yindan chiqasizmi?",askp:"1 daqiqa ichida qaytmasangiz, yutqazasiz",stay:"O'yinda qolaman",exit:"Chiqaman",mygone:"O'yindan chiqib ketgansiz",re:"Davom etish",rew:"Do'stingizni kutyapmiz…",wants:"{n} davom etmoqchi!",swap:["Hozir almashasiz: endi siz qochasiz","Hozir almashasiz: endi siz quvlaysiz"],dsc:"Siz {a} : {b} {n}",dm:"Qochgan masofa: siz {a} m, {n} {b} m",dfin:["{n} yutdi","Durang 🤝","Siz yutdingiz! 🏆"],look:"Mahalla va kiyim",change:"O'zgartirish",ok:"Tayyor",wt:"Mahalla ko'rinishi",ft:"Bobo kiyimi",go:"Boshlash",skip:"O'tkazib yuborish",cont:"Davom etish",newg:"Yangi o'yin",close:"Yopish",coins:"tanga",
 w:["Eski mahalla","Bozor","Registon","Qishki mahalla","Tungi shahar","Tog' qishlog'i"],f:["Yo'l-yo'l to'n","Zarchopon","Adras","Qorbobo","Sportchi","Pahlavon"],
 sc:["Xrrr… xrrr… 😴","Hehe, do'ppi endi meniki! 😄","Iya! Do'ppim qani?!","To'xta, shumtaka! Qaytar do'ppimni! 😤"],
 srun:["To'xta, shumtaka!","Do'ppimni ber!","Ushlasam, idish yuvasan!","Voy, belim!"],schase:["Bobo, yetolmaysiz!","Do'ppi menga yarashdi-ku!","Tezroq, Bobojon!"],
 hit:["Voy!","Voy, belim!","Qo'lga tushding!"],
 aim:["Do'ppini olib qoching!","Do'ppini qaytarib oling!"],h:["Siz Nevarasiz. Qoching!","Siz Bobosiz. Quvlang!"],p:["Bobo do'ppisini qaytarib olmoqchi.","Nevara do'ppingizni olib qochyapti."],
 r:["To'siqqa urilsangiz, yutqazasiz","Tanga yig'ing, tezroq yugurasiz","Bobo to'siqqa urilguncha tutqich bermang","Nevarani tuting yoki u urilguncha quvlang"],b:["Qochdim!","Quvladim!"],tip:"Barmoq bilan suring\n← → ↑ ↓",
 ob:["tarvuz aravasiga","tandirga","osilgan gilamga","eshakka","yuk mashinasiga","mikroavtobusga"],pw:["Magnit!","Uchar gilam!","Sehrli kalish!"],
 yrun:["Siz {o} urildingiz. Bobo do'ppisini qaytarib oldi.","Bobo {o} urildi. Do'ppi sizda qoldi!","Bobo sizga yetib oldi va do'ppisini qaytarib oldi."],
 ychase:["Nevara {o} urildi. Do'ppi yana boshingizda!","Siz {o} urildingiz. Nevara do'ppi bilan qochib ketdi.","Nevarani tutdingiz. Do'ppi yana boshingizda!"],
 pts:"ball",rec:"Yangi rekord! 🔥 {n} ball",best:"{n} ball · Rekord: {b}",pz:"To'xtatildi",pzp:"Dam olib, davom eting. Chiqsangiz, yutqazgan hisoblanasiz.",pzb:"Davom etish",pzx:"Chiqish",over:"1-raund tugadi",win:"Yutdingiz! 🎉",lose:"Yutqazdingiz 😅",next:"2-raund: endi siz quvlaysiz",score:"Hisob: siz {a}, bot {b}",fin:["Bot yutdi 😅","Durang 🤝","Siz g'olibsiz! 🏆"],shareb:"Do'stimga ko'rsataman",share:"Men DAVRA'da Boboning do'ppisini olib qochdim, tutolmadi! Sen-chi? 🏃",wins:"G'alabalaringiz: {n}"},
ru:{t:"Догонялки",s:"Внук стащил у дедушки тюбетейку!",lvl:"Уровень бота",lv:["Легко","Средне","Сложно"],r1:"1-й раунд",r2:"2-й раунд",bot:"С ботом",friend:"С другом",diff:"Сложность",call:"Позвать друга",send:"Отправить ссылку",inv:"Сыграем в «Догонялки»? Один убегает, другой догоняет! 🏃",whint:"Друг нажмёт на ссылку, и игра начнётся у вас обоих",wback:"Начнём, как только вернётся {n}",waiting:"Ждём",conn:"Подключение…",resume:"Вернуться в игру",off:"{n} вне игры",offp:"Если не вернётся за 1 минуту, вы победите",ask:"Выйти из игры?",askp:"Если не вернётесь за 1 минуту, проиграете",stay:"Остаться",exit:"Выйти",mygone:"Вы вышли из игры",re:"Продолжить",rew:"Ждём друга…",wants:"{n} хочет продолжить!",swap:["Меняемся: теперь убегаете вы","Меняемся: теперь догоняете вы"],dsc:"Вы {a} : {b} {n}",dm:"Дистанция: вы {a} м, {n} {b} м",dfin:["Победа: {n}","Ничья 🤝","Вы победили! 🏆"],look:"Махалля и наряд",change:"Изменить",ok:"Готово",wt:"Вид махалли",ft:"Наряд дедушки",go:"Начать",skip:"Пропустить",cont:"Продолжить",newg:"Новая игра",close:"Закрыть",coins:"монет",
 w:["Старая махалля","Базар","Регистан","Зимняя махалля","Ночной город","Горный кишлак"],f:["Полосатый чапан","Золотой чапан","Адрас","Дед Мороз","Спортсмен","Богатырь"],
 sc:["Хррр… хррр… 😴","Хе-хе, тюбетейка теперь моя! 😄","Ой! Где моя тюбетейка?!","Стой, проказник! Верни тюбетейку! 😤"],
 srun:["Стой, проказник!","Отдай тюбетейку!","Поймаю — будешь мыть посуду!","Ой, спина!"],schase:["Дедушка, не догоните!","А мне тюбетейка идёт!","Быстрее, дедушка!"],
 hit:["Ой!","Ой, спина!","Попался!"],
 aim:["Унесите тюбетейку!","Верните тюбетейку!"],h:["Вы — внук. Бегите!","Вы — дедушка. Догоняйте!"],p:["Дедушка хочет вернуть свою тюбетейку.","Внук убегает с вашей тюбетейкой."],
 r:["Врежетесь в препятствие — проиграете","Собирайте монеты, побежите быстрее","Убегайте, пока дедушка не врежется","Поймайте внука или гоните, пока он не врежется"],b:["Бегу!","Догоняю!"],tip:"Проводите пальцем\n← → ↑ ↓",
 ob:["в тележку с арбузами","в тандыр","в ковёр","в ослика","в грузовик","в микроавтобус"],pw:["Магнит!","Ковёр-самолёт!","Волшебные калоши!"],
 yrun:["Вы врезались {o}. Дедушка вернул тюбетейку.","Дедушка врезался {o}. Тюбетейка у вас!","Дедушка догнал вас и вернул тюбетейку."],
 ychase:["Внук врезался {o}. Тюбетейка снова у вас!","Вы врезались {o}. Внук убежал с тюбетейкой.","Вы поймали внука. Тюбетейка снова у вас!"],
 pts:"очков",rec:"Новый рекорд! 🔥 {n}",best:"Очки: {n} · Рекорд: {b}",pz:"Пауза",pzp:"Отдохните и продолжайте. Если выйти, это будет поражение.",pzb:"Продолжить",pzx:"Выйти",over:"1-й раунд окончен",win:"Победа! 🎉",lose:"Проигрыш 😅",next:"2-й раунд: теперь догоняете вы",score:"Счёт: вы {a}, бот {b}",fin:["Победил бот 😅","Ничья 🤝","Вы победили! 🏆"],shareb:"Показать другу",share:"Я убежал с дедушкиной тюбетейкой в DAVRA! А ты сможешь? 🏃",wins:"Ваши победы: {n}"}};
const V="?v=1",PIC={bobo:"/static/brand/bots/bobo.jpg"+V,nevara:"/static/brand/bots/nevara.jpg"+V},pic=k=>`/static/brand/qochdi/${k}.jpg${V}`;
// daraja: tezlik, to'siqlar orasi va zichligi, botning adashishi, masofaning o'zgarishi, tanga foydasi
const CF=[{sp:11.5,gap:17,fill:.5,yuk:.25,van:0.12,err:.08,drift:.008,near:.02,up:.011},{sp:13.5,gap:16,fill:.62,yuk:.35,van:0.2,err:.03,drift:.012,near:.034,up:.01},{sp:16,gap:16,fill:.78,yuk:.42,van:0.28,err:.01,drift:.02,near:.046,up:.0105}];
const FILES=Object.fromEntries("coin jump duck side hit win lose take go power bump horn".split(" ").map(k=>[k,`/static/sounds/qd_${k}.mp3?v=3`]));
const OBS=["arava","tandir","arqon","eshak","yuk","dam"],PK=["mag","fly","shoe"],KIND=["nev","bob","catch"];
const HTML=t=>`<div id="qd-set"><div class="row"><button class="icon-btn" id="qd-back" aria-label="${t.close}">‹</button><h1 class="grow">${t.t}</h1><button class="info-btn" id="qd-i" aria-label="info">i</button></div>
<div id="qd-stage"><canvas id="qd-c"></canvas></div>
<div class="field"><div class="seg seg-who" id="qd-who"><button data-v="bot"><img class="boti" src="/static/brand/bot.jpg?v=1" alt=""> ${t.bot}</button><button data-v="fr">👥 ${t.friend}</button></div></div>
<div class="field"><div class="label" id="qd-ll"></div><div class="seg qd-3" id="qd-lv">${t.lv.map((x,i)=>`<button data-v="${i}">${x}</button>`).join("")}</div></div>
<div class="field"><div class="label">${t.look}</div><button class="shs-pick" id="qd-pick"><img id="qd-pw1" alt=""><img id="qd-pw2" alt=""><span class="grow" id="qd-pn"></span><span class="shs-ch">${t.change}</span></button></div>
<button class="btn" id="qd-play"></button><button class="btn" id="qd-res" hidden>${t.resume}</button><div class="sb-box" id="qd-bt" hidden></div><div id="qd-wait"><div class="vs"><div id="qd-w1"></div><b>VS</b><div id="qd-w2"></div></div><p id="qd-wl"></p><button class="btn" id="qd-send">${t.send}</button><p id="qd-wh"></p></div></div>
<div id="qd-sheet"><div class="card"><div class="label">${t.wt}</div><div class="qd-g" id="qd-w">${Object.keys(Quvla.WORLDS).map((k,i)=>`<button data-v="${k}"><img src="${pic("w_"+k)}" alt="">${t.w[i]}</button>`).join("")}</div>
<div class="label">${t.ft}</div><div class="qd-g" id="qd-f">${Object.keys(Quvla.FITS).map((k,i)=>`<button data-v="${k}"><img src="${pic("f_"+k)}" alt="">${t.f[i]}</button>`).join("")}</div><button class="btn" id="qd-ok">${t.ok}</button></div></div>
<div id="qd-full"><div id="qd-hud"><div class="r"><div><b id="qd-rn"></b><span id="qd-cn"></span></div><div class="tm"><span id="qd-tm"></span><small id="qd-pt">0</small></div></div><div id="qd-bar"><i id="qd-bf"></i><img id="qd-bb" src="${PIC.bobo}" alt=""><img id="qd-bn" src="${PIC.nevara}" alt=""></div>
<div id="qd-pw">${["🧲","🧞","👟"].map(x=>`<div hidden><span>${x}</span><i><b></b></i></div>`).join("")}</div>
<button id="qd-mu" aria-label="sound"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/><path class="w1" d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/><path class="w0" d="M17 9l5 6M22 9l-5 6"/></svg></button></div>
<button id="qd-ps" aria-label="pause">❚❚</button><div id="qd-big"></div><div id="qd-tip"></div><div id="qd-say"></div><button id="qd-sk">${t.skip}</button>
<div id="qd-cd"><div><img id="qd-ci" alt=""><div id="qd-ck"></div><h3 id="qd-ch"></h3><p id="qd-cp"></p><ul id="qd-cr"></ul><p id="qd-cw"></p><div id="qd-bal"></div><button id="qd-cb"></button><button id="qd-cs" class="alt"></button><button id="qd-cx" class="alt">✕&nbsp; ${t.pzx}</button><button id="qd-cf" class="alt lnk">${t.shareb}</button></div></div></div>`;
function start(o){
const t=TXT[o.lang]||TXT.uz,root=document.createElement("div");root.id="qochdi";root.innerHTML=HTML(t);document.body.appendChild(root);
const $=i=>root.querySelector("#qd-"+i),cv=$("c"),stage=$("stage"),fullEl=$("full");
let st={lv:1,w:"mahalla",f:"ton"};try{Object.assign(st,JSON.parse(localStorage.getItem("qochdi")||"{}"))}catch(e){}
if(!Quvla.WORLDS[st.w])st.w="mahalla";if(!Quvla.FITS[st.f])st.f="ton";if(!CF[st.lv])st.lv=1;
let ct=0,cs=0,alive=true,full=false,coin=0,rd=1,sc=[0,0],next=null,D=null,who="bot",sayAt=3,sh=0,th=0,E=null,ac=null;const buf={};
function audio(){if(ac){if(ac.state=="suspended")ac.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C||!o.sound())return;ac=new C();ac.resume();const A=ac;for(const k in FILES)fetch(FILES[k]).then(x=>x.arrayBuffer()).then(x=>A.decodeAudioData(x,y=>{buf[k]=y},()=>{})).catch(()=>{})}
function snd(k,v=1,rate=1){if(!ac||!buf[k]||!alive||!o.sound())return;const n=ac.createBufferSource(),q=ac.createGain();n.buffer=buf[k];n.playbackRate.value=rate;q.gain.value=v;n.connect(q).connect(ac.destination);n.start();return n}
const role=()=>D?D.s.role||"run":rd==1?"run":"chase",coins=()=>$("cn").textContent=coin+" "+t.coins;
try{E=Quvla.create(cv,{coin:()=>{if(!full)return;coin++;E.boost();coins();const n=performance.now();cs=n-ct<700?Math.min(8,cs+1):0;ct=n;snd("coin",.3,1+cs*.06)},
 say:k=>{const i=["snore","take","where","stop"].indexOf(k);say(t.sc[i],1500);if(i==1)snd("take",.7)},introEnd:()=>card(1),
 pick:k=>{snd("power",.6);tip(t.pw[PK.indexOf(k)]);o.buzz("medium")},horn:()=>snd("horn",.4),bump:()=>{snd("bump",.7);o.buzz("heavy")},
 hit:r=>{const i=KIND.indexOf(r.k);say(t.hit[i],1800);if(i<2)snd("hit",.85);o.buzz(r.win?"medium":"error");if(D)tell({type:"fin",k:r.k,ob:r.ob})},end:r=>D?(D.end=1,duelCard()):done(r),tell:m=>tell({type:"q",...m})})}catch(e){root.remove();throw e}
const store=()=>{try{localStorage.setItem("qochdi",JSON.stringify(st))}catch(e){}};
const mark=(id,v)=>$(id).querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.v==v));
const pick=(id,f)=>$(id).addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;f(b.dataset.v);mark(id,b.dataset.v);store();o.buzz("light")});
const paint=()=>{E.step(1/60);E.render()},up=()=>$("set").scrollTo({top:0,behavior:"smooth"});
const look=()=>{const a=Object.keys(Quvla.WORLDS).indexOf(st.w),b=Object.keys(Quvla.FITS).indexOf(st.f);$("pw1").src=pic("w_"+st.w);$("pw2").src=pic("f_"+st.f);$("pn").textContent=t.w[a]+" · "+t.f[b]};
const sheet=on=>$("sheet").classList.toggle("on",on);$("pick").onclick=()=>{up();sheet(true);o.buzz("light")};$("ok").onclick=()=>sheet(false);$("sheet").onclick=e=>{if(e.target==$("sheet"))sheet(false)};
const whose=()=>{$("ll").textContent=who=="fr"?t.diff:t.lvl;$("play").textContent=who=="fr"?t.call:t.go};pick("who",v=>{who=v;whose()});mark("who",who);whose();
pick("lv",v=>{st.lv=+v});pick("w",v=>{st.w=v;E.setWorld(v);E.setFit(st.f);paint();look()});pick("f",v=>{st.f=v;E.setFit(v);paint();look()});
mark("lv",st.lv);mark("w",st.w);mark("f",st.f);look();
let dp=Math.min(2,window.devicePixelRatio||1);
function fit(){const r=cv.parentElement.getBoundingClientRect();if(r.width&&r.height){E.size(r.width,r.height,dp);E.render()}}
function say(s,ms){const el=$("say");el.textContent=s;el.classList.add("on");clearTimeout(sh);sh=setTimeout(()=>el.classList.remove("on"),ms||2300)}
function tip(s){const el=$("tip");el.textContent=s;el.classList.add("on");clearTimeout(th);th=setTimeout(()=>el.classList.remove("on"),2600)}
function box(b){root.classList.remove("scene");$("say").classList.remove("on");$("tip").classList.remove("on");$("ci").src=PIC[b.i];$("ck").textContent=b.k;$("ch").textContent=b.h;$("cp").textContent=b.p;$("cr").innerHTML=(b.r||[]).map(x=>`<li>${x}</li>`).join("");$("cr").hidden=!b.r;$("cw").textContent="";$("cb").textContent=b.b?(b.go?"▶\u00a0 ":"")+b.b:"";$("cb").hidden=!b.b;$("cb").disabled=false;$("cs").hidden=!b.s;$("cs").textContent=typeof b.s=="string"?"✕\u00a0 "+b.s:"🎲\u00a0 "+t.newg;$("cx").hidden=b.s!==true;$("bal").innerHTML=b.bal?o.bal(b.bal):"";$("cf").hidden=!b.sh;next=b.f;$("cd").classList.add("on")}
function card(n){rd=n;coin=0;coins();const i=n-1;E.ready(role(),CF[st.lv]);E.render();hud(0);$("rn").textContent=t.aim[i];
 box({i:i?"bobo":"nevara",k:i?t.r2:t.r1,h:t.h[i],p:t.p[i],r:[t.r[0],t.r[1],t.r[2+i]],b:t.b[i],f:()=>{E.play();sayAt=2;tip(t.tip);snd("go",.55)}})}
const points=()=>Math.round(E.s.dist)+coin*10;
function pause(){if(D){if(["count","play"].includes(D.s.state))box({i:pn(),k:"",h:t.ask,p:t.askp,b:t.stay,s:t.exit});return}if(!E.pause())return;box({i:rd==1?"nevara":"bobo",k:rd==1?t.r1:t.r2,h:t.pz,p:t.pzp,b:t.pzb,go:1,f:resume,s:t.pzx})}
function resume(){clearInterval(cdt);let n=3;const f=()=>{if(!full)return clearInterval(cdt);if(n){big(n--)}else{clearInterval(cdt);big("");E.play()}};f();cdt=setInterval(f,650)}
let cdt=0;const big=s=>{const e=$("big");e.textContent=s;e.classList.remove("on");void e.offsetWidth;if(s)e.classList.add("on")};
function record(){const n=points(),b=st.best||0;if(n>b){st.best=n;store()}$("cw").textContent=(n>b&&b?t.rec:t.best).replace("{n}",n).replace("{b}",Math.max(n,b))}
function done(r){sc[r.win?0:1]++;const i=KIND.indexOf(r.k),run=rd==1,why=(run?t.yrun:t.ychase)[i].replace("{o}",t.ob[OBS.indexOf(r.ob)]);snd(r.win?"win":"lose",.75);
 if(run){box({i:r.win?"nevara":"bobo",k:t.over,h:r.win?t.win:t.lose,p:why+" "+t.next,b:t.cont,go:1,f:()=>card(2),s:t.pzx});record();return}
 const w=sc[0];box({i:r.win?"bobo":"nevara",k:t.score.replace("{a}",sc[0]).replace("{b}",sc[1]),h:t.fin[w],p:why,b:t.cont,go:1,f:()=>{sc=[0,0];fin=false;card(1)},s:true,sh:w==2});record();fin=true;
 o.api("/qochdi/finish",{method:"POST",body:{level:st.lv,wins:w}}).then(x=>{if(!alive||!x||!fin||D)return;$("bal").innerHTML=o.bal(x.bal);if(x.wins)$("cw").textContent+=" · "+t.wins.replace("{n}",x.wins)}).catch(()=>{})}
/* --- do'st bilan: ulanish, kutish oynasi, sanoq, natija (server: app/duel.py, Chase) --- */
const fmt=(s,v)=>s.replace(/\{(\w)\}/g,(_,k)=>v[k]),pn=()=>role()=="run"?"nevara":"bobo",num=x=>+x.toFixed(4);
const tell=m=>{if(D&&D.c){const run=role()=="run";D.at=performance.now();D.c.send({turn:D.turn,...(run?{T:num(E.s.T),G:num(E.s.gap)}:{}),...m})}};
const keep=c=>{try{c?localStorage.setItem("duel_q",JSON.stringify({c,at:Date.now()})):localStorage.removeItem("duel_q")}catch(e){}$("res").hidden=true};
const saved=()=>{try{const d=JSON.parse(localStorage.getItem("duel_q")||"null");if(d&&Date.now()-d.at<9e5)return d.c}catch(e){}};
function join(code){if(D)return;keep(code);D={code,s:{lv:st.lv,state:"wait",opp:null},turn:0,n:0,go:0,T:0,at:0,end:0};waitView();
 D.c=window.Duel.join(o,code,st.f,{state:onState,ev:m=>{if(!D||m.turn!=D.turn)return;if(m.e)E.remote(...m.e);if(m.P!=null)E.push(m.P);if(m.G!=null)E.pull(m.G)},
 dead:(m,c)=>{keep();o.toast(o.err(m,c));quit()},net:ok=>{if(D&&full&&!ok){E.pause();tip(t.conn)}}})}
const face=(p,el)=>{el.innerHTML=o.avatar(p.name,p.photo)+"<span></span>";el.lastChild.textContent=p.name};
function waitView(){root.classList.add("wait");const s=D.s;face(s.you||o.me(),$("w1"));if(s.opp)face(s.opp,$("w2"));else $("w2").innerHTML='<i class="q">?</i><span>'+t.waiting+"</span>";
 $("wl").textContent=t.lv[s.lv];$("send").hidden=!!s.opp;$("wh").textContent=!s.you?t.conn:s.opp?fmt(t.wback,{n:s.opp.name}):t.whint}
function enter(){audio();sheet(false);full=true;fin=true;root.classList.remove("wait","scene");root.classList.add("play","duel");$("cd").classList.remove("on");fullEl.prepend(cv);$("ps").textContent="✕";fit();up()}
function onState(s){if(!alive||!D)return;D.s=s;
 if(!s.leg){if(full)leave();waitView();return}
 if(!full){enter();D.end=1}
 rd=s.leg;
 if(s.state=="count"||s.state=="play"){if(s.turn==D.turn)return;D.turn=s.turn;D.end=0;D.n=9;D.go=performance.now()+s.go*1000;D.T=s.T;coin=0;coins();$("cd").classList.remove("on");
  E.ready(role(),{...CF[s.lv],duel:1,seed:s.seed,T:s.T,G:s.G});E.render();$("rn").textContent=t.aim[role()=="run"?0:1];hud(0);tip(t.h[role()=="run"?0:1]);sayAt=5;return}
 D.n=0;big("");
 if(s.state=="wait"){E.pause();if(!s.opp.on)box({i:pn(),k:fmt(t.dsc,{a:s.sc[0],b:s.sc[1],n:s.opp.name}),h:fmt(t.off,{n:s.opp.name}),p:t.offp,s:t.exit});return}
 // raund tugadi: yiqilish sahnasi serverdagi natija bo'yicha ko'rsatiladi
 const gone=s.opp.left||s.you.left;if(!gone&&!D.end&&s.last)E.over(s.last.k,s.last.ob);if(gone||D.end)duelCard()}
function duelCard(){const s=D.s;if(s.state!="break"&&s.state!="end")return;const L=s.last,n=s.opp.name,sc={a:s.sc[0],b:s.sc[1],n},gone=s.you.left?t.mygone:s.opp.left?fmt(t.off,{n}):"",
  why=gone||(L?(L.role=="run"?t.yrun:t.ychase)[KIND.indexOf(L.k)].replace("{o}",t.ob[OBS.indexOf(L.ob)]||""):"");
 if(s.state=="break"){box({i:L.win==(L.role=="run")?"nevara":"bobo",k:t.over,h:L.win?t.win:t.lose,p:why+" "+t.swap[L.role=="run"?1:0],b:!s.opp.on?"":s.you.again?t.rew:t.cont,go:!s.you.again,s:t.pzx,f:()=>{$("cd").classList.add("on");$("cb").disabled=true;D.c.send({type:"again"});o.buzz("light")}});if(s.opp.again&&!s.you.again)$("cw").textContent=fmt(t.wants,{n});if(D.brk!==s.turn){D.brk=s.turn;snd(L.win?"win":"lose",.75)}return}
 const y=s.you.again,first=!D.done;D.done=1;box({i:s.res>=0?"nevara":"bobo",k:fmt(t.dsc,sc),h:fmt(t.dfin[s.res+1],{n}),p:why,b:!s.opp.on?"":y?t.rew:t.re,go:!y,s:true,bal:s.bal,f:()=>{$("cd").classList.add("on");$("cb").disabled=true;D.c.send({type:"again"});o.buzz("light")}});
 $("cb").disabled=!!y;$("cw").textContent=s.opp.again?fmt(t.wants,{n}):fmt(t.dm,{a:s.m[0],b:s.m[1],n});if(first)snd(s.res>0?"win":"lose",.75)}
function counter(){if(!D||!D.n)return;const k=Math.ceil((D.go-performance.now())/1000);if(k>=D.n)return;D.n=Math.max(0,k);D.done=0;if(k>0){if(k<4)big(k)}else{big("");E.play();snd("go",.55);tip(t.tip)}}
// do'st bilan vaqt soat bo'yicha yuradi: telefon sekin bo'lsa ham ikkalasida o'yin bir joyda
function clock(){const T=D.T+(performance.now()-D.go)/1000;for(let i=0;i<40&&E.s.mode=="play"&&E.s.T<T;i++)E.step(Math.min(.04,T-E.s.T+1e-4));if(E.s.mode=="play"&&role()=="run"&&performance.now()-D.at>300)tell({type:"q"})}
function quit(){if(!D)return;D.c&&D.c.close();const live=D.s.leg&&D.s.state!="end";if(!live)keep();D=null;$("ps").textContent="❚❚";$("res").hidden=!live;root.classList.remove("wait","duel");if(full)leave()}
$("send").onclick=()=>o.share(t.inv,"duel_"+D.code);$("res").onclick=()=>{const c=saved();audio();c?join(c):keep()};
function begin(){audio();if(who=="fr"){$("play").disabled=true;o.api("/duel",{method:"POST",body:{game:"qochdi",lv:st.lv}}).then(d=>{if(alive)join(d.code)}).catch(e=>o.toast(e.message)).finally(()=>$("play").disabled=false);return}
 sheet(false);full=true;fin=false;sc=[0,0];rd=1;root.classList.add("play","scene");$("cd").classList.remove("on");fullEl.prepend(cv);E.setRole("run");fit();E.intro()}
let fin=false;// bot bilan boshlangan o'yindan chiqsa, yutqazgan hisoblanadi
function giveUp(){if(D||!full||fin||(rd==1&&E.s.T<3))return;fin=true;o.api("/qochdi/finish",{method:"POST",body:{level:st.lv,wins:0,left:true}}).catch(()=>{})}
function leave(){giveUp();clearInterval(cdt);big("");full=false;root.classList.remove("play","scene");$("cd").classList.remove("on");$("say").classList.remove("on");stage.prepend(cv);E.setRole("run");E.demo();fit();o.top($("bt"))}
$("play").onclick=begin;$("i").onclick=()=>o.info();$("cs").onclick=()=>{const home=!D&&$("cx").hidden;D?quit():leave();if(home)o.close()};$("cx").onclick=()=>{D?quit():leave();o.close()};$("sk").onclick=()=>E.skip();$("cb").onclick=()=>{audio();$("cd").classList.remove("on");next&&next()};$("back").onclick=()=>back();$("ps").onclick=()=>{pause();o.buzz("light")};$("cf").onclick=()=>o.share(t.share);
const mu=()=>$("mu").classList.toggle("off",!o.sound());mu();$("mu").onclick=()=>{o.toggleSound();mu();audio()};
let sx=0,sy=0,dn=false;const inp=k=>{E.input(k);if(E.s.mode=="play")snd({u:"jump",d:"duck"}[k]||"side",{u:.4,d:.35}[k]||.18)};
fullEl.addEventListener("pointerdown",e=>{if(e.target.closest("button,#qd-cd"))return;sx=e.clientX;sy=e.clientY;dn=true});
fullEl.addEventListener("pointermove",e=>{if(!dn)return;const x=e.clientX-sx,y=e.clientY-sy;if(Math.max(Math.abs(x),Math.abs(y))<24)return;dn=false;inp(Math.abs(x)>Math.abs(y)?(x<0?"l":"r"):(y<0?"u":"d"))});
const off=()=>dn=false;addEventListener("pointerup",off);addEventListener("pointercancel",off);
const key=e=>{const k={ArrowLeft:"l",ArrowRight:"r",ArrowUp:"u",ArrowDown:"d"}[e.key];if(full&&k){e.preventDefault();inp(k)}};addEventListener("keydown",key);
const hid=()=>{if(document.hidden&&full){if(D)E.pause();else pause()}};document.addEventListener("visibilitychange",hid);
const ro=new ResizeObserver(fit);ro.observe(root);
function hud(d){const s=E.s;$("tm").textContent=Math.floor(s.dist)+(o.lang=="ru"?" м":" m");$("pt").textContent=D?D.s.sc.join(" : "):points()+" "+t.pts;$("bn").style.left=$("bf").style.width=6+s.gap*88+"%";PK.forEach((k,i)=>{const v=s.pw[k],el=$("pw").children[i];el.hidden=!(v>0);if(v>0)el.querySelector("b").style.width=v*100+"%"});if(s.mode!="play")return;sayAt-=d;if(sayAt<0){sayAt=7;const L=role()=="run"?t.srun:t.schase;say(L[Math.random()*L.length|0])}}
E.setWorld(st.w);E.setFit(st.f);E.seed();fit();paint();
const still=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;let last=0,raf=0,slow=0,cnt=0;
function loop(n){if(!alive)return;raf=requestAnimationFrame(loop);const ms=n-last,d=Math.min(.05,ms/1000||0);last=n;if(document.hidden||(!full&&(still||$("set").scrollTop>stage.offsetHeight)))return;
 counter();if(D&&E.s.mode=="play")clock();else E.step(d);if(full)hud(d);const s=E.s;E.render();
 // sekin telefonda rasm aniqligi kamayadi, o'yin qotmaydi
 if(ms<250){cnt++;if(ms>27)slow++;if(cnt>=90){if(slow>45&&dp>1){dp=Math.max(1,dp-.4);fit()}cnt=slow=0}}}
raf=requestAnimationFrame(loop);o.top($("bt"));
function back(){if($("sheet").classList.contains("on")){sheet(false);return}if(D){if(!full||D.s.state=="end")quit();else if($("cd").classList.contains("on")&&["count","play"].includes(D.s.state))$("cd").classList.remove("on");else if(D.s.state=="break"||D.s.state=="wait")quit();else pause();return}if(full){if(E.s.mode=="play")pause();else leave();return}o.close()}
if(o.duel)join(o.duel);else if(saved())o.api("/duel/"+saved()).then(d=>{if(!alive||D)return;d.mine&&d.state!="end"?$("res").hidden=false:keep()}).catch(()=>keep());
const stop=()=>{if(D&&D.c)D.c.close();clearInterval(cdt);document.removeEventListener("visibilitychange",hid);alive=false;cancelAnimationFrame(raf);ro.disconnect();removeEventListener("pointerup",off);removeEventListener("pointercancel",off);removeEventListener("keydown",key);clearTimeout(sh);clearTimeout(th);if(ac)ac.close().catch(()=>{});E.dispose();root.remove()};
return{stop,back,E,get s(){return{...E.s,duel:D&&{code:D.code,state:D.s.state,leg:D.s.leg,sc:D.s.sc,res2:D.s.res,turn:D.turn},full,rd,sc,coin,dp,snd:Object.keys(buf).length}}}}
window.Quvla2=Quvla;let cur=null;
window.Qochdi={open(o){if(cur)cur.stop();cur=null;cur=start(o)},close(){if(cur)cur.stop();cur=null},back(){cur&&cur.back()},get state(){return cur&&cur.s},get engine(){return cur&&cur.E},CF};
})();
