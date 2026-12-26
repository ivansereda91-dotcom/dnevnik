// БОЙ: гексы 11×8, очередь по скорости, умения профессий.
const Battle=(()=>{
const C=11,R=8,HS=34,HW=HS*Math.sqrt(3),LW=720,LH=560,OX=38,OY=142;
let ro,U,obs,st,cv,g,over,anim=[],hover=null,wait=null,cur=null,auto,rng=Math.random,side,cast,used,buff,dark,round,reachM,siege,raf,T0=0,fx=[],info=null,bgc=null,sc=1,offx=0,offy=0,trauma=0,bt=0,last=0,stopT=0,inkC=null;
const key=(c,r)=>r*C+c,ctr=(c,r)=>[OX+(c+(r&1?.5:0))*HW+HW/2-8,OY+r*HS*1.5+HS*.6];
const cube=(c,r)=>{const x=c-((r-(r&1))>>1);return[x,r,-x-r]},dist=(a,b)=>{const p=cube(a.c,a.r),q=cube(b.c,b.r);return Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1]),Math.abs(p[2]-q[2]))};
const nb=(c,r)=>(r&1?[[1,0],[1,-1],[0,-1],[-1,0],[0,1],[1,1]]:[[1,0],[0,-1],[-1,-1],[-1,0],[-1,1],[0,1]]).map(([i,j])=>({c:c+i,r:r+j})).filter(h=>h.c>=0&&h.r>=0&&h.c<C&&h.r<R);
const at=(c,r)=>U.find(u=>u.n>0&&u.c===c&&u.r===r),D=u=>UNITS[u.u],alive=s=>U.filter(u=>u.n>0&&u.side===s);
const spd=u=>Math.max(1,D(u).sp-(u.wet?2:0)-(u.bod?2:0)+vhs(side[u.side].h,'kara')-(S.sea==='win'&&!D(u).snow?1:0)),near=(u,ab)=>alive(u.side).some(q=>q!==u&&D(q).ab===ab&&dist(q,u)===1);
const zz=ms=>View.fast||auto==='now'?0:new Promise(r=>setTimeout(r,auto?ms*.5:ms));
function reach(u){const M={[key(u.c,u.r)]:{d:0,p:null,c:u.c,r:u.r}},q=[M[key(u.c,u.r)]],fly=D(u).ab==='fly';while(q.length&&!u.root){const h=q.shift();if(h.d>=spd(u))continue;for(const n of nb(h.c,h.r)){const k=key(n.c,n.r);if(M[k])continue;const bl=obs[k]||at(n.c,n.r);if(bl&&!fly)continue;M[k]={d:h.d+1,p:h,c:n.c,r:n.r,x:!!bl};q.push(M[k])}}for(const k in M)if(M[k].x)delete M[k];return M}
const adjFoe=u=>alive(1-u.side).some(q=>dist(u,q)===1);
function estimate(a,t,o={}){const A=D(a),B=D(t),s=side[a.side],e=side[t.side];let at0=A.at+hAt(s.h),df=Math.max(0,B.df+hDf(e.h)-(t.rust||0)-(t.ved?9:0)+(t.def?3:0)+(near(t,'armor')?4:0)+(siege&&t.side===1?siege*2+2:0));let m=at0>df?1+.05*(at0-df):1/(1+.05*(df-at0));
 if(o.rng){if(o.d>5&&A.ab!=='nodist')m*=.5;if(B.ab==='tough')m*=.67}else if(A.sh)m*=.5;if(A.ab==='charge')m*=1+.08*(o.mv||0);if(near(a,'aura'))m*=1.25;if(buff[a.side]>0)m*=1.3;if(A.ab==='shock'&&t.wet)m*=2;if(a.bod)m*=.7;if(t.shi)m*=.5;if(o.k)m*=o.k;let lo=A.ab==='maxd'?A.dm[1]:A.dm[0],hi=A.dm[1];if(a.max)lo=hi;if(a.f13)hi=lo=A.dm[0];return[Math.max(1,a.n*lo*m),Math.max(1,a.n*hi*m)]}
function hurt(t,x){x=Math.round(x);const all=(t.n-1)*D(t).hp+t.hp;const left=all-x,b=t.n;if(left<=0){t.n=0}else{t.n=Math.ceil(left/D(t).hp);t.hp=left-(t.n-1)*D(t).hp}const k=b-t.n;feel(t,!t.n||k>=b*.35?2:k||x>=all*.1?1:0,x,k);return k}
// ---- отдача: ступень 0 царапина, 1 обычный удар, 2 тяжёлый удар или гибель отряда. Сила тряски в меню: SHK (view.js) ----
function feel(t,lv,x,k){if(View.fast||auto==='now')return;const p=ctr(t.c,t.r),n=fx.filter(f=>f.dmg&&f.a<.35).length,d=t.from||0;
 fx.push({t:'txt',dmg:1,x:p[0]+((n%3)-1)*16*(n?1:0),y:p[1]-52-n*13,s:'−'+x+(k?'  ('+k+')':''),a:0,c:lv===2?'#ff8a6a':'#fff',z:[16,19,25][lv]});
 t.hit=1;t.hk=[.5,1,1.7][lv];t.sq=1;t.fl=SHK?[0,.55,.9][lv]:0;trauma=Math.min(1,trauma+[.1,.36,.75][lv]);
 for(let i=0;i<[3,9,24][lv];i++){const a=(d>0?0:d<0?Math.PI:Math.random()*6.3)+(Math.random()-.5)*2.2,v=(60+Math.random()*150)*[.6,1,1.45][lv];fx.push({t:'bit',x:p[0],y:p[1]-22-Math.random()*16,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.5-70-Math.random()*80,g:p[1]+10,r:1.6+Math.random()*2.2,c:['#ffe9b0','#fff8e2','#d9b98a','#8f7a63'][i%4],a:0})}
 if(lv)for(let i=0;i<lv*4;i++)fx.push({t:'dust',x:p[0]+(Math.random()-.5)*26,y:p[1]+9,vx:(Math.random()-.5)*50+d*22,r:5+Math.random()*5,a:0});
 Snd(['tap','hit','crash'][lv]);if(!t.n)Snd('fall')}
// короткая пауза в момент удара: замирает только картинка, расчёт и ввод не страдают
const stop=ms=>{if(View.fast||!SHK||auto==='now')return 0;ms*=SHK*(auto?.6:1);stopT=Math.max(stopT,performance.now()+ms);return new Promise(r=>setTimeout(r,ms))};
async function strike(a,t,o={}){const A=D(a),B=D(t);if(a.n<1||t.n<1)return;a.face=ctr(t.c,t.r)[0]>=ctr(a.c,a.r)[0]?1:-1;
 t.from=a.face;if(o.rng){Snd('shot');await shot(a,t,A.ab)}else await lunge(a,t,0);let back=null;const home=()=>back||(back=o.rng?0:lunge(a,t,1));
 if(B.ab==='trick'&&rng()<.25){pop(t,'Мимо!');say(`${B.n}: ловкость рук. Промах.`);await home();return}
 let[lo,hi]=estimate(a,t,o),x=lo+rng()*(hi-lo);if(A.ab==='trick'&&rng()<.2){x*=2;pop(a,'Двойной!')}
 if(A.ab==='shpar'&&!a.sp1){a.sp1=1;x*=2;pop(a,'По шпаргалке!')}if(a.luck&&rng()<.34){x*=2;pop(a,'Повезло!')}
 const h0=(t.n-1)*D(t).hp+t.hp,k=hurt(t,x),big=!t.n||k>=(t.n+k)*.35;await stop(big?125:k||x>=h0*.1?50:0);home();say(`${A.n}: ${Math.round(x)} урона.${k?` ${B.n}: минус ${k}.`:''}`);
 if(B.ab==='heat'&&!o.rng&&a.n>0){hurt(a,x*.33);pop(a,'Горячо!')}
 if(t.n>0){if(A.ab==='wet'){t.wet=3;pop(t,'Мокрый')}if(A.ab==='rust'){t.rust=(t.rust||0)+2;pop(t,'Защита −2')}if(A.ab==='burn'){t.burn={n:2,x:x*.25*(B.snow?2:1)*(S.sea==='sum'?1.5:S.sea==='aut'?.6:1)};pop(t,(A.base||A.id)==='pase'?'Жалят':A.kol?'Проценты!':'Горит')}if(A.ab==='scare'&&rng()<.33){t.skip=1;pop(t,A.snow?'Поскользнулся':'Растерялся')}if(A.ab==='stun'&&rng()<.4){t.skip=1;pop(t,'Думает')}
  if(A.ab==='bug'&&!t.imm){t.bod=Math.max(t.bod||0,2);pop(t,A.snow?'Озяб':A.kol?'Не выспался':A.fl?'Апчхи!':'Завис')}if(A.ab==='push'&&!o.ret){const b=behind(a,t);if(b&&!obs[key(b.c,b.r)]&&!at(b.c,b.r)){t.c=b.c;t.r=b.r;t.ax=null}}}
 if(A.ab==='shock'&&!o.ch){const q=alive(t.side).find(q=>q!==t&&dist(q,t)===1);if(q){const[l,h]=estimate(a,q,{...o,k:.5});hurt(q,(l+h)/2);pop(q,'Искра')}}
 if(A.ab==='otch'&&t.n>0&&!B.boss&&rng()<.35){t.n--;t.hp=D(t).hp;pop(t,'Отчислен!')}
 if(A.ab==='viral'){const L=alive(1-a.side).filter(q=>q!==t&&dist(q,t)===1);if(L.length)pop(a,A.snow?'Метель!':A.fl?'Сто одна роза!':'Лайк! Репост!');for(const q of L){const[l,h]=estimate(a,q,{...o,k:.5});hurt(q,(l+h)/2)}}
 if(A.ab==='pierce'){const b=behind(a,t),q=b&&at(b.c,b.r);if(q&&q!==a){const[l,h]=estimate(a,q,{...o,k:.6});hurt(q,(l+h)/2)}}
 await home();await zz(big?300:200)}
