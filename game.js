// Fold Him Home, the three-level web demo. Same rules as the game: a fold tucks a strip of the page away;
// a fire that touches a river goes out and the river bed is dry; a tiger still showing gets him.
(()=>{
const PW=330,L=610,HOME=548,START=40,HOP=12,TOUCH=18,R=14;
const LV=[
 {bud:150,it:[{t:'tiger',p:300}],sol:[280,320],
  say:'A tiger sits on his way home. <b>Drag across the tiger</b> to fold it away, then press GO.',
  win:'Home! You folded the tiger right out of the world.'},
 {bud:135,it:[{t:'fire',a:150,b:240},{t:'river',a:370,b:490}],sol:[242,366],
  say:'Fire and a river. You have paper for <b>one</b> of them only.',
  tip:'What if the river could touch the fire?',
  win:'The river put the fire out, and left its own bed dry. Nothing was hidden.'},
 {bud:125,it:[{t:'fire',a:205,b:265},{t:'tiger',p:322},{t:'river',a:380,b:455}],sol:[267,378],
  say:'Fire, tiger, river. Paper for one good fold.',
  tip:'One fold can do two jobs.',
  win:'One fold, two jobs. The real game has dozens more like this, and they get much harder.'}];
const WHY={tiger:'The tiger is still there.',fire:'Ouch. The fire is still burning.',river:'He cannot swim. The river is still there.'};
const $=s=>document.querySelector(s),cv=$('#paper'),say=$('#say'),go=$('#go'),un=$('#unfold'),bar=$('#bar i'),dots=[...document.querySelectorAll('#dots b')];
if(!cv)return;const g=cv.getContext('2d'),wc=document.createElement('canvas'),w=wc.getContext('2d');
const atlas=new Image();atlas.src='assets/atlas.webp';
let k=1,dpr=1,s=1,cw=0,ch=0,Y0=0,X0=0,lv=0,folds=[],mode='fold',fails=0,idle=0,T=0,last=0,man={p:START,v:START},res=null,drag=null,bits=[],dry=[],seen=true,endT=0;
const padT=12,padB=18,padX=10;

function size(){const box=cv.parentElement.clientWidth-36,room=Math.max(380,innerHeight-(innerWidth<901?250:290));
 k=Math.max(.55,Math.min((Math.min(box,364)-2*padX)/PW,(room-padT-padB)/L));dpr=Math.min(devicePixelRatio||1,2.5);
 cw=Math.round(PW*k+2*padX);ch=Math.round(L*k+padT+padB);cv.style.width=cw+'px';cv.style.height=ch+'px';cv.width=cw*dpr;cv.height=ch*dpr;
 s=k*dpr;wc.width=Math.round(PW*s);wc.height=Math.round(L*s);Y0=ch-padB;X0=padX}
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const closed=()=>folds.filter(f=>f.dir>0).map(f=>[f.a,f.b]).sort((x,y)=>x[0]-y[0]);
const under=(F,a,b)=>F.reduce((n,q)=>n+Math.max(0,Math.min(b,q[1])-Math.max(a,q[0])),0);
const vis=(F,p)=>p-under(F,0,p),shown=(F,a,b)=>b-a-under(F,a,b);
const inv=(F,v)=>{let p=v;for(const q of F)if(p>q[0])p+=q[1]-q[0];return p};
const used=()=>closed().reduce((n,q)=>n+q[1]-q[0],0);
const band=q=>q.t=='tiger'?[q.p-R,q.p+R]:[q.a,q.b];
function dryset(F){const it=LV[lv].it,o={};it.forEach((f,i)=>{if(f.t!='fire'||shown(F,f.a,f.b)<4)return;it.forEach((r,j)=>{if(r.t!='river'||shown(F,r.a,r.b)<4)return;
 const lo=f.a<r.a?f:r,hi=f.a<r.a?r:f;if(vis(F,hi.a)-vis(F,lo.b)<=TOUCH){o[i]=1;o[j]=1}})});return o}
function outcome(){const F=closed(),d=dryset(F),it=LV[lv].it.map((q,i)=>({q,i,b:band(q)})).sort((x,y)=>x.b[0]-y.b[0]);
 for(const h of it){if(shown(F,h.b[0],h.b[1])<=HOP||d[h.i])continue;  return{win:false,why:h.q.t,i:h.i,stop:vis(F,h.b[0])+(h.q.t=='tiger'?-26:5)}}
 return{win:true,stop:vis(F,HOME)-30}}

// ---- drawing the whole unfolded page ----
const wx=x=>(x+PW/2)*s,wy=p=>(L-p)*s;
function spr(n,x,p,sc=1,al=1){const A=ATLAS[n];if(!A)return;w.globalAlpha=al;w.drawImage(atlas,A[0],A[1],A[2],A[3],wx(x)+A[4]*sc*s,wy(p)+A[5]*sc*s,A[6]*sc*s,A[7]*sc*s);w.globalAlpha=1}
function part(n,a,b,al=1){const A=ATLAS[n],h=Math.min(b-a,150);w.globalAlpha=al;w.drawImage(atlas,A[0],A[1],A[2],h*2.5,0,wy(b),PW*s,(b-a)*s);w.globalAlpha=1}
const hid=(a,b)=>folds.reduce((m,f)=>f.a<=a+.5&&f.b>=b-.5?Math.max(m,amt(f)):m,0);
const DECO=[['hill_a',-80,470],['hill_b',95,345],['hill_a',-95,215],['hill_b',100,95]],
 TREES=[[-120,500,0],[-95,455,1],[118,520,1],[130,420,0],[-128,330,1],[92,300,0],[-100,250,0],[120,205,1],[-125,120,0],[100,60,1],[-70,60,0],[135,140,0]];
function world(){const it=LV[lv].it,tile=ATLAS.ground;
 for(let y=0;y<L;y+=110)for(let x=0;x<PW;x+=110)w.drawImage(atlas,tile[0],tile[1],tile[2],tile[3],x*s,y*s,110*s+1,110*s+1);
 for(const[n,x,p]of DECO)spr(n,x,p);spr('path',0,0);
 const inBand=p=>it.some(q=>q.a!==undefined&&p>q.a-8&&p<q.b+40);
 for(const[x,p,n]of TREES)if(!inBand(p))spr('tree'+n,x,p,1,1-hid(p-2,p+6));
 it.forEach((q,i)=>{const d=dry[i]||0;if(q.t=='river'){w.save();w.beginPath();w.rect(0,wy(q.b),PW*s,(q.b-q.a)*s);w.clip();
   w.fillStyle='#3b97c9';w.fillRect(0,wy(q.b),PW*s,(q.b-q.a)*s);
   for(let r=0,p=q.b-6;p>q.a-20;p-=20,r++){const A=ATLAS['wave'+r%3],sw=Math.sin(T*1.6+r*1.3)*9;w.drawImage(atlas,A[0],A[1],A[2],A[3],wx(-200+sw),wy(p),400*s,36*s)}
   if(d>0)part('mud',q.a,q.b,d);w.restore();const hb=1-hid(q.a,q.b);spr('bank',0,q.b,1,(1-d)*hb);if(d>0)spr('bank_dry',0,q.b,1,d*hb)}
  if(q.t=='fire'){part('char',q.a,q.b);const h=q.b-q.a,rows=Math.max(1,Math.round(h/30)),live=1-d;
   for(let r=0;r<rows;r++)for(let c=0;c<8;c++){const x=-160+c*43+(r%2)*21-10+22,p=q.b-(r+1)*h/rows+1;
    if(live>.05)spr('flame'+(Math.floor(T*11+c*3.1+r*5)%8),x,p,Math.min(1,h/rows/30)*live,1-hid(q.a,q.b));else if((c+r)%2==0)spr((c+r)%4?'log':'ember',x,p+8,.8)}
   if(d>0&&d<1)for(let c=0;c<5;c++)spr('puff'+c%2,-120+c*60,q.b-h/2+d*30,.9,1-d)}});
 spr(mode=='won'?'house_open':'house',0,HOME,.8);
 it.forEach((q,i)=>{if(q.t!='tiger')return;const got=mode=='lost'&&res&&res.i==i;spr(got?'tiger_got':mode=='walk'?'tiger_grin':'tiger_idle',0,q.p,1,1-hid(q.p-R,q.p+R))});
}
// he is drawn on top of the folded page, so a crease never cuts him
function sg(n,x,y,sc=1,al=1){const A=ATLAS[n];g.globalAlpha=al;g.drawImage(atlas,A[0],A[1],A[2],A[3],X0+(PW/2+x+A[4]*sc)*k,y+A[5]*sc*k,A[6]*sc*k,A[7]*sc*k);g.globalAlpha=1}
function hero(){let n='man_calm';if(mode=='walk')n='man_walk'+Math.floor(T*10)%8;else if(mode=='lost')n=res.why=='fire'?'man_soot':'man_scared';else if(mode=='won')n='man_happy';else if(T%3.4<.13)n='man_blink';
 const sink=mode=='lost'&&res.why=='river'?Math.min(endT*30,22):0,y=Y(man.p),hop=mode=='won'?Math.abs(Math.sin(endT*7))*Math.max(0,1-endT*.5)*10*k:0;
 if(sink){g.save();g.beginPath();g.rect(0,0,cw,y-2*k);g.clip()}
 sg(n,0,y+sink*k-hop,.9);if(sink){g.restore();for(let c=0;c<4;c++)sg('drop',(c-1.5)*16,y-(10+Math.abs(Math.sin(endT*5+c))*26)*k,1,Math.max(0,1-endT*.8))}}

// ---- the folded page on screen ----
const amt=f=>ease(Math.max(0,Math.min(1,f.t)));
function Y(p){let v=p;for(const f of folds)v-=amt(f)*Math.max(0,Math.min(p,f.b)-f.a);return Y0-v*k}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||0);last=now;if(!seen||!atlas.complete)return;T+=dt;step(dt);
 w.setTransform(1,0,0,1,0,0);world();g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,cw,ch);
 const top=Y(L),W=PW*k;
 if(top>padT+2){g.setLineDash([6,6]);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1.5;g.strokeRect(X0+.5,padT+.5,W-1,top-padT);g.setLineDash([])}
 g.fillStyle='rgba(0,0,0,.35)';g.fillRect(X0+3,top+5,W,Y0-top);
 const cut=[0,L];for(const f of folds)cut.push(f.a,f.b);cut.sort((a,b)=>a-b);
 for(let i=0;i<cut.length-1;i++){const u=cut[i],v=cut[i+1];if(v-u<.01)continue;const y1=Y(v),y2=Y(u);if(y2-y1<.4)continue;
  g.drawImage(wc,0,wy(v),wc.width,(v-u)*s,X0,y1,W,y2-y1+.6);
  const f=folds.find(f=>f.a<=u+.01&&f.b>=v-.01);if(f){const e=amt(f),m=(y1+y2)/2;g.fillStyle=`rgba(20,10,30,${.12+.3*e})`;g.fillRect(X0,y1,W,m-y1);g.fillStyle=`rgba(20,10,30,${.28+.4*e})`;g.fillRect(X0,m,W,y2-m)}}
 for(const f of folds){const e=amt(f);if(e<.05)continue;const y=Y(f.a),gr=g.createLinearGradient(0,y,0,y+9*k);gr.addColorStop(0,`rgba(20,10,30,${.42*e})`);gr.addColorStop(1,'rgba(20,10,30,0)');
  g.fillStyle=gr;g.fillRect(X0,y,W,9*k);g.fillStyle=`rgba(255,255,255,${.5*e})`;g.fillRect(X0,Y(f.b)-1.2,W,1.2)}
 if(drag&&drag.b-drag.a>2){const y1=Y(drag.b),y2=Y(drag.a);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(X0,y1,W,y2-y1);g.setLineDash([7,5]);g.strokeStyle='#2a2230';g.lineWidth=2;
  g.beginPath();g.moveTo(X0,y1);g.lineTo(X0+W,y1);g.moveTo(X0,y2);g.lineTo(X0+W,y2);g.stroke();g.setLineDash([])}
 hero();
 for(const sgn of[-1,1]){const A=ATLAS.tape;g.save();g.translate(X0+W/2+sgn*(W/2-8),Y0+3);g.rotate(sgn*-.5);g.drawImage(atlas,A[0],A[1],A[2],A[3],A[4]*k,A[5]*k,A[6]*k,A[7]*k);g.restore()}
 const hint=mode=='fold'&&!drag&&!folds.length&&idle>(lv==0?1.6:fails>1?1:1e9);
 if(hint){const[a,b]=LV[lv].sol,u=(idle*.55)%1.5,q=Math.min(1,u),A=ATLAS.hand,y=Y(b+6)+(Y(a-6)-Y(b+6))*ease(q),al=u>1.2?(1.5-u)/.3:Math.min(1,u*5);
  g.globalAlpha=al*.35;g.fillStyle='#fff';g.fillRect(X0,Y(b+6),W,y-Y(b+6));g.globalAlpha=al;g.drawImage(atlas,A[0],A[1],A[2],A[3],X0+W*.68+A[4]*k,y+A[5]*k,A[6]*k,A[7]*k);g.globalAlpha=1}
 for(const b of bits){const A=ATLAS['bit'+b.n];g.save();g.translate(b.x,b.y);g.rotate(b.r);g.drawImage(atlas,A[0],A[1],A[2],A[3],-7*k,-7*k,14*k,15*k);g.restore()}}

