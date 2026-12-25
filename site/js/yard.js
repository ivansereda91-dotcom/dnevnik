// ДВОР РАЙОНА В ОБЪЁМЕ: земля, соседние дома и постройки, снятые с 3D-моделей. Если картинок нет, двор рисуется по-старому (ui.js).
const YB={}; // готовая земля двора: район + время года
const yfiles=i=>[...new Set(Object.keys(G3M).filter(k=>(k.startsWith('y_')||k.startsWith('y'+i))&&(SEA==='win')===k.endsWith('_w')).map(k=>G3M[k][0]))];
const yok=i=>{const L=yfiles(i);return G3&&L.length>1&&[...L,...g3set()].every(f=>G3F[f]&&G3F[f].im)};
const yload=i=>Promise.all([...yfiles(i),...g3set()].map(g3file));
const yspr=k=>{const q=SPR[k];if(q&&q.g3)return q;const z=g3sprite(k);return z&&!z.wait?z:null};
const yput=(g,k,x,y)=>{const s=yspr(k);if(s){const p=iso(x,y);g.drawImage(s.c,p[0]+s.x,p[1]+s.y,s.w,s.h)}return s};
function yground(i,K,X0,Y0){const key=i+SEA;if(YB[key])return YB[key];for(const k in YB)delete YB[k];
 const c=document.createElement('canvas');c.width=1560;c.height=980;const g=c.getContext('2d'),r=rngOf(i*7+5),Q=PAL[SEA],W=SEA==='win',vil=i===3;
 const sq=(x,y,w,d,f)=>poly(g,[iso(x,y),iso(x+w,y),iso(x+w,y+d),iso(x,y+d)],f),pat=()=>{const p=g.createPattern(noise(),'repeat');return p};
 g.fillStyle=(vil?Q.s:Q.n)[0];g.fillRect(0,0,1560,980);g.setTransform(K,0,0,K,X0,Y0);
 for(let y=-13;y<18;y++)for(let x=-10;x<24;x++){const n=Math.sin(x*.7+y*.4)+Math.cos(y*.6-x*.3)+(r()-.5)*.8;sq(x-.02,y-.02,1.04,1.04,(vil?Q.s:Q.n)[n>.5?0:n>-.6?1:2])}
 for(let q=0;q<2600;q++){const p=iso(-10+r()*34,-13+r()*31),z=r();g.fillStyle=Q.lit[z<.34?0:z<.5?1:z<.75?2:3];g.fillRect(p[0],p[1],1.4+r()*1.6,1)}
 if(!W)for(let q=0;q<2200;q++){const p=iso(-10+r()*34,-13+r()*31);g.strokeStyle=r()<.5?'rgba(40,58,18,.34)':'rgba(226,232,150,.3)';g.lineWidth=.7;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[0]+(r()-.5)*2.4,p[1]-2-r()*2.4);g.stroke()}
 // улицы вокруг двора
 const street=(x,y,w,d,al)=>{sq(x-.18,y-.18,w+.36,d+.36,Q.cb||'#b8b2a6');sq(x,y,w,d,Q.rd||'#5f5c5a');g.fillStyle=W?'rgba(240,244,248,.85)':'rgba(240,236,222,.8)';for(let q=.4;q<(al?w:d);q+=1.3)al?sq(x+q,y+d/2-.035,.65,.07,g.fillStyle):sq(x+w/2-.035,y+q,.07,.65,g.fillStyle)};
 if(vil){sq(-12,10.5,40,1.3,Q.dt[0]);sq(-12,10.6,40,1.1,Q.dt[1]);sq(16,-14,1.2,40,Q.dt[0]);sq(16.1,-14,1,40,Q.dt[1])}else{street(16,-14,1.5,40,0);street(-12,10.5,40,1.5,1);for(let q=0;q<5;q++)sq(7.7+q*.32,10.55,.18,1.4,W?'#eef2f5':'#ece8dc')}
 if(i===5){const p=(y,h,c)=>sq(-14,y,42,h,c);p(-5.6,3.6,Q.bk[0]);p(-5.5,3.3,Q.bk[1]);p(-5.4,3,Q.wt[0]);p(-5.2,2.6,Q.wt[1]);p(-4.6,1.4,Q.wt[2]);g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=.8;for(let q=0;q<60;q++){const a=iso(-10+r()*30,-5.1+r()*2.4);g.beginPath();g.moveTo(a[0]-4,a[1]-2);g.lineTo(a[0]+4,a[1]+2);g.stroke()}}
 // сам двор
 const yd=vil?[Q.dt[0],Q.dt[1]]:W?['#c9d0d7','#dbe1e7']:['#8f8878','#a59d8b'];sq(-.42,-.42,15.24,10.34,shade(yd[0],-.18));sq(-.34,-.34,15.08,10.18,yd[0]);
 for(let y=0;y<20;y++)for(let x=0;x<30;x++){const n=(r()-.5)*.09;sq(-.3+x*.5,-.3+y*.5,vil?.52:.475,vil?.52:.475,shade(yd[1],n))}
 const road=(x,y,w,d)=>{sq(x-.07,y-.07,w+.14,d+.14,W?'#eef2f6':'#c2bcae');sq(x,y,w,d,vil?Q.dt[0]:W?'#8d9298':'#625f5d')};if(!vil||1){road(-.3,3.12,15,.72);road(-.3,6.18,15,.72);road(7.72,6.2,1.4,4.2);road(2.42,3.2,.6,3.4);sq(-.3,3.12,15,.72,vil?Q.dt[0]:W?'#8d9298':'#625f5d');sq(-.3,6.18,15,.72,vil?Q.dt[0]:W?'#8d9298':'#625f5d')}
 for(const k in SLOT){if(k==='mayak'&&i!==5)continue;const s=SLOT[k];sq(s[0]-.06,s[1]-.06,s[2]+.12,s[3]+.12,W?'#e9eef3':'#bdb6a6');sq(s[0],s[1],s[2],s[3],W?'#d5dce3':shade('#a8a08e',(r()-.5)*.08))}
 // газоны под деревья
 for(const[x,y,w,d]of[[-.2,-.2,1.05,3.1],[3.1,-.2,.8,3.1],[8.15,-.2,.88,3.1],[i===5?13.98:12.4,-.2,i===5?.7:2.25,3.1],[-.2,7.05,1.65,2.4],[3.75,7.05,1.5,2.4],[9.4,4.05,1.85,1.95]]){sq(x-.05,y-.05,w+.1,d+.1,W?'#f3f6f9':'#cfc8b8');sq(x,y,w,d,(vil?Q.s:Q.n)[1]);for(let q=0;q<w*d*16;q++){const p=iso(x+r()*w,y+r()*d);g.fillStyle=Q.lit[r()*4|0];g.fillRect(p[0],p[1],1.6,1)}}
 g.save();g.globalAlpha=W?.35:.8;g.scale(.5,.5);g.fillStyle=pat();g.fillRect(-900,-300,2200,1300);g.restore();
 // соседи: дома, избы, деревья, машины
 const D=[],P=(k,x,y,w=1,d=1)=>D.push({k,x,y,z:x+y+(w+d)/2});
 if(vil){[[0,-2.8,1],[3,-3.2,4],[6,-2.8,6],[9,-3.1,2],[12,-2.9,7],[-3,.2,3],[-3.1,3.6,5],[-3,7,0],[-6,2,4],[-6,5.6,1],[4.5,-6.6,3],[8,-6.4,0],[1.5,-6.2,7]].forEach(q=>P(`oizba${q[2]}2x2`,q[0],q[1],2,2))}
 else{const H=i===5?[]:[[-1,-3.6,0],[5.4,-3.6,2],[11.2,-3.6,1],[2.2,-7.4,3],[8.4,-7.4,4]];H.push([-6.8,-.4,3],[-6.8,3.4,1],[-6.8,7.2,4],[-12.2,1.6,2],[-12.2,5.4,0]);H.forEach(q=>P(`ohr${q[2]}5x2`,q[0],q[1],5,2));if(i===5)P('oship04x1',4,-4.6,4,1)}
 const T=i===5?['birch','birch','maple']:vil?['spruce','birch','pine']:['birch','maple','spruce'];
 for(let q=0;q<46;q++){let x,y;if(q<18){x=-1.2+r()*17;y=-1.5-(q%3)*(i===5?.12:4)+r()*.4}else if(q<30){x=-1.5-(q%2)*5.6+r()*.3;y=-1+r()*12}else if(q<38){x=18+r()*.5;y=(q-30)*1.3-.4}else{x=(q-38)*2.3-1.5;y=12.6+r()*.8}if(i===5&&y<-2.1&&y>-5.8)continue;P(`p${T[r()*3|0]}${q%4}`,x,y)}
 D.sort((a,b)=>a.z-b.z);for(const q of D)yput(g,q.k,q.x,q.y);
 for(const[x,y,a]of[[2.2,10.62,0],[12,11.3,8]]){if(vil)break;const s=yspr('c##f4f3ee'+a);if(s){const p=iso(x,y+.35);g.drawImage(s.c,p[0]+s.x,p[1]+s.y,s.w,s.h)}}
 // дымка вдали
 g.setTransform(1,0,0,1,0,0);const h=g.createLinearGradient(0,0,0,360);const sk=PAL[SEA].sky[1];g.globalAlpha=.62;h.addColorStop(0,sk);h.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=h;g.fillRect(0,0,1560,360);g.globalAlpha=1;
 return YB[key]=c}