function behind(a,t){const p=ctr(a.c,a.r),q=ctr(t.c,t.r);const L=Math.hypot(q[0]-p[0],q[1]-p[1]);const x=q[0]+(q[0]-p[0])/L*HW,y=q[1]+(q[1]-p[1])/L*HW;return nb(t.c,t.r).find(h=>{const z=ctr(h.c,h.r);return Math.hypot(z[0]-x,z[1]-y)<HW*.55})}
async function attack(u,t,h,mv){const A=D(u),from={c:u.c,r:u.r};if(h)await walk(u,h);const o={mv:mv||0,d:dist(u,t)};await strike(u,t,o);
 const free=['back','reach','fly','noret'].includes(A.ab);if(t.n>0&&u.n>0&&!free&&dist(u,t)===1&&(!t.ret||D(t).ab==='guard')&&!t.skip){t.ret=1;if(D(t).fl&&!D(t).sh)pop(t,'Колется!');await strike(t,u,{ret:1})}
 if(A.ab==='back'&&u.n>0&&h&&!at(from.c,from.r)){await walk(u,{c:from.c,r:from.r,p:null})}}
async function shoot(u,t){const n=D(u).ab==='double'?2:1;u.sh--;for(let i=0;i<n;i++)await strike(u,t,{rng:1,d:dist(u,t)})}
async function walk(u,h){const P=[];let q=h;while(q){P.unshift(q);q=q.p}if(!h.p&&P.length===1)P.unshift({c:u.c,r:u.r});for(let i=1;i<P.length;i++){const a=ctr(P[i-1].c,P[i-1].r),b=ctr(P[i].c,P[i].r);u.face=b[0]>=a[0]?1:-1;u.c=P[i].c;u.r=P[i].r;u.wk=1;await tween(170,k=>{u.ax=a[0]+(b[0]-a[0])*k;u.ay=a[1]+(b[1]-a[1])*k-Math.sin(k*3.14)*(D(u).look.dog?5:1.5);u.ph=(u.ph||0)+.0})}u.ax=null;u.wk=0}
function tween(ms,f){if(View.fast||auto==='now'){f(1);return}if(auto)ms*=.6;return new Promise(r=>{const t=performance.now();const s=()=>{const k=Math.min(1,(performance.now()-t)/ms);f(k);k<1?requestAnimationFrame(s):r()};s()})}
async function lunge(a,t,ret){if(a.n<1)return;const p=ctr(a.c,a.r),q=[p[0]+(t.hx-p[0]||0),p[1]+(t.hy-p[1]||0)];if(!ret){const z=ctr(t.c,t.r);q[0]=t.hx=z[0];q[1]=t.hy=z[1]}const go=z=>{a.ax=p[0]+(q[0]-p[0])*z;a.ay=p[1]+(q[1]-p[1])*z};
 if(!ret){await tween(170,k=>{a.ps='a0';go(-.13*(1-(1-k)*(1-k)))});await tween(85,k=>{a.ps='a1';go(-.13+.6*k*k)});return}
 await tween(190,k=>{a.ps=k<.45?'a1':null;go(.47*(1-k)*(1-k))});a.ax=null;a.ps=null}
async function shot(a,t,ab){await tween(200,k=>a.ps='a0');a.ps='a1';setTimeout(()=>a.ps=null,230);const p=ctr(a.c,a.r),q=ctr(t.c,t.r);const f={t:ab==='shock'?'bolt':'ball',ab,id:D(a).base||a.u,x:p[0],y:p[1]-32,x0:p[0],y0:p[1]-32,x1:q[0],y1:q[1]-30,a:0};fx.push(f);await tween(260,k=>{f.x=p[0]+(q[0]-p[0])*k;f.y=p[1]-32+(q[1]-p[1])*k-Math.sin(k*3.14)*(ab==='shock'?0:50)});fx=fx.filter(z=>z!==f)}
const pop=(u,s)=>{const p=ctr(u.c,u.r);fx.push({t:'txt',x:p[0],y:p[1]-70,s,a:0,c:'#ffe08a'})};
const say=t=>{const e=document.getElementById('blog');if(e&&!View.fast)e.textContent=t};
// ---- ход бота: каждое действие получает оценку в одной валюте, цене бойцов (uval), и выбирается самое выгодное ----
const hpAll=u=>(u.n-1)*D(u).hp+u.hp,pv=u=>uval(D(u))/D(u).hp,FREE=['back','reach','fly','noret'];
const kills=(t,x)=>t.n-Math.max(0,Math.ceil((hpAll(t)-x)/D(t).hp));
const worth=(t,x)=>Math.min(x,hpAll(t))*pv(t)*.45+kills(t,x)*uval(D(t))*.55;
// средний урон с учётом везения и уловок
function mid(a,t,o){const e=estimate(a,t,o),A=D(a);return(e[0]+e[1])/2*(A.ab==='trick'?1.2:A.ab==='shpar'&&!a.sp1?2:1)*(a.luck?1.34:1)*(D(t).ab==='trick'?.75:1)*(o&&o.rng&&A.ab==='double'?2:1)}
const canSh=u=>D(u).sh&&u.sh>0&&!dark[u.side]&&!adjFoe(u);
// сколько стоит один ход отряда
function turnV(u){let m=0;for(const t of alive(1-u.side)){const rg=D(u).sh&&u.sh>0&&!dark[u.side];m=Math.max(m,Math.min(mid(u,t,rg?{rng:1,d:4}:{}),hpAll(t))*pv(t))}return m*(u.skip?.3:1)}
// что даёт умение сверх урона
function extra(a,t,x,o,TV){const A=D(a),left=1-Math.min(1,x/hpAll(t)),v=TV.get(t)||0;let s=0;
 if(left<=0)s+=v*(t.acted?.5:1);else{if(A.ab==='scare'&&!t.skip)s+=.33*v*left;if(A.ab==='stun'&&!t.skip)s+=.4*v*left;if(A.ab==='bug'&&!t.imm&&!t.bod)s+=.3*v*left;if(A.ab==='wet'&&!t.wet)s+=v*(alive(a.side).some(q=>D(q).ab==='shock')?.3:.08);if(A.ab==='rust'&&(t.rust||0)<D(t).df)s+=(TV.get(a)||0)*.12;if(A.ab==='burn')s+=Math.min(x*.4,hpAll(t)-x)*pv(t)*.8;if(A.ab==='otch'&&!D(t).boss)s+=.35*uval(D(t))}
 if(A.ab==='viral')for(const q of alive(t.side))if(q!==t&&dist(q,t)===1)s+=worth(q,mid(a,q,{...o,k:.5}));
 if(A.ab==='shock'){const q=alive(t.side).find(q=>q!==t&&dist(q,t)===1);if(q)s+=worth(q,mid(a,q,{...o,k:.5}))}
 if(A.ab==='pierce'){const b=behind(a,t),q=b&&at(b.c,b.r);if(q&&q!==a)s+=worth(q,mid(a,q,{...o,k:.6}))*(q.side===a.side?-1:1)}
 return s}