function step(dt){idle+=dt;for(const f of folds)f.t+=f.dir*dt/.38;folds=folds.filter(f=>f.t>0);for(const f of folds)f.t=Math.min(1,f.t);
 const d=dryset(closed().filter((q,i)=>true)),settled=folds.every(f=>f.dir<0||f.t>=1);LV[lv].it.forEach((q,i)=>{const to=d[i]&&settled?1:0;dry[i]=(dry[i]||0)+Math.sign(to-(dry[i]||0))*Math.min(dt/.7,Math.abs(to-(dry[i]||0)))});
 if(mode=='walk'){man.v=Math.min(res.stop,man.v+95*dt);man.p=inv(closed(),man.v);if(man.v>=res.stop)finish()}
 if(mode=='won'||mode=='lost')endT+=dt;
 for(const b of bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=420*dt*k;b.r+=b.vr*dt}bits=bits.filter(b=>b.y<ch+20)}
function finish(){endT=0;if(res.win){mode='won';for(let i=0;i<34;i++)bits.push({n:i%4,x:X0+PW*k/2,y:Y(HOME+20),vx:(Math.random()-.5)*260*k,vy:(-120-Math.random()*260)*k,r:0,vr:(Math.random()-.5)*12});
   say.innerHTML=LV[lv].win;go.textContent=lv<LV.length-1?'Next puzzle':'Play again';go.disabled=false;dots[lv].className='done';document.dispatchEvent(new CustomEvent('fhh-win',{detail:lv}))}
 else{mode='lost';fails++;say.innerHTML=WHY[res.why]+(fails>1&&LV[lv].tip?' <b>'+LV[lv].tip+'</b>':' Your folds are kept. Change them and try again.');go.textContent='Try again';go.disabled=false}
 navigator.vibrate&&navigator.vibrate(res.win?[20,40,20]:60)}