function yard3(g,t,sel,has,K,X0,Y0){
 g.setTransform(1,0,0,1,0,0);g.drawImage(yground(t.i,K,X0,Y0),0,0);g.setTransform(K,0,0,K,X0,Y0);const it=[],tags=[],stars=[];
 for(const k in SLOT)if(k!=='mayak'||t.i===5)it.push({k,q:SLOT[k]});
 const tr=t.i===3?['spruce','birch','pine']:['birch','maple','birch'],L=[[0,-.1,.1],[1,-.15,1.7],[2,3,.2],[0,3.05,1.7],[1,8.1,.1],[2,8.1,1.6],[0,-.1,7.1],[1,3.7,8.3],[0,9.5,4.1],[1,10.2,4.9]];if(t.i!==5)L.push([1,12.5,.1],[0,13.4,.8],[2,12.7,1.8]);L.forEach(([a,x,y],i)=>it.push({p:`p${tr[a]}${i%4}`,q:[x,y,1,1]}));
 it.push({p:'pswing0',q:[4.1,7.2,1,1]},{p:'psand0',q:[.3,8.2,1,1]},{p:'plamp0',q:[2.2,5.6,1,1]},{p:'plamp0',q:[6.2,5.3,.8,.8]},{p:'plamp0',q:[11,8.6,1,1]});
 it.sort((a,b)=>(a.q[0]+a.q[2]/2+a.q[1]+a.q[3]/2)-(b.q[0]+b.q[2]/2+b.q[1]+b.q[3]/2));
 const mark=(q,f)=>poly(g,[iso(q[0]-.08,q[1]-.08),iso(q[0]+q[2]+.08,q[1]-.08),iso(q[0]+q[2]+.08,q[1]+q[3]+.08),iso(q[0]-.08,q[1]+q[3]+.08)],f,'#ffe07a',2);
 if(sel)mark(SLOT[sel],'rgba(255,224,120,.55)');
 for(const{k,q,p}of it){if(p){yput(g,p,q[0],q[1]);continue}const c=iso(q[0]+q[2]/2,q[1]+q[3]/2);
  if(!has(k)){yput(g,k==='mayak'?'y_padm':q[2]>2?'y_pad3':'y_pad2',q[0],q[1]);tags.push([c[0],c[1],k]);continue}
  const up=k==='hall'?!!t.b.hall3:t.b[k]>1,s=yput(g,k==='town'?`otown${t.i}04x3`:k==='mayak'?'omayak':k.startsWith('dw')?`y${t.i}${k[2]}${up?2:1}`:`y_${k}${up?2:1}`,q[0],q[1]);if(up&&s){const o=iso(q[0],q[1]);stars.push([c[0],o[1]+s.y-3])}}
 if(t.b.fence){const l=t.b.fence>1?2:1;for(let i=0;i<10;i++)yput(g,'y_fr'+l,14.5,i-.4);for(let i=0;i<15;i++)if(i!==8&&i!==7)yput(g,'y_fl'+l,i-.35+(i>8?-.05:0),9.6)}
 else if(sel==='fence'){g.setLineDash([9,6]);g.lineWidth=3;g.strokeStyle='#ffe07a';g.beginPath();[[-.3,9.7],[14.62,9.7],[14.62,-.3]].forEach((q,i)=>i?g.lineTo(...iso(...q)):g.moveTo(...iso(...q)));g.stroke();g.setLineDash([])}
 g.textAlign='center';g.textBaseline='middle';const m=g.canvas.clientWidth<520?1.55:1;g.font=`500 ${11*m}px `+SIGNF.osw;
 for(const[x,y,k]of tags){const on=sel===k;g.fillStyle='rgba(40,24,14,.45)';g.beginPath();g.arc(x+1,y-4,10.5,0,7);g.fill();g.fillStyle=on?'#fff0b0':'#ffd23a';g.beginPath();g.arc(x,y-5.5,10,0,7);g.fill();g.strokeStyle='#5a3510';g.lineWidth=1.2;g.stroke();g.lineWidth=2.6;g.beginPath();g.moveTo(x-5,y-5.5);g.lineTo(x+5,y-5.5);g.moveTo(x,y-10.5);g.lineTo(x,y-.5);g.stroke();
  const n=k==='hall'?'Касса':dwInfo(t,k).n;g.lineWidth=3.4;g.lineJoin='round';g.strokeStyle='rgba(50,30,18,.9)';g.strokeText(n,x,y+7+6*m);g.fillStyle='#ffefc0';g.fillText(n,x,y+7+6*m)}
 for(const q of stars)gstar(g,q[0],q[1],8);g.setTransform(1,0,0,1,0,0)}