// чем хороша или плоха клетка: кто достанет, кому мешаем стрелять, кого прикрываем
function place(u,h,TV){let s=0;const shoots=D(u).sh&&u.sh>0;for(const e of alive(1-u.side)){const d=dist(e,h),sh=D(e).sh&&e.sh>0;if(d===1){if(sh)s+=.35*TV.get(e);if(shoots)s-=.4*TV.get(u)}if(!sh&&!e.root&&d-1<=spd(e))s-=(e.acted?.05:.09)*TV.get(e)}
 for(const q of alive(u.side))if(q!==u&&dist(q,h)===1){if(D(q).ab==='aura')s+=.12*TV.get(u);if(D(u).ab==='aura')s+=.12*TV.get(q);if(D(q).ab==='armor')s+=.04*TV.get(u);if(D(q).sh&&q.sh>0&&!shoots)s+=.05*TV.get(q)}
 if(siege>1&&!u.side&&nb(h.c,h.r).some(z=>obs[key(z.c,z.r)]==='fence'))s-=.06*hpAll(u)*pv(u);return s}
// путь до цели в обход препятствий (гексовое расстояние упирается в забор)
function field(t){const F={[key(t.c,t.r)]:0},q=[t];while(q.length){const h=q.shift();for(const n of nb(h.c,h.r)){const k=key(n.c,n.r);if(F[k]!==undefined||obs[k])continue;F[k]=F[key(h.c,h.r)]+1;q.push(n)}}return F}
async function botAct(u){if(!alive(1-u.side).length)return;const s=side[u.side];if(s.h&&!used[u.side])await botCast(u.side);
 const foe=alive(1-u.side);if(!foe.length||u.n<1)return;const A=D(u),TV=new Map();for(const q of U)if(q.n>0)TV.set(q,turnV(q));const me=TV.get(u);let b=null;const put=(s,f)=>{if(!b||s>b.s)b={s,f}};
 if(A.ab==='heal')for(const q of alive(u.side)){const x=Math.min(u.n*4+10,q.n0*D(q).hp-hpAll(q));if(x>0)put(x*pv(q)+(q.burn?q.burn.x*pv(q):0),()=>heal(u,q))}
 if(canSh(u))for(const t of foe){const o={rng:1,d:dist(u,t)},x=mid(u,t,o);put(worth(t,x)+extra(u,t,x,o,TV)+me*.15,()=>shoot(u,t))}
 const M=reach(u),c0=u.c,r0=u.r,rg=A.ab==='reach'?2:1;
 for(const k in M){const h=M[k],L=foe.filter(t=>{const d=dist(h,t);return d>0&&d<=rg});if(!L.length)continue;u.c=h.c;u.r=h.r;const back=A.ab==='back'&&h.d,pl=place(u,back?{c:c0,r:r0}:h,TV);
  for(const t of L){const o={mv:h.d,d:1},x=mid(u,t,o);let v=worth(t,x)+extra(u,t,x,o,TV)+pl+me*.15-h.d*.001;
   if(D(t).ab==='heat')v-=worth(u,x*.33);const n0=t.n,left=Math.max(0,n0-kills(t,x));
   if(left&&!FREE.includes(A.ab)&&dist(h,t)===1&&(!t.ret||D(t).ab==='guard')&&!t.skip){t.n=left;v-=worth(u,mid(t,u,{}));t.n=n0}
   put(v,()=>attack(u,t,h.d?h:null,h.d))}
  u.c=c0;u.r=r0}
 if(b&&b.s>0){await b.f();return}
 // ударить некого: у кого сильнее стрелки, тот ждёт у себя, остальные сближаются
 const sh=i=>alive(i).reduce((a,q)=>a+(D(q).sh&&q.sh>0&&!dark[i]?TV.get(q):0),0),mine=sh(u.side),his=sh(1-u.side);
 const hold=round<12&&(mine>his*1.15||(u.side===1&&his<=mine&&round<(siege?9:4)));
 if(!u.wt&&foe.some(q=>!q.acted&&!q.wt&&!(D(q).sh&&q.sh>0)))return'wait';
 let m=null;const F=hold?null:foe.map(t=>({t,F:field(t)})).map(z=>({...z,v:(worth(z.t,mid(u,z.t,{}))+.2*(TV.get(z.t)||0))/Math.max(1,Math.ceil((z.F[key(u.c,u.r)]??30)/spd(u)))})).sort((a,b)=>b.v-a.v)[0].F;
 for(const k in M){const h=M[k];let v=place(u,h,TV);v-=hold?h.d*.02*me:(F[k]??30)*me*.3;if(!m||v>m.v)m={v,h}}
 if(m&&m.h.d)await walk(u,m.h);else u.def=1}
// примета: сколько пользы принесёт до конца действия, против цены в связях
async function botCast(s){const h=side[s].h,own=alive(s),foe=alive(1-s);if(h.mana<4||!own.length||!foe.length)return;const V=L=>L.reduce((a,q)=>a+q.n*uval(D(q)),0),my=V(own),his=V(foe);if(my>his*3.5)return;
 const TV=new Map();for(const q of U)if(q.n>0)TV.set(q,turnV(q));const T=q=>TV.get(q),sum=L=>L.reduce((a,q)=>a+T(q),0),pw=h.lv+3*(h.sk.link||0),shoot=q=>D(q).sh&&q.sh>0,hl=(q,x)=>Math.min(x,q.n0*D(q).hp-hpAll(q))*pv(q);
 const cure=q=>T(q)*((q.bod?.3:0)+(q.root&&!shoot(q)?.6:0)+(q.ved?.2:0)+(q.f13?.3:0)+(q.bers?1.2:0))+(q.burn?q.burn.x*q.burn.n*pv(q):0),near1=q=>alive(q.side).filter(z=>z!==q&&dist(z,q)===1);
 const R={bodun:q=>q.bod?0:T(q)*.3*2.5,cat:q=>q.root||shoot(q)||D(q).ab==='fly'||own.some(z=>dist(z,q)<3)?0:T(q)*1.2,vedra:q=>q.ved?0:sum(own)*.3*Math.min(1,T(q)/sum(foe)+.3),mirror:q=>worth(q,30+pw*8)+near1(q).reduce((a,z)=>a+worth(z,15+pw*4),0),kick:q=>worth(q,45+pw*10),boil:q=>worth(q,25+pw*7)+(q.wet?0:T(q)*.08+(own.some(z=>D(z).ab==='shock')?sum(own)*.2:0)),
  salt:q=>{if(q.bers||foe.length<2)return 0;const z=U.filter(z=>z!==q&&z.n>0).sort((a,b)=>dist(q,a)-dist(q,b))[0];return T(q)*(z.side===q.side?1.8:.3)},f13:()=>sum(foe.filter(q=>!q.imm&&!q.f13))*.32*2,babka:q=>q.max?0:hl(q,20+pw*6)+T(q)*.35*2,bulav:q=>q.shi?0:sum(foe)*.5*2.5*Math.min(.6,q.n*uval(D(q))/my),podk:q=>q.luck?0:T(q)*.34*3,tfu:q=>q.imm?0:cure(q),tea:q=>hl(q,40+pw*10)+cure(q)*.8,dark:()=>dark[1-s]?0:sum(foe.filter(shoot))*.5*2,meet:()=>buff[s]?0:sum(own)*.3*2};
 let b=null;for(const k of h.sp){const P=SPELLS[k];if(P.map||P.m>h.mana||!R[k])continue;for(const t of P.tg==='foe'?foe.filter(q=>!q.imm):P.tg==='own'?own:[null]){const v=R[k](t)/P.m;if(!b||v>b.v)b={v,k,t}}}
 if(b&&b.v>his*(my>his*1.8?.012:.005))await doCast(s,b.k,b.t)}