function meter(){const b=LV[lv].bud,l=Math.max(0,b-used()-(drag?drag.b-drag.a:0));bar.style.width=(100*l/b)+'%';un.disabled=!folds.length}
function load(n){lv=n;folds=[];dry=[];bits=[];fails=0;idle=0;mode='fold';res=null;drag=null;man={p:START,v:START};say.innerHTML=LV[lv].say;go.textContent='GO';go.disabled=false;
 dots.forEach((d,i)=>{if(i==lv)d.className='on';else if(d.className=='on')d.className=''});meter()}
function back(){mode='fold';res=null;man={p:START,v:START};go.textContent='GO';idle=0}
go.onclick=()=>{if(mode=='won')return load((lv+1)%LV.length);if(mode=='lost'){back();say.innerHTML=LV[lv].say;return}if(mode!='fold')return;
 for(const f of folds)if(f.dir>0)f.t=1;res=outcome();mode='walk';go.disabled=true;drag=null};
un.onclick=()=>{if(mode=='walk')return;if(mode!='fold')back();for(const f of folds)f.dir=-1;idle=0;say.innerHTML=LV[lv].say;setTimeout(meter,0)};

// ---- finger ----
const pAt=e=>{const r=cv.getBoundingClientRect();return{y:e.clientY-r.top,p:inv(closed(),(Y0-(e.clientY-r.top))/k)}};
cv.addEventListener('pointerdown',e=>{if(mode=='lost'){back();say.innerHTML=LV[lv].say}if(mode!='fold')return;const{y,p}=pAt(e),F=closed();idle=0;
 let lo=START+34,hi=HOME-38;for(const q of F){if(q[1]<=p+.01)lo=Math.max(lo,q[1]);if(q[0]>=p-.01)hi=Math.min(hi,q[0])}
 drag={p0:Math.max(lo,Math.min(hi,p)),y0:y,lo,hi,a:p,b:p,left:LV[lv].bud-used()};cv.setPointerCapture(e.pointerId);e.preventDefault()});
