// ПОЛЕ БОЯ В ОБЪЁМЕ: земля, препятствия и настоящие здания, рядом с которыми начался бой. Без картинок бой рисуется по-старому (battle.js).
const fok=()=>G3&&!!(G3F['bt.webp']&&G3F['bt.webp'].im);
const Field={ter:'city',s:null};
const FOBS={city:{bench:['bench','bench2'],tires:['tires','tires2'],kiosk:['kiosk','kiosk2'],bins:['bins','bins2'],bush:['bush','bush']},wood:{bench:['log','log'],tires:['stump','rocks'],kiosk:['hay','hay'],bins:['rocks','stump'],bush:['bush','bush']}};
function fobst(g,k,x,y,n,siege){const m=k==='fence'?'fence'+(siege>1?2:1):FOBS[Field.ter][k][n%2],s=yspr('b_'+(m==='bush'&&SEA==='aut'?'bushA':m));if(!s)return false;const z=k==='fence'?1:.92;g.drawImage(s.c,x+s.x*z,y+s.y*z,s.w*z,s.h*z);return true}
// cv: размер холста, sc/ox/oy: перевод поля 720×560 в холст
function field3(cv,sc,ox,oy,siege,A,B){
 const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const g=c.getContext('2d'),W=SEA==='win',Q=PAL[SEA];
 const h=A.h||B.h||{x:20,y:20},ti=siege?S.towns.filter(t=>t.owner===B.p||B.p<0).sort((a,b)=>Math.hypot(S.objs[a.i].x-h.x,S.objs[a.i].y-h.y)-Math.hypot(S.objs[b.i].x-h.x,S.objs[b.i].y-h.y))[0]:null;
 const wood=ti?ti.i===3:isSouth(h.x|0,h.y|0),riv=!ti&&(CITY==='spb'?nearWat(h.x|0,h.y|0,4):Math.abs(h.y-riverY(h.x))<6);Field.ter=wood?'wood':'city';const r=rngOf((h.x|0)*31+(h.y|0)*7+3);
 const x0=-ox/sc,y0=-oy/sc,x1=(cv.width-ox)/sc,y1=(cv.height-oy)/sc,Z=1.5,B1=1.04,HOR=126;
 const at=(k,px,py,z=Z,w=1,d=1,s=null)=>{s=s||yspr(k);if(s)g.drawImage(s.c,px-(w-d)*16*z+s.x*z,py-(w+d)*16*z+s.y*z,s.w*z,s.h*z)}; // px,py: передний угол по центру основания
 g.setTransform(sc,0,0,sc,ox,oy);
 // земля: клетки под тем же углом, что и дома
 const G=(wood?Q.s:Q.n),T=wood?G:W?['#bcc4cc','#c6cdd4','#b3bcc5']:SEA==='aut'?['#77726c','#7f7a73','#6f6a65']:['#8b857b','#948e83','#837d74'];
 g.fillStyle=T[0];g.fillRect(x0-2,y0-2,x1-x0+4,y1-y0+4);const tl=(px,py,w,d,f)=>{const a=(u,v)=>[px+(u-v)*32*Z,py+(u+v)*16*Z];poly(g,[a(0,0),a(w,0),a(w,d),a(0,d)],f)};
 const R0=Math.floor((y0-60)/(16*Z)),R1=Math.ceil(y1/(16*Z));for(let j=R0;j<=R1;j++)for(let i=Math.floor(x0/(64*Z))-1;i<=x1/(64*Z)+1;i++){const px=(i+(j&1?.5:0))*64*Z,py=j*16*Z,n=Math.sin(px*.011+py*.02)+Math.cos(py*.017-px*.006)+(r()-.5)*.7,f=T[n>.5?0:n>-.6?1:2];if(wood)tl(px,py-.5,1.03,1.03,f);else for(const[u,v]of[[0,0],[.5,0],[0,.5],[.5,.5]]){const q=shade(f,(r()-.5)*.07);tl(px+(u-v)*32*Z,py+(u+v)*16*Z,siege&&px>470?.485:.502,siege&&px>470?.485:.502,q)}}
 const dot=(n,f)=>{for(let i=0;i<n;i++)f(x0+r()*(x1-x0),y0+r()*(y1-y0))},K=(x1-x0)*(y1-y0)/400000;
 if(wood){ // поляна: вытоптанная земля, трава, цветы
  g.save();g.translate(360,350);g.scale(1,.62);const q=g.createRadialGradient(0,0,60,0,0,430);q.addColorStop(0,Q.dt[1]);q.addColorStop(.55,Q.dt[1]);q.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=W?.5:.62;g.fillStyle=q;g.beginPath();g.arc(0,0,430,0,7);g.fill();g.restore();
  dot(900*K,(x,y)=>{g.fillStyle=Q.lit[r()*4|0];g.fillRect(x,y,2+r()*3,1.6)});
  if(!W)dot(1500*K,(x,y)=>{g.strokeStyle=r()<.5?'rgba(40,58,18,.4)':'rgba(226,232,150,.35)';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*4,y-4-r()*5);g.moveTo(x+2,y);g.lineTo(x+3+r()*2,y-3-r()*4);g.stroke()});
  if(SEA==='spr'||SEA==='sum')dot(130*K,(x,y)=>{const f=['#ffffff','#ffd84a','#ec86aa','#b58ae0'][r()*4|0];for(let i=0;i<5;i++){g.fillStyle=f;g.beginPath();g.arc(x+Math.cos(i*1.26)*2,y+Math.sin(i*1.26)*1.5,1.3,0,7);g.fill()}g.fillStyle='#e8a020';g.fillRect(x-.8,y-.8,1.6,1.6)})}
 else{ // асфальт: трещины, люки, лужа, классики
  dot(420*K,(x,y)=>{g.fillStyle=r()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.09)';g.fillRect(x,y,2+r()*5,1.4)});
  if(!W)dot(12*K,(x,y)=>{g.strokeStyle='rgba(30,26,24,.4)';g.lineWidth=1.1;g.beginPath();g.moveTo(x,y);for(let i=0;i<6;i++){x+=(r()-.3)*22;y+=(r()-.5)*12;g.lineTo(x,y)}g.stroke()});
  for(const[x,y]of[[250,470],[600,205]]){g.fillStyle='rgba(20,18,18,.45)';g.beginPath();g.ellipse(x+1,y+2,19,9.6,0,0,7);g.fill();g.fillStyle=W?'#7d8790':'#5c5856';g.beginPath();g.ellipse(x,y,18,9,0,0,7);g.fill();g.strokeStyle='rgba(20,18,18,.5)';g.lineWidth=1.2;for(const k of[14,9,4]){g.beginPath();g.ellipse(x,y,k,k/2,0,0,7);g.stroke()}}
  if(!siege){g.strokeStyle=W?'rgba(255,255,255,.45)':'rgba(245,240,225,.55)';g.lineWidth=2;const a=(u,v)=>[190+(u-v)*22,250+(u+v)*11];for(const[u,v]of[[0,0],[1,0],[2,-.5],[2,.5],[3,0],[4,-.5],[4,.5],[5,0]]){g.beginPath();[a(u,v),a(u+1,v),a(u+1,v+1),a(u,v+1)].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.stroke()}}
  if(SEA==='aut'||SEA==='spr'){g.fillStyle='rgba(120,150,175,.5)';for(const[x,y,k]of[[520,440,1],[120,420,.6]]){g.beginPath();g.ellipse(x,y,64*k,20*k,-.05,0,7);g.ellipse(x+34*k,y+9*k,40*k,14*k,.1,0,7);g.fill()}g.fillStyle='rgba(235,245,250,.35)';g.beginPath();g.ellipse(505,434,30,5,-.05,0,7);g.fill()}}
 if(SEA==='aut')dot(190*K,(x,y)=>{g.fillStyle=['#c98f1c','#b5532c','#dba62a','#8f5a1c'][r()*4|0];g.beginPath();g.ellipse(x,y,3.2,1.8,r()*3,0,7);g.fill()});
 if(W)dot(70*K,(x,y)=>{g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(x,y,14+r()*34,4+r()*8,-.05,0,7);g.fill()});
 g.save();g.globalAlpha=W?.35:.75;g.scale(.6,.6);g.fillStyle=g.createPattern(noise(),'repeat');g.fillRect(x0/.6,y0/.6,(x1-x0)/.6,(y1-y0)/.6);g.restore();
 // задний план
 const lawn=(px,py,w,d,z)=>{const s=(e,f)=>{const a=(u,v)=>[px-(w-d)*16*z+(u-v)*32*z,py-(w+d)*16*z+(u+v)*16*z];poly(g,[a(-e,-e),a(w+e,-e),a(w+e,d+e),a(-e,d+e)],f)};if(!wood)s(.52,W?'#e9eef3':'#c6bfaf');s(.44,(wood?Q.s:Q.n)[1])};
 const gen=wood?i=>({k:`oizba${i%8}2x2`,w:2,d:2}):i=>({k:`ohr${i%5}5x2`,w:5,d:2}),TR=wood?['spruce','birch','pine','spruce']:['birch','maple','birch','spruce'];const tree=(px,py,z=Z)=>at(`p${TR[r()*4|0]}${r()*4|0}`,px,py,z);
 const haze=(y,a)=>{const q=g.createLinearGradient(0,y-150,0,y+30);const s=Q.sky[1];g.globalAlpha=a;q.addColorStop(0,s);q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x0-2,y0-2,x1-x0+4,y+32-y0);g.globalAlpha=1};
 g.fillStyle=(wood?Q.s:Q.n)[1];g.fillRect(x0-2,y0-2,x1-x0+4,HOR-36-y0);
 let n=r()*5|0;for(let row=Math.max(1,Math.ceil((HOR-y0)/74)+1);row>=1;row--){const y=HOR-8-row*74,st=wood?125:225;for(let x=x0-200+(row%2)*st/2;x<x1+250;x+=st){const o=gen(n++),yy=y+(r()-.5)*16;lawn(x,yy,o.w,o.d,.94);at(o.k,x,yy,.94,o.w,o.d)}for(let x=x0-40;x<x1+40;x+=wood?40:70)tree(x+r()*30,y+16+r()*14,.95);haze(y+60,.3)}
 if(riv){const y=HOR-86,b=(a,q,f)=>{g.fillStyle=f;g.fillRect(x0-2,y+a,x1-x0+4,q)};b(-8,92,Q.bk[0]);b(-4,84,Q.bk[1]);b(1,74,Q.wt[0]);b(5,66,Q.wt[1]);b(16,40,Q.wt[2]);g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=1.2;for(let i=0;i<70;i++){const x=x0+r()*(x1-x0),yy=y+8+r()*58;g.beginPath();g.moveTo(x,yy);g.lineTo(x+8+r()*16,yy);g.stroke()}at('oship04x1',520,y+66,1.5,4,1)}
 // настоящие соседи этого места, слева направо как на карте
 const L=S.objs.map((o,i)=>({o,i,q:Math.hypot(o.x+o.w/2-h.x,o.y+o.d/2-h.y)})).filter(z=>z.o.w*z.o.d>=(riv?2:4)&&z.o.k!=='ship'&&z.q<13&&(!ti||z.i!==ti.i)).sort((a,b)=>a.q-b.q);
 const row=[],wid=o=>(o.w+o.d)*32*B1*.8;let sum=0;for(const{o,i}of L){if(sum+wid(o)>(ti?440:riv?300:760))continue;sum+=wid(o);row.push(i===TEREM?{...o,k:placeK()}:o)}
 row.sort((a,b)=>(a.x+a.w/2-a.y-a.d/2)-(b.x+b.w/2-b.y-b.d/2));const items=[];let cx=ti?215-sum/2:riv?170-sum/2:360-sum/2;const left=cx;for(const o of row){const w=wid(o);items.push({px:cx+w/2,py:HOR-2+(row.indexOf(o)%2)*-10,o,w:o.w,d:o.d,s:objSprite(o)});cx+=w}
 if(ti){const o=S.objs[ti.i];items.push({px:575,py:HOR+2,o,w:o.w,d:o.d,s:objSprite(o),z:1.2});cx=Math.max(cx,575+130)}
 if(!riv){const st=wood?118:205;for(let x=left-st*.55;x>x0-250;x-=st){const o=gen(n++);items.push({px:x,py:HOR-8,...o})}for(let x=cx+st*.55;x<x1+250;x+=st){const o=gen(n++);items.push({px:x,py:HOR-8,...o})}}
 for(let x=x0-80;x<x1+160;x+=126)lawn(x,HOR+3,2,2,.98);
 for(const q of items)lawn(q.px,q.py,q.w,q.d,q.z||B1);for(const q of items)at(q.k,q.px,q.py,q.z||B1,q.w,q.d,q.s);
 const gap=items.map(q=>q.px).sort((a,b)=>a-b);for(let i=1;i<gap.length;i++)tree((gap[i-1]+gap[i])/2+(r()-.5)*16,HOR+2+r()*5,1.02);if(riv)for(let x=x0;x<x1;x+=74)if(x<left||x>cx)tree(x+r()*30,HOR+2+r()*8,1.1);
 haze(HOR-30,.16);
 // края поля: деревья, машины, лавочки
 const E=[];for(let y=178;y<y1+70;y+=wood?50:74)for(const s of[-1,1])for(let k=0;k<9;k++){const x=s<0?-62-k*96-r()*34:782+k*96+r()*34;if(x<x0-60||x>x1+60)continue;E.push([x,y+r()*30+(k%2)*24,r(),k])}
 for(let y=664;y<y1+70;y+=58)for(let x=-10;x<740;x+=92)E.push([x+r()*50,y+r()*26,r(),1]);
 if(ti&&yok(ti.i)){let y=250;for(let m=1;m<6;m++){const v=ti.b['dw'+m];if(v&&y<y1+40){E.push([850,y,0,0,`y${ti.i}${m}${v>1?2:1}`,m>4?3:2]);y+=150}}for(let i=E.length-1;i>=0;i--){const q=E[i];if(!q[4]&&q[0]>735&&q[0]<980&&E.some(z=>z[4]&&Math.abs(z[1]-40-q[1])<80))E.splice(i,1)}}
 E.sort((a,b)=>a[1]-b[1]);if(!wood)for(const q of E)if(!q[4]&&q[2]<.62)lawn(q[0],q[1],1,1,Z*1.1);
 for(const[x,y,q,k,b,w]of E){if(b)at(b,x,y,1.35,w,2);else if(wood||q<.62)q>.9?at('b_'+(q>.95?'rocks':'log'),x,y,1,0,0):tree(x,y,Z+.1);else if(q<.74){const s=yspr('c##f4f3ee'+(q<.68?0:8));if(s)at('',x,y,1.35,0,0,s)}else at(q<.8?'b_bench':q<.86?'b_bins':q<.92?'b_bush':'b_tires',x,y,1,0,0)}
 return c}