async function heal(u,q){const x=u.n*4+10;let tot=(q.n-1)*D(q).hp+q.hp+x;tot=Math.min(tot,q.n0*D(q).hp);q.n=Math.ceil(tot/D(q).hp);q.hp=tot-(q.n-1)*D(q).hp;q.burn=null;q.wet=0;pop(q,'Подлечили');Snd('coin');await zz(400)}
async function doCast(s,k,t){const h=side[s].h,pw=h.lv+3*(h.sk.link||0);if(h.mana<SPELLS[k].m||used[s])return;h.mana-=SPELLS[k].m;used[s]=1;say(`${nameOf(side[s])}: «${SPELLS[k].n}»`);
 const bad=SPELLS[k].s==='bad',T=t?[t]:alive(bad||k==='dark'?1-s:s);for(const q of T)fx.push({t:'ico',k,x:ctr(q.c,q.r)[0],y:ctr(q.c,q.r)[1]-48,a:0});
 if(t&&bad&&t.imm){pop(t,'Тьфу! Не берёт');Snd('spell');bar();await zz(600);return}
 if(k==='bodun'){t.bod=3;pop(t,'Ох, голова')}if(k==='cat'){t.root=2;fx.push({t:'cat',x:ctr(t.c,t.r)[0],y:ctr(t.c,t.r)[1]+6,a:0});pop(t,'Ни шагу!')}if(k==='vedra'){t.ved=3;pop(t,'Защита −9')}if(k==='salt'){t.bers=1;pop(t,'Кого бить?')}if(k==='f13')for(const q of T)if(!q.imm){q.f13=2;pop(q,'Не везёт')}
 if(k==='mirror'){fx.push({t:'shard',x:ctr(t.c,t.r)[0],y:ctr(t.c,t.r)[1]-26,a:0});Snd('shot');const x=30+pw*8,L=alive(t.side).filter(q=>q!==t&&dist(q,t)===1&&!q.imm);hurt(t,x);for(const q of L)hurt(q,x*.5)}
 if(k==='babka'||k==='tfu'){if(k==='babka'){const x=20+pw*6,m=Math.min((t.n-1)*D(t).hp+t.hp+x,t.n0*D(t).hp);t.n=Math.ceil(m/D(t).hp);t.hp=m-(t.n-1)*D(t).hp;t.max=2;pop(t,'Полный урон')}else{for(const z of['wet','rust','bod','root','ved','bers','f13','skip'])t[z]=0;t.burn=null;t.imm=3;pop(t,'Чисто!')}}
 if(k==='bulav'){t.shi=3;pop(t,'Под защитой')}if(k==='podk'){t.luck=3;pop(t,'На счастье')}if(k==='boil'){fx.push({t:'steam',x:ctr(t.c,t.r)[0],y:ctr(t.c,t.r)[1],a:0});hurt(t,25+pw*7);t.wet=2;pop(t,'Мокрый')}if(k==='kick'){fx.push({t:'boom',x:ctr(t.c,t.r)[0],y:ctr(t.c,t.r)[1]-30,a:0});hurt(t,45+pw*10);pop(t,'Кья!')}if(k==='tea'){const x=40+pw*10;let tot=Math.min((t.n-1)*D(t).hp+t.hp+x,t.n0*D(t).hp);t.n=Math.ceil(tot/D(t).hp);t.hp=tot-(t.n-1)*D(t).hp;t.wet=0;t.burn=null;t.rust=0;t.bod=t.root=t.ved=t.f13=0;pop(t,'Полегчало')}if(k==='dark'){dark[1-s]=2;alive(1-s).forEach(u=>pop(u,'Темно!'))}if(k==='meet'){buff[s]=2;alive(s).forEach(u=>pop(u,'Премия!'))}Snd('spell');bar();await zz(450)}
// ---- основной цикл ----
async function run(A,B,o){
 side=[A,B];siege=+o.siege||0;U=[];obs={};over=null;auto=false;cast=null;used=[0,0];buff=[0,0];dark=[0,0];round=0;fx=[];hover=null;info=null;trauma=stopT=0;
 const rows=[0,1,2,4,5,6,7];[A,B].forEach((s,i)=>{const L=s.army.map((q,j)=>q&&{...q,j}).filter(Boolean);const step=7/Math.max(1,L.length);L.forEach((q,k)=>{const r=L.length>4?rows[k]:Math.min(7,Math.round(k*step+step/2));U.push({u:q.u,n:q.n,n0:q.n,hp:UNITS[q.u].hp,j:q.j,side:i,c:i?C-1:0,r,sh:UNITS[q.u].sh||0,face:i?-1:1})})});
 if(siege){for(const r of[0,1,3,4,6,7])obs[key(7,r)]='fence'}else{const k=['bench','tires','kiosk','bush','bins'];for(let i=0;i<5+rng()*3;i++){const c=3+rng()*5|0,r=rng()*R|0;obs[key(c,r)]=k[rng()*k.length|0]}}
 const ui=!View.fast;if(ui){open();}
 while(!over){round++;used=[0,0];for(const s of[0,1]){if(buff[s])buff[s]--;if(dark[s])dark[s]--}if(round===1&&ui)say(SFX[S.sea||'aut'].fight);if(S.sea==='aut'&&round>1&&rng()<.4)for(const s of[0,1]){const L=alive(s).filter(u=>!u.wet);if(L.length){const u=L[rng()*L.length|0];u.wet=3;pop(u,'Промок')}}
  for(const u of U)if(u.n>0){u.acted=0;u.ret=0;u.wt=0;for(const z of['wet','bod','root','ved','f13','max','shi','luck','imm'])if(u[z])u[z]--;if(D(u).ab==='regen'&&u.hp<D(u).hp){u.hp=D(u).hp}if(u.burn){hurt(u,u.burn.x);if(--u.burn.n<=0)u.burn=null}}
  if(siege&&alive(1).length&&alive(0).length){const t=alive(0)[rng()*alive(0).length|0];hurt(t,(18+round*3)*siege);say('Вахтёр метко бросил кирпич.')}
  if(siege>1)for(const u of alive(0))if(nb(u.c,u.r).some(h=>obs[key(h.c,h.r)]==='fence')){hurt(u,((u.n-1)*D(u).hp+u.hp)*.06);pop(u,'Колючка!')}
  while(!(over=ended())){const L=U.filter(u=>u.n>0&&!u.acted).sort((a,b)=>a.wt-b.wt||(a.wt?spd(a)-spd(b):spd(b)-spd(a))||a.side-b.side);if(!L.length)break;const u=L[0];cur=u;bar();
   if(u.skip){u.skip=0;u.acted=1;pop(u,'Пропуск');await zz(400);continue}
   if(u.bers){u.bers=0;u.acted=1;const L=U.filter(q=>q!==u&&q.n>0).sort((a,b)=>dist(u,a)-dist(u,b)),M=reach(u);let b=null;for(const t of L.slice(0,3))for(const q in M){if(dist(M[q],t)!==1)continue;const z=dist(u,t)*10+M[q].d;if(!b||z<b.z)b={z,t,h:M[q]}}pop(u,'За соль ответишь!');await zz(350);if(b)await attack(u,b.t,b.h.d?b.h:null,b.h.d);continue}
   u.def=0;const hum=LOC(side[u.side].p);let r;
   if(hum&&!auto&&!View.fast)r=await humAct(u);else{await zz(120);r=await botAct(u)||'done'}
   if(r==='flee'){over='flee';break}if(r==='wait'){u.wt=1;continue}
   if(u.n>0&&!u.again&&rng()<.06*hMo(side[u.side].h)&&alive(1-u.side).length){u.again=1;pop(u,'Ещё разок!');continue}u.again=0;u.acted=1}
  if(round>60)over=armyLeft(0)>armyLeft(1)?'att':'def'}
 cur=null;const res=over;side.forEach((s,i)=>{s.army.fill(null);for(const u of U)if(u.side===i&&u.n>0)s.army[u.j]={u:u.u,n:u.n}});
 if(res==='flee'){A.army.forEach((q,i)=>{if(q){q.n=Math.floor(q.n*.6);if(!q.n)A.army[i]=null}})}
 if(res==='att')B.army.fill(null);if(res==='def')A.army.fill(null);
 if(ui){await finish(res);close()}return res}
