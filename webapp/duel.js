// Do'st bilan jonli bahs: server bilan ulanish (app/duel.py). O'yin fayllari ishlatadi: Duel.join(o, code, look, {state, ev, dead, net}).
// Uzilsa o'zi qayta ulanadi; ilova yig'ilsa yoki ochilsa serverga aytadi.
window.Duel={join(o,code,look,on){
let ws=null,stop=false,fails=0,timer=0,seen=0,born=0,shown=o.shown();
const send=m=>{if(ws&&ws.readyState==1)ws.send(JSON.stringify(m))};
const say=m=>{if(!ws||ws.readyState!=1)return false;send(m);return true};
const dead=(m,c)=>{if(stop)return;end();on.dead(m,c)};
const end=()=>{stop=true;o.chat.leave();clearInterval(tick);clearTimeout(timer);document.removeEventListener("visibilitychange",vis);if(ws)try{ws.close()}catch(e){}};
const retry=()=>{if(stop)return;fails++;if(fails>1)on.net(false);clearTimeout(timer);timer=setTimeout(open,Math.min(6000,600*2**(fails-1)))};
function open(){if(stop)return;const s=ws=new WebSocket(`${location.protocol=="https:"?"wss:":"ws:"}//${location.host}/ws/duel/${code}`);born=Date.now();seen=0;let why="";
 s.onopen=()=>{shown=o.shown();s.send(JSON.stringify({init_data:o.initData(),look,shown}))};
 s.onmessage=e=>{if(ws!==s||stop)return;const m=JSON.parse(e.data);seen=Date.now();if(fails){fails=0;on.net(true)}if(m.type=="duel"){o.chat.duel(m,say);on.state(m)}else if(m.type=="ev"||m.type=="q")on.ev(m);else if(m.type=="chat")o.chat.msg(m);else if(m.type=="error")why=m.message};
 s.onclose=e=>{if(ws!==s||stop)return;if([4401,4404,4409].includes(e.code))dead(why,e.code);else retry()}}
const vis=()=>{const v=o.shown();if(v!==shown){shown=v;send({type:"shown",on:v})}};
document.addEventListener("visibilitychange",vis);
let n=0;const tick=setInterval(()=>{vis();if(!shown)return;const now=Date.now();if(++n%8==0)send({type:"ping"});if(ws.readyState==1?seen&&now-seen>14000:ws.readyState==0&&now-born>8000){const s=ws;ws=null;try{s.close()}catch(e){}retry()}},1000);
open();return{send,close:end}}};