cv.addEventListener('pointermove',e=>{if(!drag)return;const{p}=pAt(e);let q=Math.max(drag.lo,Math.min(drag.hi,p));
 if(Math.abs(q-drag.p0)>drag.left)q=drag.p0+Math.sign(q-drag.p0)*drag.left;drag.a=Math.min(drag.p0,q);drag.b=Math.max(drag.p0,q);meter()});
const up=e=>{if(!drag)return;const d=drag;drag=null;idle=0;
 if(d.b-d.a<8){const{y}=pAt(e),f=folds.find(f=>f.dir>0&&Math.abs(Y(f.a)-y)<18);if(f&&Math.abs(y-d.y0)<10)f.dir=-1;return setTimeout(meter,0)}
 let a=d.a,b=d.b;for(const q of LV[lv].it)if(q.t=='tiger'){const lo=q.p-R-2,hi=q.p+R+2,inn=Math.min(b,hi)-Math.max(a,lo);
  if(inn>R&&inn<hi-lo){const na=Math.max(d.lo,Math.min(a,lo)),nb=Math.min(d.hi,Math.max(b,hi));if(nb-na<=d.left+.01){a=na;b=nb}}}
 folds.push({a,b,t:0,dir:1});navigator.vibrate&&navigator.vibrate(12);meter()};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{drag=null;meter()});
addEventListener('resize',size);new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(cv);
size();load(0);requestAnimationFrame(frame);
window.FHH={state:()=>({lv,mode,folds:closed(),used:used(),res}),fold:(a,b)=>{folds.push({a,b,t:1,dir:1});meter()},load};
})();