const armyLeft=s=>alive(s).reduce((q,u)=>q+u.n*uval(D(u)),0);
const ended=()=>!alive(0).length?'def':!alive(1).length?'att':null;
async function humAct(u){reachM=reach(u);bar();for(;;){const a=await new Promise(r=>wait=r);wait=null;
  if(a.k==='auto'){auto=true;reachM=null;bar();return await botAct(u)||'done'}
  if(a.k==='wait'&&!u.wt)return'wait';if(a.k==='def'){u.def=1;return'done'}if(a.k==='flee'){if(await UI.ask('Уехать?','Автобус заведётся, но четыре человека из десяти отстанут, а бригадир вернётся домой.',['Уезжаем','Остаёмся'])===0)return'flee';continue}
  if(a.k==='book'){if(cast){cast=null;bar();continue}const k=await UI.book(side[u.side].h,'battle',used[u.side]);if(!k)continue;a.k='cast';a.s=k}
  if(a.k==='cast'){cast=cast===a.s?null:a.s;if(cast&&!SPELLS[cast].tg){await doCast(u.side,cast);cast=null}bar();continue}
  if(a.k==='hex'){const t=at(a.c,a.r);if(cast){if(t&&(SPELLS[cast].tg==='foe')===(t.side!==u.side)){const k=cast;cast=null;await doCast(u.side,k,t);if(ended())return'done';reachM=reach(u);bar();say('Теперь ходите: светлая клетка или враг.')}else if(t)say(SPELLS[cast].tg==='foe'?'Эта примета на врага. Выберите чужой отряд.':'Эта примета для своих. Выберите свой отряд.');else{cast=null;bar();say('Примету отложили, связи целы. Теперь можно идти.')}continue}
   if(t&&t.side===u.side){if(D(u).ab==='heal'&&t!==u){reachM=null;await heal(u,t);return'done'}info=t;bar();continue}
   if(t){const p=plan(u,t,a);if(!p){info=t;bar();say(u.root?'Отряд не может сойти с места.':`${D(t).n}: за этот ход не дойти. Подойдите ближе по светлым клеткам.`);continue}reachM=null;if(p.shoot)await shoot(u,t);else await attack(u,t,p.h.d?p.h:null,p.h.d);return'done'}
   const h=reachM[key(a.c,a.r)];if(h&&h.d){reachM=null;await walk(u,h);return'done'}if(!(h&&!h.d))say(obs[key(a.c,a.r)]?'Здесь препятствие, обойдите.':u.root?'Отряд не может сойти с места.':'Туда за один ход не дойти. Идти можно по светлым клеткам.')}}}
const canShoot=u=>D(u).sh&&u.sh>0&&!adjFoe(u)&&!dark[u.side];
function plan(u,t,p){if(canShoot(u))return{shoot:1};let b=null;const rg=D(u).ab==='reach'?2:1;for(const k in reachM){const h=reachM[k],d=dist(h,t);if(d<1||d>rg)continue;const z=ctr(h.c,h.r);const s=Math.hypot(z[0]-p.x,z[1]-p.y)+(rg===2&&d<2?200:0);if(!b||s<b.s)b={s,h}}return b}
// ---- экран ----
function open(){const el=document.getElementById('battle');el.hidden=false;cv=document.getElementById('bc');g=cv.getContext('2d');bgc=null;resize();cv.onpointermove=e=>hover=hexAt(e);cv.onpointerleave=()=>hover=null;cv.onclick=e=>{const h=hexAt(e);hover=h;if(h&&wait)wait({k:'hex',...h})};ro=new ResizeObserver(resize);ro.observe(cv.parentElement);const L=()=>{draw();raf=requestAnimationFrame(L)};L();
 for(const i of[0,1]){const s=side[i],e=document.getElementById('bh'+i);e.innerHTML=(s.h?`<img src="${faceURL(DISTRICTS[s.h.i].hero,s.h.i)}" alt="">`:s.p<0?`<img src="${faceURL(D(U.find(u=>u.side===i)).look,D(U.find(u=>u.side===i)).id)}" alt="">`:'')+`<b>${UI.esc(nameOf(s))}</b>`;e.style.setProperty('--c',s.p>=0?S.players[s.p].col:'#77706a')}}
function close(){cancelAnimationFrame(raf);ro.disconnect();document.getElementById('battle').hidden=true}
function resize(){const b=cv.parentElement.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);cv.width=b.width*d;cv.height=b.height*d;sc=Math.min(b.width/LW,b.height/LH)*d;offx=(cv.width-LW*sc)/2;offy=(cv.height-LH*sc)/2;if(fok())bgc=null}
function hexAt(e){const b=cv.getBoundingClientRect(),k=cv.width/b.width,x=((e.clientX-b.left)*k-offx)/sc,y=((e.clientY-b.top)*k-offy)/sc;let m=null;for(let r=0;r<R;r++)for(let c=0;c<C;c++){const p=ctr(c,r),d=Math.hypot(p[0]-x,p[1]-y);if(d<HS&&(!m||d<m.d))m={d,c,r,x,y}}
 const u=U.find(u=>{if(u.n<1)return false;const p=ctr(u.c,u.r);return Math.abs(x-p[0])<17&&y>p[1]-52&&y<p[1]-20&&(!m||!at(m.c,m.r))});if(u)return{c:u.c,r:u.r,x,y};return m}
function hexPath(x,y,s=HS-1){g.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;g.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s)}g.closePath()}
const GR=()=>({win:['#a3afbb','#83909d'],aut:['#6f6b69','#565356'],spr:['#807a6e','#655f56'],sum:['#8d8474','#6f6759']}[SEA]);
function backdrop(){const c=document.createElement('canvas');c.width=LW*3*2;c.height=LH*2;const q=c.getContext('2d');q.scale(2,2);q.translate(LW,0);const s=q.createLinearGradient(0,0,0,130);s.addColorStop(0,PAL[SEA].sky[0]);s.addColorStop(1,PAL[SEA].sky[1]);q.fillStyle=s;q.fillRect(-LW,0,LW*3,140);const r=rngOf(12);
 for(let i=-6;i<16;i++){const x=i*95-20,h=52+r()*36;q.fillStyle='#a99f98';q.fillRect(x,122-h,84,h);q.fillStyle='#96a3aa';for(let u=0;u<6;u++)for(let v=0;v<h/12-1;v++){q.fillStyle=r()<.2?'#f5d58a':'#84929b';q.fillRect(x+7+u*13,122-h+7+v*12,7,6)}}
 for(let i=-14;i<30;i++){const x=i*50+r()*20;const c={aut:['#b5702a','#c98f1c','#7d5a2a','#5b6b3a'],win:['#dfe7ee','#cbd7e2','#5b7566','#eef3f7'],spr:['#8fbf4a','#a8d05c','#e9aec2','#6f9f3f'],sum:['#3f7d30','#549338','#2f6b2c','#6aa844']}[SEA][r()*4|0];for(let k=0;k<8;k++){q.fillStyle=shade(c,-.1+k*.05);q.beginPath();q.arc(x+(r()-.5)*30,112-r()*22,9,0,7);q.fill()}}
 for(let i=-10;i<20;i++){q.fillStyle='#b7b1a6';q.fillRect(i*74,110,70,24);q.strokeStyle='#8f897f';q.lineWidth=1;for(let k=0;k<4;k++){q.beginPath();q.moveTo(i*74+9+k*17,113);q.lineTo(i*74+17+k*17,122);q.lineTo(i*74+9+k*17,131);q.lineTo(i*74+1+k*17,122);q.closePath();q.stroke()}}
 const f=q.createLinearGradient(0,130,0,LH);f.addColorStop(0,GR()[0]);f.addColorStop(1,GR()[1]);q.fillStyle=f;q.fillRect(-LW,132,LW*3,LH);for(let i=0;i<900;i++){q.fillStyle=r()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.09)';q.fillRect(-LW+r()*LW*3,134+r()*430,2+r()*6,1.5)}
 for(let i=0;i<60;i++){q.fillStyle={aut:['#c98f1c','#b5532c','#dba62a'],win:['#f4f8fb','#ffffff','#dfe8f0'],spr:['#f6b6cb','#ffffff','#8fbf4a'],sum:['#7db54a','#f3e9c0','#5f8f3a']}[SEA][r()*3|0];q.beginPath();q.ellipse(-LW+r()*LW*3,140+r()*410,3,1.6,r()*3,0,7);q.fill()}
 q.strokeStyle='rgba(240,235,215,.4)';q.lineWidth=2;q.strokeRect(130,220,190,120);for(let i=0;i<3;i++){q.beginPath();q.moveTo(130,260+i*40);q.lineTo(320,260+i*40);q.moveTo(178+i*47,220);q.lineTo(178+i*47,340);q.stroke()}
 q.fillStyle='rgba(150,175,190,.35)';q.beginPath();q.ellipse(520,430,70,17,0,0,7);q.fill();return c}
function obstacle(k,x,y){g.save();g.translate(x,y);if(k==='fence'){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(-20,-2,44,9);g.fillStyle='#bdb7ab';g.fillRect(-22,-44,42,46);g.fillStyle='#8f897f';g.fillRect(16,-44,5,46);g.strokeStyle='#958f84';g.lineWidth=1.4;for(let i=0;i<3;i++){g.beginPath();g.moveTo(-12+i*12,-40);g.lineTo(-6+i*12,-22);g.lineTo(-12+i*12,-4);g.lineTo(-18+i*12,-22);g.closePath();g.stroke()}if(siege>1)wire(g,-22,-45,21,-45,3,9)}
 else if(k==='tires'){for(let i=0;i<3;i++){g.fillStyle='#1d1c1f';g.beginPath();g.ellipse(0,2-i*9,18,9,0,0,7);g.fill();g.fillStyle='#48484e';g.beginPath();g.ellipse(0,0-i*9,9,4,0,0,7);g.fill()}}
 else if(k==='bush'){for(let i=0;i<9;i++)tuft(g,Math.cos(i)*14,-10+Math.sin(i*2)*9,9,['#5f6b2f','#7c8a3b','#98a349'][i%3])}
 else if(k==='kiosk'){g.scale(1.25,1.25);g.translate(0,-22);ART.kiosk(g,{},rngOf(3))}
 else{g.scale(1.35,1.35);g.translate(0,-16);PROPS[k](g,rngOf(2))}g.restore()}
function draw(){const now=performance.now(),dt=Math.min(.05,(now-last)/1000||0);last=now;const froze=now<stopT,sd=froze?0:dt;bt+=sd;const t=bt;trauma=Math.max(0,trauma-dt*1.7);const sk=trauma*trauma*SHK,qx=Math.round(sk*13*sc*Math.sin(now*.052)*10)/10,qy=Math.round(sk*8*sc*Math.sin(now*.067+1)*10)/10;g.setTransform(1,0,0,1,0,0);g.fillStyle=GR()[1];g.fillRect(0,0,cv.width,cv.height);if(!bgc)bgc=fok()?field3(cv,sc,offx,offy,siege,side[0],side[1]):backdrop();const f3=bgc.width===cv.width;if(f3){g.drawImage(bgc,0,0);if(sk>.002)g.drawImage(bgc,qx,qy)}g.setTransform(sc,0,0,sc,offx+qx,offy+qy);if(!f3)g.drawImage(bgc,-LW,0,LW*3,LH);if(offy>0&&!f3){g.fillStyle=PAL[SEA].sky[0];g.fillRect(-LW,-offy/sc-1,LW*3,offy/sc+2)}
 const act=cur&&reachM&&wait&&!cast;for(let r=0;r<R;r++)for(let c=0;c<C;c++){const p=ctr(c,r),k=key(c,r);hexPath(p[0],p[1]);const m=act&&reachM[k];g.fillStyle=m?'rgba(255,240,190,.3)':'rgba(255,255,255,.03)';g.fill();g.strokeStyle=m?'rgba(255,240,190,.6)':f3?'rgba(24,20,12,.2)':'rgba(255,255,255,.13)';g.lineWidth=1;g.stroke()}
 if(cur){const p=ctr(cur.c,cur.r);hexPath(p[0],p[1],HS-2);g.strokeStyle='#ffd65c';g.lineWidth=3;g.stroke()}
 let tip=null;if(act&&hover&&!cast){const q=at(hover.c,hover.r);if(q&&q.side!==cur.side){const pl=plan(cur,q,hover);if(pl){const p=ctr(hover.c,hover.r);hexPath(p[0],p[1],HS-2);g.fillStyle='rgba(214,60,40,.45)';g.fill();if(!pl.shoot){const z=ctr(pl.h.c,pl.h.r);hexPath(z[0],z[1],HS-3);g.fillStyle='rgba(255,214,92,.5)';g.fill()}const e=estimate(cur,q,pl.shoot?{rng:1,d:dist(cur,q)}:{mv:pl.h.d});tip={x:p[0],y:p[1]-88,s:`${Math.round(e[0])}–${Math.round(e[1])}`}}}else if(reachM[key(hover.c,hover.r)]){const p=ctr(hover.c,hover.r);hexPath(p[0],p[1],HS-3);g.fillStyle='rgba(255,214,92,.4)';g.fill()}}
 if(cast&&cur){const w=.5+.5*Math.sin(t*5);for(const u of U)if(u.n>0&&(SPELLS[cast].tg==='foe')===(u.side!==cur.side)){const p=ctr(u.c,u.r);hexPath(p[0],p[1],HS-2);g.fillStyle=`rgba(143,224,255,${.16+w*.2})`;g.fill();g.strokeStyle='#8fe0ff';g.lineWidth=3;g.stroke()}}
 if(cast&&hover){const p=ctr(hover.c,hover.r);hexPath(p[0],p[1],HS-3);g.strokeStyle='#8fe0ff';g.lineWidth=3;g.stroke()}
 const items=[];for(const k in obs){const r=k/C|0,c=k%C;items.push({y:ctr(c,r)[1],f:()=>{const p=ctr(c,r);if(!f3||!fobst(g,obs[k],p[0],p[1]+(obs[k]==='fence'?4:8),+k*7+3>>1,siege))obstacle(obs[k],p[0],p[1]+12)}})}
 for(const u of U){if(u.n<1&&!(u.fade>0)){if(u.fade===undefined)u.fade=1;else continue}if(u.n<1)u.fade-=sd*1.6;const p=u.ax==null?ctr(u.c,u.r):[u.ax,u.ay];items.push({y:p[1]+(u===cur?.1:0),f:()=>unit(u,p,t)})}
 items.sort((a,b)=>a.y-b.y).forEach(i=>i.f());
 g.save();g.setTransform(1,0,0,1,0,0);weather(g,cv.width,cv.height,t,Math.min(2,devicePixelRatio||1),true);g.restore();
 for(const u of U)if(u.n>0){const p=u.ax==null?ctr(u.c,u.r):[u.ax,u.ay];const s=String(u.n),w=Math.max(24,s.length*9+10),col=side[u.side].p>=0?S.players[side[u.side].p].col:'#4c4744',x=p[0]+(u.side?-w-1:1)+(u.side?6:-6)*0,y=p[1]+9;g.fillStyle='#1d1a1c';g.fillRect(x-1.5,y-1.5,w+3,18);g.fillStyle=col;g.fillRect(x,y,w,15);const h=toHex(col),lum=parseInt(h.slice(1,3),16)*.3+parseInt(h.slice(3,5),16)*.59+parseInt(h.slice(5,7),16)*.11;g.fillStyle=lum>150?'#1d1a1c':'#fff';g.font='700 13px "PT Sans",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x+w/2,y+8);if(D(u).base)gstar(g,u.side?x-1:x+w+1,y+1,6.5);let q=x;for(const[f,c]of[[u.wet,'#58b4e8'],[u.burn,'#ff8a2e'],[u.rust,'#c98a5a'],[u.def,'#d8dde0'],[u.skip,'#d58ae0'],[u.bod,'#a8c23a'],[u.root,'#1d1c1f'],[u.ved,'#c9b98c'],[u.f13,'#d8202b'],[u.bers,'#ffffff'],[u.max,'#ffd83d'],[u.shi,'#7fe0ff'],[u.luck,'#ffb03a'],[u.imm,'#b9f0a0']])if(f){tuft(g,q+4,y-5,3.6,c);q+=9}}
 for(const f of fx){f.a+=sd;if(f.t==='bit'){f.vy+=420*sd;f.x+=f.vx*sd;f.y+=f.vy*sd;if(f.y>f.g){f.y=f.g;f.vy*=-.3;f.vx*=.5}g.globalAlpha=Math.max(0,1-f.a*1.5);g.fillStyle=f.c;g.fillRect(f.x-f.r,f.y-f.r,f.r*2,f.r*2);g.globalAlpha=1;if(f.a>.67)f.a=9}
  if(f.t==='dust'){f.x+=f.vx*sd;g.fillStyle=`rgba(214,204,186,${Math.max(0,.42-f.a*.75)})`;g.beginPath();g.ellipse(f.x,f.y-f.a*14,f.r+f.a*22,(f.r+f.a*22)*.55,0,0,7);g.fill();if(f.a>.56)f.a=9}
  if(f.t==='txt'){const Z=f.z?f.z*(f.a<.16?1.7-.7*Math.sin(f.a/.16*1.57):1):17;const k=f.a;g.globalAlpha=Math.max(0,Math.min(1,2.4-k*2));g.font='700 '+Z+'px "PT Sans",sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='rgba(30,16,16,.9)';g.strokeText(f.s,f.x,f.y-k*26);g.fillStyle=f.c;g.fillText(f.s,f.x,f.y-k*26);g.globalAlpha=1}
  if(f.t==='ball'&&UNITS[f.id]&&UNITS[f.id].snow){tuft(g,f.x,f.y,7,'#a9c0da');tuft(g,f.x-1,f.y-1,6,'#ffffff')}else if(f.t==='ball'&&UNITS[f.id]&&UNITS[f.id].kol){for(let i=0;i<6;i++)bill(g,f.x+Math.sin(i*2.4+t*9)*13,f.y+Math.cos(i*1.9+t*8)*10,t*7+i,1.15,i)}else if(f.t==='ball'&&UNITS[f.id]&&UNITS[f.id].fl){const k={cvet:'mimo',tylp:'tulp'}[f.id]||'rose',n=k==='rose'?5:3;for(let i=0;i<n;i++)buket(g,f.x+Math.sin(i*2.4+t*7)*13,f.y+Math.cos(i*1.9+t*6)*9,t*9+i*2,1.05,k);for(let i=0;i<8;i++)petal(g,f.x-(f.x1-f.x0)*.02*i+Math.sin(i*3+t*12)*8,f.y+4+Math.cos(i*2+t*10)*9,t*8+i,1.2,k==='mimo'?4:i)}else if(f.t==='ball'&&f.id==='sles'){for(let i=0;i<3;i++){g.save();g.translate(f.x+Math.sin(i*2.1+t*6)*11,f.y+Math.cos(i*2.1+t*6)*8);g.rotate(t*13+i);g.fillStyle=i===1?'#e0b04a':'#c3ccd2';g.strokeStyle='#23282d';g.lineWidth=1.4;g.beginPath();for(let k=0;k<6;k++)g.lineTo(Math.cos(k*1.0472)*7.5,Math.sin(k*1.0472)*7.5);g.closePath();g.fill();g.stroke();g.fillStyle='#23282d';g.beginPath();g.arc(0,0,3.2,0,7);g.fill();g.restore()}}
  else if(f.t==='ball'&&f.id==='bots'){const dx=f.x1-f.x0,dy=f.y1-f.y0,L=Math.hypot(dx,dy)||1;for(let i=9;i>0;i--){g.fillStyle=`rgba(${i<4?'255,150,80':'225,215,210'},${.62-i*.055})`;g.beginPath();g.arc(f.x-dx/L*i*9+Math.sin(i*2+t*20)*2.5,f.y-dy/L*i*9-i*.8,3+i*.95,0,7);g.fill()}for(const[r,c]of[[17,'rgba(255,70,40,.28)'],[10,'rgba(255,90,50,.6)'],[6,'#ffd9a0'],[3.4,'#ffffff']]){g.fillStyle=c;g.beginPath();g.arc(f.x,f.y,r,0,7);g.fill()}}
  else if(f.t==='ball'&&f.id==='prep'){for(let i=0;i<7;i++)tuft(g,f.x-(f.x1>f.x0?1:-1)*(8+i*6)+Math.sin(i*3+t*15)*3,f.y+Math.cos(i*2)*4,2.6-i*.25,'rgba(255,255,255,.6)');for(let i=0;i<3;i++){g.save();g.translate(f.x+Math.sin(i*2.1+t*5)*10,f.y+Math.cos(i*2.1+t*5)*7);g.rotate(t*14+i*1.3);g.fillStyle=['#ffffff','#ffe27a','#f7b7c8'][i];g.strokeStyle='#4a4650';g.lineWidth=1.1;g.beginPath();g.rect(-7,-2.4,14,4.8);g.fill();g.stroke();g.restore()}}
  else if(f.t==='ball'&&(f.id==='vodo')){const a=Math.atan2(f.y1-f.y0,f.x1-f.x0);g.strokeStyle='#e8dfc4';g.lineWidth=1.6;g.beginPath();g.moveTo(f.x0,f.y0+4);g.quadraticCurveTo((f.x0+f.x)/2,(f.y0+f.y)/2+16,f.x,f.y);g.stroke();g.save();g.translate(f.x,f.y);g.rotate(a);g.lineCap='round';g.strokeStyle='#23282d';g.lineWidth=5.5;g.beginPath();g.moveTo(-22,0);g.lineTo(12,0);g.stroke();g.strokeStyle='#c3ccd2';g.lineWidth=3;g.stroke();g.fillStyle='#dfe6ea';g.strokeStyle='#23282d';g.lineWidth=1.2;g.beginPath();g.moveTo(24,0);g.lineTo(8,-7);g.lineTo(12,0);g.lineTo(8,7);g.closePath();g.fill();g.stroke();g.restore();g.lineCap='butt'}else if(f.t==='ball'){const c={burn:f.id==='pase'?'#e2b01f':'#ff9d3c',nodist:'#e2b01f',pierce:'#1d1c1f',scare:'#4a4e54',double:'#8a5a30',bug:'#3fe08a',rust:'#dbe9f5'}[f.ab]||'#ddd';if(f.id==='pase')for(let i=0;i<7;i++)tuft(g,f.x+Math.sin(t*30+i*2)*10,f.y+Math.cos(t*27+i)*9,2.4,i%2?'#2a2426':c);else tuft(g,f.x,f.y,f.ab==='pierce'?10:6,c);if(f.ab==='pierce')tuft(g,f.x,f.y,4,'#6a6a70')}
  if(f.t==='bolt'){g.strokeStyle='#fff6b0';g.lineWidth=3;g.beginPath();g.moveTo(f.x0,f.y0);for(let i=1;i<9;i++)g.lineTo(f.x0+(f.x1-f.x0)*i/8+(Math.random()-.5)*18*(i<8),f.y0+(f.y1-f.y0)*i/8+(Math.random()-.5)*18*(i<8));g.stroke();g.strokeStyle='#5fb3e8';g.lineWidth=1;g.stroke()}
  if(f.t==='boom'&&f.a<.35){const q=1-f.a/.35;g.save();g.translate(f.x,f.y);g.rotate(.2);for(const[r,c]of[[46,'#c8262b'],[34,'#ffd24a'],[20,'#fff8e2']]){g.fillStyle=c;g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,z=(i%2?.55:1)*r*(1.15-q*.3);g.lineTo(Math.cos(a)*z,Math.sin(a)*z)}g.fill()}g.restore()}
  if(f.t==='ico'){const q=iconC(f.k),z=f.a<.18?f.a/.18:1,R=27*z;g.globalAlpha=Math.max(0,Math.min(1,2.2-f.a*2));g.drawImage(q,f.x-R,f.y-34-f.a*16-R,R*2,R*2);g.globalAlpha=1}
  if(f.t==='cat'){const q=f.a/1.1,x=f.x-150+q*300,y=f.y-Math.abs(Math.sin(q*16))*9;g.save();g.translate(x,y);g.fillStyle='#17151a';g.beginPath();g.ellipse(0,-10,15,6.5,Math.sin(q*32)*.12,0,7);g.fill();g.beginPath();g.arc(15,-17,6,0,7);g.fill();g.beginPath();g.moveTo(10,-20);g.lineTo(11,-28);g.lineTo(15,-22);g.lineTo(19,-28);g.lineTo(20,-19);g.fill();g.strokeStyle='#17151a';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(-13,-12);g.quadraticCurveTo(-26,-16,-23,-30);const l=Math.sin(q*32)*7;for(const u of[-9,9]){g.moveTo(u,-7);g.lineTo(u+l,2);g.moveTo(u,-7);g.lineTo(u-l,2)}g.stroke();tuft(g,17,-18,1.4,'#ffe14a');g.restore()}
  if(f.t==='shard')for(let i=0;i<16;i++){const a=i*.393,d=14+f.a*95*(.6+(i%3)*.25);g.globalAlpha=Math.max(0,1-f.a);g.save();g.translate(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d*.7+f.a*f.a*30);g.rotate(a+f.a*7);poly(g,[[-6,-3],[7,0],[-3,6]],i%2?'#d5eef5':'#9fc6d6','#fff',.8);g.restore();g.globalAlpha=1}
  if(f.t==='steam')for(let i=0;i<8;i++){g.fillStyle=`rgba(235,245,248,${Math.max(0,.5-f.a*.5)})`;g.beginPath();g.arc(f.x+Math.sin(i*2+f.a*4)*18,f.y-10-f.a*50-i*6,8+f.a*8,0,7);g.fill()}}
 fx=fx.filter(f=>f.a<1.2||f.t==='ball'||f.t==='bolt');
 if(tip){g.font='700 15px "PT Sans",sans-serif';const w=g.measureText('Урон '+tip.s).width+16;g.fillStyle='#fff8e2';g.fillRect(tip.x-w/2,tip.y-11,w,22);g.fillStyle='#8b1f22';g.textAlign='center';g.textBaseline='middle';g.fillText('Урон '+tip.s,tip.x,tip.y+1)}}
function unit(u,p,t){const L=D(u).look,ps=u.hit>.25&&!u.ps?'h':u.ps||(u.wk&&!L.ride?'w'+(Math.floor(t*11+u.j)%4):null),s=ps?poseSprite(u.u,ps):unitSprite(u.u);g.save();g.translate(p[0],p[1]+13);if(u.n<1){g.globalAlpha=Math.max(0,Math.min(1,u.fade*1.6));g.rotate(-u.face*(1-u.fade)*1.45)}const br=ps?0:Math.sin(t*2.1+u.c*1.7+u.r)*.013,b=u===cur&&!ps?Math.abs(Math.sin(t*4))*2.5:0;const sd=performance.now()<stopT?0:1/60;if(u.hit>0){g.translate((u.from||-u.face)*u.hit*u.hit*9*(u.hk||1),0);u.hit-=sd*3}let qq=0;if(u.sq>0){const m=-u.sq,e=1+2.7*m*m*m+1.7*m*m;qq=(1-e)*.17*Math.min(1.4,u.hk||1);u.sq-=sd*5}
 {const z=D(u).base?1.06:.98;g.scale(u.face*z*(1+qq),z*(1+br)*(1-qq))};g.drawImage(s.c,s.x,s.y-b,s.w,s.h);
 if(u.fl>.02){const k=2,w=Math.ceil(s.w*k),h=Math.ceil(s.h*k);inkC=inkC||document.createElement('canvas');if(inkC.width<w)inkC.width=w;if(inkC.height<h)inkC.height=h;const q=inkC.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,inkC.width,inkC.height);q.drawImage(s.c,0,0,w,h);q.globalCompositeOperation='source-in';q.fillStyle='#fff6dc';q.fillRect(0,0,w,h);g.globalAlpha=Math.min(1,u.fl)*(u.n<1?u.fade:1);g.drawImage(inkC,0,0,w,h,s.x,s.y-b,s.w,s.h);u.fl-=sd*5.5}g.restore()}
const STAT={wet:'мокрый',burn:'горит',rust:'защита снижена',bod:'с бодуна',root:'ни с места',ved:'пустые вёдра',f13:'невезение',bers:'в ссоре со всеми',max:'полный урон',shi:'под булавкой',luck:'на счастье',imm:'порча не берёт',skip:'пропустит ход',def:'в защите'};
const stat=u=>{const L=Object.keys(STAT).filter(k=>u[k]).map(k=>STAT[k]+(typeof u[k]==='number'&&['bod','root','ved','f13','max','shi','luck','imm'].includes(k)?` (${u[k]})`:''));return L.length?'Сейчас: '+L.join(', ')+'.':''};
function bar(){if(View.fast||!cv)return;const e=id=>document.getElementById(id);if(!cur)return;const u=info&&info.n>0?info:cur,d=D(u);info=null;e('bi').innerHTML=`<img src="${unitURL(u.u)}" alt=""><div><b>${d.n}, ${u.n}</b><span>Атака ${d.at} · защита ${Math.max(0,d.df-(u.rust||0))} · урон ${d.dm.join('–')} · здоровье ${Math.round(u.hp)}/${d.hp} · скорость ${spd(u)}${d.sh?` · выстрелов ${u.sh}`:''}</span><span>${stat(u)||d.an+': '+d.ad}</span></div>`;
 const hum=side[cur.side].p>=0&&S.players[side[cur.side].p].human&&!auto,h=side[cur.side].h;e('bs').innerHTML=h?`<button id="bbook" class="bk ${cast?'on':''}" ${!hum?'disabled':''}>${cast?'Отменить: '+SPELLS[cast].n:'Книга примет'}</button><span>Связи ${h.mana}${used[cur.side]?', в этом раунде уже колдовали':''}</span>`:'';e('bs').onclick=v=>{if(v.target.closest('button')&&wait)wait({k:'book'})};
 if(cast)say(`${SPELLS[cast].ad} Нажмите на ${SPELLS[cast].tg==='foe'?'врага':'свой отряд'}.`);
 const HU=side.some(q=>q.p>=0&&S.players[q.p].human);e('bw').disabled=auto?false:!hum||cur.wt;e('bw').textContent=auto?'Сразу итог':'Ждать';e('ba').textContent=auto?'Вручную':'Автобой';e('ba').className=auto?'go':'';e('bd').disabled=!hum;e('ba').disabled=!HU;e('bf').disabled=!hum||cur.side!==0||!h;for(const[i,k]of[['bw','wait'],['bd','def'],['ba','auto'],['bf','flee']])e(i).onclick=()=>{if(k==='auto'){if(auto){auto=false;say('Дальше командуете вы.');bar()}else if(wait)wait({k});else{auto=true;bar()}return}if(k==='wait'&&auto){auto='now';return}if(wait)wait({k})};
 e('bq').innerHTML=U.filter(q=>q.n>0&&!q.acted).sort((a,b)=>a.wt-b.wt||(a.wt?spd(a)-spd(b):spd(b)-spd(a))).slice(0,9).map(q=>`<span style="--c:${side[q.side].p>=0?S.players[side[q.side].p].col:'#77706a'}"><img src="${unitURL(q.u)}" alt="${D(q).n}">${q.n}</span>`).join('')}
async function finish(r){const h0=side[0].p>=0&&S.players[side[0].p].human,me=h0?0:1,win=(r==='att')===(me===0)&&r!=='flee';const rows=i=>U.filter(u=>u.side===i&&u.n0>u.n).map(u=>`${D(u).n}: −${u.n0-u.n}`).join('<br>')||'без потерь';Snd(win?'win':'lose');
 await UI.say(r==='flee'?'Еле уехали':win?'Победа!':'Поражение',`<div class="two"><p><b>${UI.esc(nameOf(side[0]))}</b><br>${rows(0)}</p><p><b>${UI.esc(nameOf(side[1]))}</b><br>${rows(1)}</p></div>`)}
return{run,_:{}}})();
