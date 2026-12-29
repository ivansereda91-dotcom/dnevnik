// МИР: карта, состояние, перемещение, посещения, дипломатия, боты.
let N=96; const idx=(x,y)=>y*N+x, inb=(x,y)=>x>=0&&y>=0&&x<N&&y<N;
const PAINT=[['#c22f2b','Рубин'],['#f1efe6','Белая'],['#2f6fc4','Синяя'],['#3f8f4a','Зелёная'],['#e8b820','Жёлтая'],['#8a4fae','Сиреневая'],['#e2752a','Оранжевая'],['#2b2b30','Чёрная'],['#4bb3b8','Бирюза'],['#ec6aa8','Розовая']];
const PDEF=[2,0,4,3,5,8,9,6];
let S=null; // состояние партии, чистый JSON: его же можно будет гонять по сети
// ---------- размеры карты: L как есть, XL и XXL раздвигают её полосами новых кварталов и деревень ----------
// полоса [с какой клетки, ширина]: всё, что правее или ниже, отъезжает
const SIZES={L:{x:[],y:[],n:'L',ad:'Обычная карта: 96 на 96 клеток.'},
 XL:{x:[[19,18],[58,18]],y:[[17,24],[63,12]],n:'XL',ad:'Почти вдвое больше: 132 на 132 клетки. Новые кварталы, деревни, озёра и мосты.'},
 XXL:{x:[[19,18],[49,18],[68,18],[86,18]],y:[[17,24],[51,12],[63,12],[75,24]],n:'XXL',ad:'Втрое больше обычной: 168 на 168 клеток. Соседи далеко, партия будет долгой.'}};
let MSZ='L',MX=[],MY=[],MRY=0,XP=[];
const mpf=(B,v)=>{let a=0;for(const[c,w]of B)if(v>=c)a+=w;return v+a},unm=(B,v)=>{let a=0;for(const[c,w]of B){const s=c+a;if(v<s)break;if(v<s+w)return[c,(v-s)/w];a+=w}return[v-a,0]};
let CITY='msk'; // город: msk или spb (city.js)
const fx=v=>CITY==='spb'?Math.round(v*N/96):mpf(MX,v),fy=v=>CITY==='spb'?Math.round(v*N/96):mpf(MY,v),ux=v=>CITY==='spb'?v*96/N:unm(MX,v)[0],uy=v=>CITY==='spb'?v*96/N:unm(MY,v)[0],KM=()=>N*N/9216;
const iB1=(B,v)=>{let a=0;for(const[c,w]of B){if(v>=c+a&&v<c+a+w)return true;a+=w}return false},iB=(x,y)=>iB1(MX,x)||iB1(MY,y); // клетка на новой земле
const riverY=x=>{const[u,t]=unm(MX,x);return 32+MRY+1.1*Math.sin(u*.28)+.5*Math.sin(u*.6+1)+(t?1.1*Math.sin(t*6.2832):0)}, RW=1.35;
let LAKES=[[43,20,2.4,2],[11,43.6,3.1,1.9],[34.5,43.6,2.8,1.8],[40.5,56,3.6,2.6],[62.5,55,2.9,2.3],[52.5,44,3,1.9],[90,20,2.5,1.8],[77,44.2,3.2,2.2],[88,56,3.2,2.8],[64,68,3.6,2.5],[39,80,3.8,2.8],[77.8,81,3.4,2.2],[23.5,82,2.5,1.6]];
let ROADS=[[1,8,94,8,0],[1,16,94,16,0],[1,24,94,24,0],[9,1,9,28,0],[18,3,18,92,0],[30,1,30,28,0],[39,3,39,38,0],[48,1,48,28,0],[57,1,57,38,0],[2,50,20,50,0],[9,51,9,90,0],[2,62,20,62,0],
 [67,1,67,28,0],[76,1,76,38,0],[85,3,85,28,0],[2,74,31,74,0],[2,86,31,86,0],[30,63,30,92,0],
 [3,38,92,38,1],[21,50,92,50,1],[21,62,92,62,1],[32,74,92,74,1],[32,86,92,86,1],[46,39,46,90,1],[57,39,57,90,1],[70,39,70,90,1],[83,39,83,90,1],[9,29,9,37,2],[11,39,11,49,2],[40,19,47,19,2],[40,51,40,61,2]]; // 0 асфальт, 1 грунт, 2 тропа с деревянным мостом
let BRIDGES=[18,39,57,76]; // асфальтовые мосты через реку
let FERRY=[{x:31,n:30,s:35,a:31.1,b:33.9},{x:34,n:41,s:46,a:42.1,b:44.5},{x:62,n:51,s:59,a:52.9,b:56.5}]; // переправы: клетка на северном и южном берегу
let BLD=[
 ['town',12,76,4,3,'f',{dd:0}],['town',3,3,4,3,'f',{dd:1}],['town',75,66,4,3,'f',{dd:2}],['town',50,78,4,3,'r',{dd:3}],['town',87,3,4,3,'f',{dd:4}],['town',79,25,4,3,'f',{dd:5}],['town',22,18,4,3,'f',{dd:6}],['town',41,3,4,3,'f',{dd:7}],
 ['hr',20,3,5,2,0,{v:1}],['hr',3,10,5,2,0,{v:0}],['hr',3,13,4,2,0,{v:3}],['hr',11,13,5,2,0,{v:2}],['hr',11,18,5,2,0,{v:3}],['hr',32,18,5,2,0,{v:0}],['hr',3,26,5,2,0,{v:2}],['hr',11,26,5,2,0,{v:4}],
 ['garage',32,2,5,1,0,{v:0}],['garage',32,4,5,1,0,{v:2}],['garage',12,2,2,1,0,{v:1}],
 ['izba',15,40,2,2,0,{v:0}],['izba',19,40,2,2,0,{v:1}],['izba',29,40,2,2,0,{v:2}],['izba',22,35,2,2,0,{v:3}],['izba',26,35,2,2,0,{v:0}],['izba',13,35,2,2,0,{v:2}],
 ['scrap',11,4,3,2,'f'],['scrap',42,41,3,2,'f'],['factory',15,2,2,4,'f'],['azs',33,6,2,1,'f'],['school',26,3,3,3,'f'],
 ['banya',11,10,3,2,'f'],['stekl',15,10,2,2,'f'],['kino',20,10,4,3,'f'],['univer',25,10,4,3,'f'],['rynok',32,10,4,3,'f'],['auto',41,10,3,2,'f'],
 ['bulka',11,21,2,2,'f'],['gastro',14,21,3,2,'f'],['apt',20,21,2,2,'f'],['lib',32,21,3,2,'f'],['exch',36,21,1,1,'f'],
 ['hoz',20,26,3,2,'f'],['video',25,26,2,2,'f'],['brick',33,26,3,2,'f'],['saw',42,13,3,2,'f'],['saw',5,35,3,2,'f'],['brick',33,35,3,2,'f'],
 ['kiosk',7,6,1,1,'f'],['kiosk',7,21,1,1,'f'],['kiosk',27,21,1,1,'f'],['kiosk',45,6,1,1,'f'],['kiosk',30,36,1,1,'f'],['kiosk',37,13,1,1,'f'],
 ['kvas',12,15,1,1,'f'],['kvas',28,25,1,1,'f'],['kvas',36,15,1,1,'f'],['milk',8,22,1,1,'f'],['milk',21,36,1,1,'f'],['milk',19,14,1,1,'f'],['stalls',11,36,2,1,'f'],['stalls',36,26,2,2,'f'],['ship',79,30,4,1,0,{v:0}],['izba',8,40,2,2,0,{v:5}],['izba',16,43,2,2,0,{v:3}],['izba',19,43,2,2,0,{v:4}],['izba',29,43,2,2,0,{v:6}],['izba',36,35,2,2,0,{v:1}],['izba',12,40,2,2,0,{v:7}],['fish',38,40,2,2,'f'],['hut',42,35,2,2,'f'],['spring',2,41,1,1,'f'],['dacha',5,40,2,2,'f'],
 ['hosp',36,10,3,2,'f'],['gai',17,28,1,1,'r'],['gai',38,27,1,1,'r'],['gai',23,15,1,1,'f'],['gai',8,13,1,1,'r'],['gai',25,37,1,1,'f'],
 ['ferry',30,30,1,1,'r',{dd:0}],['ferry',30,35,1,1,'r',{dd:0}],['ferry',33,41,1,1,'r',{dd:1}],['ferry',33,46,1,1,'r',{dd:1}],['pivo',27,18,3,2,'f'],
 // восток
 ['hr',41,27,5,2,0,{v:0}],['garage',41,26,5,1,0,{v:1}],['hr',50,3,5,2,0,{v:3}],['kiosk',50,6,1,1,'f'],['garage',53,6,3,1,0,{v:2}],['hosp',50,10,3,2,'f'],['hr',50,13,5,2,0,{v:1}],['riga',50,18,4,3,'f'],['bulka',54,21,2,2,'f'],['hr',50,25,5,2,0,{v:2}],['azs',51,28,2,1,'f'],
 ['hr',59,10,5,2,0,{v:4}],['scrap',60,13,3,2,'f'],['hr',59,18,5,2,0,{v:0}],['stekl',60,21,2,2,'f'],['kiosk',64,21,1,1,'f'],['kiosk',65,6,1,1,'f'],['kvas',54,15,1,1,'f'],['gai',56,28,1,1,'r'],
 // юго-запад: новые дома у Чертанова
 ['hr',3,18,5,2,0,{v:1}],['hr',10,52,5,2,0,{v:0}],['hr',10,55,5,2,0,{v:4}],['hr',3,58,5,2,0,{v:2}],['hr',11,59,4,2,0,{v:1}],['bulka',15,57,2,2,'f'],['kiosk',7,56,1,1,'f'],['saw',12,63,3,2,'r'],['banya',3,63,3,2,'r'],['milk',8,53,1,1,'f'],['gai',17,46,1,1,'r'],
 // юг: Бутово и деревни
 ['izba',23,40,2,2,0,{v:5}],['izba',26,40,2,2,0,{v:3}],['izba',20,52,2,2,0,{v:6}],['izba',24,52,2,2,0,{v:0}],['izba',28,52,2,2,0,{v:4}],['izba',30,56,2,2,0,{v:2}],['izba',20,58,2,2,0,{v:7}],['izba',29,60,2,2,0,{v:1}],['kiosk',29,58,1,1,'f'],['dacha',33,52,2,2,'f'],['stalls',26,55,2,1,'f'],['fish',34,56,2,2,'f'],['spring',44,60,1,1,'f'],['gai',30,49,1,1,'f'],['kvas',28,61,1,1,'f'],
 // юго-восток
 ['brick',50,35,3,2,'f'],['izba',54,35,2,2,0,{v:1}],['izba',59,35,2,2,0,{v:3}],['izba',62,35,2,2,0,{v:6}],['hut',60,41,2,2,'f'],['spring',48,41,1,1,'f'],['dacha',62,45,2,2,'f'],['izba',50,46,2,2,0,{v:2}],['factory',59,45,2,4,'f'],['saw',53,58,3,2,'f'],['exch',48,44,1,1,'f'],['stalls',53,51,2,1,'f'],['izba',48,58,2,2,0,{v:5}],['ferry',61,51,1,1,'r',{dd:2}],['ferry',61,59,1,1,'r',{dd:2}],
 ['gad',44,10,2,2,'f'],['gad',12,46,2,2,'f'],['gad',24,64,2,2,'r'],['gad',64,12,2,2,'f'],
 // ===== большая карта: север и северо-восток =====
 ['hr',3,52,5,2,0,{v:3}],['rynok',50,53,4,3,'f'],['dacha',23,57,2,2,'f'],['hr',60,3,5,2,0,{v:1}],['hr',60,25,5,2,0,{v:4}],
 ['hr',68,3,5,2,0,{v:2}],['kiosk',73,6,1,1,'f'],['garage',68,6,3,1,0,{v:1}],['factory',78,2,2,4,'f'],['azs',81,6,2,1,'f'],['hr',80,3,5,2,0,{v:0}],['kiosk',92,6,1,1,'f'],['hosp',92,2,3,2,'f'],
 ['kino',68,10,4,3,'f'],['apt',73,10,2,2,'f'],['banya',73,13,3,2,'f'],['school',78,10,3,3,'f'],['gastro',82,10,3,2,'f'],['hr',81,13,4,2,0,{v:3}],['hr',86,10,5,2,0,{v:1}],['hr',86,13,5,2,0,{v:4}],['stekl',92,10,2,2,'f'],['auto',92,13,3,2,'f'],
 ['video',68,18,2,2,'f'],['lib',71,18,3,2,'f'],['hr',68,21,5,2,0,{v:0}],['scrap',78,18,3,2,'f'],['gad',82,18,2,2,'f'],['bulka',78,21,2,2,'f'],['exch',82,21,1,1,'f'],['kvas',86,23,1,1,'f'],
 ['brick',68,25,3,2,'f'],['hr',72,25,4,2,0,{v:2}],['hoz',86,25,3,2,'f'],['saw',90,25,3,2,'f'],['gai',75,28,1,1,'r'],['gai',66,10,1,1,'r'],['gai',84,22,1,1,'r'],['milk',77,15,1,1,'f'],['kvas',71,23,1,1,'f'],
 // восток за рекой
 ['izba',68,35,2,2,0,{v:0}],['izba',71,35,2,2,0,{v:3}],['izba',79,35,2,2,0,{v:5}],['izba',82,35,2,2,0,{v:1}],['izba',87,35,2,2,0,{v:6}],['milk',78,37,1,1,'f'],['kiosk',74,37,1,1,'f'],['dacha',71,40,2,2,'f'],['izba',85,40,2,2,0,{v:2}],['izba',88,40,2,2,0,{v:4}],['hut',91,41,2,2,'f'],['spring',72,47,1,1,'f'],['fish',81,42,2,2,'f'],
 ['brick',85,45,3,2,'f'],['stalls',89,48,2,1,'f'],['scrap',78,52,3,2,'f'],['izba',72,52,2,2,0,{v:7}],['izba',75,52,2,2,0,{v:0}],['izba',72,56,2,2,0,{v:3}],['saw',78,57,3,2,'f'],['banya',85,60,3,2,'f'],['hosp',72,59,3,2,'f'],['gai',69,61,1,1,'r'],['gai',82,61,1,1,'r'],
 // новый юго-запад: Чертаново
 ['hr',3,67,5,2,0,{v:1}],['hr',3,70,5,2,0,{v:0}],['hr',11,67,5,2,0,{v:4}],['hr',11,70,5,2,0,{v:2}],['gastro',20,70,3,2,'f'],['kiosk',24,72,1,1,'f'],['hr',20,67,5,2,0,{v:3}],['apt',26,70,2,2,'f'],['hr',3,76,5,2,0,{v:2}],['hr',3,80,5,2,0,{v:4}],['kino',11,82,4,3,'f'],['kiosk',7,84,1,1,'f'],['hr',20,76,5,2,0,{v:0}],['rynok',26,76,4,3,'f'],['exch',28,83,1,1,'f'],
 ['hr',3,88,5,2,0,{v:1}],['hr',11,88,5,2,0,{v:3}],['factory',20,88,2,4,'r'],['scrap',24,88,3,2,'f'],['garage',3,92,5,1,0,{v:0}],['garage',11,92,5,1,0,{v:2}],['stekl',27,91,2,2,'r'],['gai',17,72,1,1,'r'],['gai',29,84,1,1,'r'],['azs',20,84,2,1,'f'],
 // юг: леса вокруг Бутова
 ['izba',33,64,2,2,0,{v:1}],['izba',36,64,2,2,0,{v:6}],['izba',33,68,2,2,0,{v:4}],['dacha',41,65,2,2,'f'],['fish',33,78,2,2,'f'],['spring',43,70,1,1,'f'],['hut',48,65,2,2,'f'],['izba',52,65,2,2,0,{v:2}],['izba',54,70,2,2,0,{v:5}],['brick',48,69,3,2,'f'],
 ['izba',47,76,2,2,0,{v:0}],['izba',47,81,2,2,0,{v:3}],['izba',51,83,2,2,0,{v:7}],['izba',55,76,2,2,0,{v:4}],['stalls',47,84,2,1,'f'],['saw',47,88,3,2,'f'],['izba',60,76,2,2,0,{v:1}],['izba',63,76,2,2,0,{v:2}],['izba',66,80,2,2,0,{v:6}],['dacha',60,81,2,2,'f'],['kvas',64,85,1,1,'f'],['gad',62,88,2,2,'r'],['scrap',35,88,3,2,'f'],['brick',66,89,3,2,'r'],['banya',40,88,3,2,'f'],['gai',45,73,1,1,'r'],['gai',69,73,1,1,'r'],
 // новый юго-восток: Выхино
 ['stalls',80,70,2,1,'f'],['kiosk',73,72,1,1,'f'],['kiosk',80,65,1,1,'f'],['hr',84,65,5,2,0,{v:0}],['hr',84,68,5,2,0,{v:2}],['garage',84,71,5,1,0,{v:1}],['garage',71,70,5,1,0,{v:2}],['stekl',91,66,2,2,'f'],['azs',91,72,2,1,'f'],['izba',72,76,2,2,0,{v:3}],['izba',85,76,2,2,0,{v:5}],['izba',88,76,2,2,0,{v:0}],['factory',91,77,2,4,'f'],['saw',85,81,3,2,'f'],['fish',72,80,2,2,'f'],['izba',72,88,2,2,0,{v:1}],['izba',76,88,2,2,0,{v:4}],['hut',81,89,2,2,'r'],['spring',88,89,1,1,'f'],
 // миссия: терем Деда Мороза в середине карты
 ['terem',39,44,5,4,'f']
];let TEREM=BLD.length-1,RIGA=BLD.findIndex(b=>b[0]==='riga'); // Рижский рынок стоит на месте прежнего рынка, номера зданий не меняются
const BASE={LAKES,ROADS,BRIDGES,FERRY,BLD,TEREM,RIGA};
function setSize(k,c){c=CITIES[c]?c:'msk';k=SIZES[k]?k:'L';if(k===MSZ&&c===CITY&&W.surf)return false;setCity(c);MSZ=k;const Z=SIZES[k];
 if(c==='spb'){MX=[];MY=[];MRY=0;N={L:96,XL:132,XXL:168}[k];spbMap()}else{MX=Z.x;MY=Z.y;N=96+MX.reduce((a,b)=>a+b[1],0);MRY=mpf(MY,32)-32;XP=[];
 LAKES=BASE.LAKES.map(l=>[fx(l[0]),fy(l[1]),l[2],l[3]]);ROADS=BASE.ROADS.map(q=>[fx(q[0]),fy(q[1]),fx(q[2]),fy(q[3]),q[4]]);BRIDGES=BASE.BRIDGES.map(fx);
 FERRY=BASE.FERRY.map(f=>({x:fx(f.x),n:fy(f.n),s:fy(f.s),a:fy(f.a),b:fy(f.b)}));BLD=BASE.BLD.map(b=>[b[0],fx(b[1]),fy(b[2]),...b.slice(3)]);
 if(k!=='L')growMap()}buildWorld();WCL=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(W.surf[idx(x,y)]===3)WCL.push([x,y]);gox=N*TW;fogC=null;View.fogDirty=true;View.pk=null;View.raft=[];return true}
function growMap(){ // новые дороги, озёра и дома в полосах. Всё по постоянному зерну: карта размера всегда одна и та же
 const r=rngOf(N*31+5),seg=(hor,at,a,b)=>{let s=a,t=null;for(let i=a;i<=b+1;i++){const x=hor?i:at,y=hor?at:i,k=i>b||isWater(x,y)?null:isSouth(x,y)?1:0;if(k!==t){if(t!==null&&i-s>2)ROADS.push(hor?[s,at,i-1,at,t]:[at,s,at,i-1,t]);s=i;t=k}}};
 let a=0;const VX=[];for(const[c,w]of MX){const s=c+a;a+=w;for(let q=8,j=0;q<w;q+=9,j++){const X=s+q;ROADS.push([X,1,X,fy(j%2?28:38),0]);if(!(j%2)){VX.push(X);BRIDGES.push(X);seg(false,X,fy(39),fy(90));BLD.push(['gai',X-1,fy(28),1,1,'r'],['gai',X-1,fy(62)-1,1,1,'r'])}}}
 a=0;for(const[c,w]of MY){const s=c+a,st=c<30?8:12;a+=w;for(let q=st-1;q<w;q+=st)c<30?ROADS.push([1,s+q,N-2,s+q,0]):seg(true,s+q,2,N-4)}
 const O=new Uint8Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(isWater(x,y))O[idx(x,y)]=3;for(const[a,b,c,d]of ROADS)for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)O[idx(x,y)]=1;
 const mark=b=>{for(let y=b[2];y<b[2]+b[4];y++)for(let x=b[1];x<b[1]+b[3];x++)O[idx(x,y)]=2;const e=entry(b);if(e&&!O[idx(...e)])O[idx(...e)]=4};BLD.forEach(mark);
 const T=BLD[TEREM];for(let y=T[2]-2;y<=fy(50);y++)for(let x=T[1]-3;x<T[1]+T[3]+3;x++)if(!O[idx(x,y)])O[idx(x,y)]=4;for(const b of BLD.slice(0,ND))for(let y=b[2]-2;y<b[2]+b[4]+3;y++)for(let x=b[1]-2;x<b[1]+b[3]+3;x++)if(inb(x,y)&&!O[idx(x,y)])O[idx(x,y)]=4;
 const free=(x,y,w,d,m=1)=>{if(x-m<1||y-m<1||x+w+m>N-1||y+d+m>N-1)return false;for(let j=y-m;j<y+d+m;j++)for(let i=x-m;i<x+w+m;i++)if(O[idx(i,j)])return false;return true};
 const nearR=(x,y,w,d,R)=>{for(let j=y-R;j<y+d+R;j++)for(let i=x-R;i<x+w+R;i++)if(inb(i,j)&&O[idx(i,j)]===1)return true;return false},put=b=>{BLD.push(b);mark(b)};
 // озёра с рыбаками
 for(let i=0,n=0;i<4000&&n<Math.round(9*(KM()-1));i++){const w=2.4+r()*1.4,h=1.7+r()*.9,x=r()*N,y=r()*N,X=Math.floor(x-w-1),Y=Math.floor(y-h-1);if(!iB(x|0,y|0)||!isSouth(x|0,y|0)||!free(X,Y-3,Math.ceil(w*2)+2,Math.ceil(h*2)+5))continue;n++;LAKES.push([x,y,w,h]);for(let j=Y;j<Y+h*2+3;j++)for(let q=X;q<X+w*2+3;q++)if(isWater(q,j))O[idx(q,j)]=3;for(let j=0;j<4;j++)if(free(x|0,Y-j,2,2,0)&&!isWater(x|0,Y-j+3)){put(['fish',x|0,Y-j,2,2,'f']);break}}
 const skip=['town','riga','univer','ferry','ship','terem','gai','fish'],pool=south=>{let D=[];const L=BASE.BLD.filter(b=>!skip.includes(b[0])&&isS0(b[1],b[2])===south&&b[5]!=='r');return(x,y,ok)=>{if(D.length<12)D.push(...L.slice().map(b=>[r(),b]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]));for(let i=0;i<9;i++)if(ok(D[i]))return D.splice(i,1)[0];return null}},city=pool(false),vill=pool(true);
 for(let y=2;y<N-3;y++)for(let x=2;x<N-3;x++){if(!iB(x,y)||O[idx(x,y)])continue;const S0=isSouth(x,y),Y=uy(y);if(!S0&&Y>28&&Y<35)continue;if(r()>(S0?.13:.8))continue;
  const ok=b=>free(x,y,b[3],b[4])&&iB(x+b[3]-1,y+b[4]-1)&&nearR(x,y,b[3],b[4],S0?3:6),b=(S0?vill:city)(x,y,ok);if(!b)continue;const v=b[6]&&b[6].v!==undefined?{v:b[0]==='izba'?r()*8|0:b[6].v}:b[6];put([b[0],x,y,b[3],b[4],b[5],...(v?[v]:[])]);
  if(b[0]==='izba'&&r()<.75)XP.push([['garden','garden','garden','hay','well','shed'][r()*6|0],x+2,y+(r()*2|0),r()*3|0]);if(b[0]==='hr'&&r()<.45)XP.push(['car',x+b[3],y+(r()*2|0),4*(r()*3|0),['#c9b98c','#6f8f9a','#7a3b30','#9fae86','#d8d2c0','#5b6f8f','#b5703a','#4f6b52'][r()*8|0]])}}
const W={surf:null,blk:null,trees:[],props:[],lanes:[],obst:null};
// лесная половина карты; остальное город
const isSouth=(x,y)=>isS0(ux(x),uy(y)),isS0=(x,y)=>CITY==='spb'?spbWild(x,y):y>33&&!(x<19&&y>49)&&!(x<32&&y>66)&&!(x>70&&y>62&&y<74);
function isWater(x,y){if(CITY==='spb')return inb(x,y)&&!!WAT[idx(x,y)];const X=x+.5,Y=y+.5;if(Math.abs(Y-riverY(X))<RW+.25)return true;return LAKES.some(l=>((X-l[0])/(l[2]+.2))**2+((Y-l[1])/(l[3]+.2))**2<1)}
function entry(b){if(b[6]&&b[6].en)return b[6].en;return b[5]==='r'?[b[1]+b[3],b[2]+(b[4]>>1)]:b[5]?[b[1]+(b[3]>>1),b[2]+b[4]]:null}
function buildWorld(){ // неизменная часть карты: одинакова во всех партиях
 const r=rngOf(1994);W.surf=new Uint8Array(N*N);W.blk=new Uint8Array(N*N);W.trees=[];W.props=[];W.lanes=[];
 const s=W.surf,b=W.blk; // 0 трава 1 асфальт 2 грунт 3 вода 4 двор
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(isWater(x,y)){s[idx(x,y)]=3;b[idx(x,y)]=1}
 for(const[a,c,d,e,t]of ROADS)for(let y=c;y<=e;y++)for(let x=a;x<=d;x++){s[idx(x,y)]=t?2:1;b[idx(x,y)]=0}
 for(const[a,c,d,e,t]of ROADS)if(t===2){const L=[];for(let y=c;y<=e;y++)for(let x=a;x<=d;x++)L.push([x,y]);W.lanes.push([L,true])}
 const PB=CITY==='spb',OLD=PB?BLD:BLD.filter((_,i)=>i!==TEREM); // терем ставим последним, чтобы лес остался прежним и старые партии не сдвинулись
 for(const o of OLD)for(let y=o[2];y<o[2]+o[4];y++)for(let x=o[1];x<o[1]+o[3];x++){if((b[idx(x,y)]&&!(s[idx(x,y)]===3&&(o[0]==='ship'||o[0]==='avrora')))||(s[idx(x,y)]&&s[idx(x,y)]!==3))console.warn('overlap',o[0],x,y);b[idx(x,y)]=1}
 for(const o of OLD){const e=entry(o);if(!e)continue; // подъезд к дороге
  const q=[e],pr={[idx(...e)]:-1};let f=null;while(q.length){const c=q.shift(),k=idx(...c);if(s[k]===1||s[k]===2||(s[k]===4&&c!==e)){f=c;break}for(const[dx,dy]of[[1,0],[0,1],[-1,0],[0,-1]]){const x=c[0]+dx,y=c[1]+dy,i=idx(x,y);if(!inb(x,y)||b[i]||i in pr)continue;pr[i]=k;q.push([x,y])}}
  if(!f){console.warn('no lane',o[0]);continue}const L=[];let k=idx(...f);while(k!==-1){L.push([k%N,k/N|0]);if(!s[k])s[k]=4;k=pr[k]}W.lanes.push([L,isSouth(o[1],o[2])])}
 const near=(x,y,t)=>{for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(inb(x+i,y+j)&&t(idx(x+i,y+j)))return true;return false};
 const lockE=new Set(OLD.map(entry).filter(Boolean).map(e=>idx(...e)));
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=idx(x,y);if(b[i]||s[i])continue;const X=ux(x),Y=uy(y);let p=.07;const south=isSouth(x,y),bd=BLD.slice(0,ND).some(t=>x>=t[1]-2&&x<t[1]+t[3]+2&&y>=t[2]-2&&y<t[2]+t[4]+2);
  if(x<1||y<1||x>N-2||y>N-2)p=.95;else if(bd)p=0;else if(south)p=near(x,y,k=>s[k]===2)?.22:.66;else if(PB)p=spbCen(X,Y)?.05:.13;else if(X>39&&X<48&&Y>16&&Y<30&&!iB(x,y))p=.42;else if(X>30&&X<39&&Y>24)p=.45;else if(Y>29&&Y<34)p=.3;
  if(near(x,y,k=>s[k]===4))p*=.35;if(near(x,y,k=>lockE.has(k)))p*=.3;
  const n=Math.sin(x*.7+y*.3)+Math.cos(y*.8-x*.2);if(!bd&&(south||p>.4))p+=n*.13;
  if(r()<p){const c=south||x<1||y<1||x>N-2?(n>.3?['spruce','spruce','pine']:n>-.5?['pine','birch','spruce']:['birch','birch','maple']):['birch','maple','maple','spruce'];b[i]=1;W.trees.push({k:c[r()*c.length|0],v:r()*4|0,x,y,w:1,d:1})}}
 if(!PB){const T=BLD[TEREM],e=entry(T),near2=(x,y)=>x>=T[1]-2&&x<=T[1]+T[3]+1&&y>=T[2]&&y<=e[1]+1;W.trees=W.trees.filter(t=>{if(!near2(t.x,t.y))return true;b[idx(t.x,t.y)]=0;return false});for(let y=T[2];y<T[2]+T[4];y++)for(let x=T[1];x<T[1]+T[3];x++)b[idx(x,y)]=1;const L=[];for(let y=fy(50);y>=e[1];y--){L.push([e[0],y]);if(!s[idx(e[0],y)])s[idx(e[0],y)]=4}W.lanes.push([L,true]);lockE.add(idx(...e));for(let i=-1;i<2;i++)lockE.add(idx(e[0]+i,e[1]))}
 const hr=BLD.filter(o=>o[0]==='hr');const put=(k,x,y,v=0,block=1)=>{const i=idx(x,y);if(!inb(x,y)||b[i]||s[i]||lockE.has(i))return;b[i]=block;W.props.push({k,x,y,w:1,d:1,v})};
 for(const o of hr){const y=o[2]+o[4];put(['carpet','swing','sand'][r()*3|0],o[1]+(r()*o[3]|0),y);put('bench',o[1]+(r()*o[3]|0),y);if(r()<.6)put('bins',o[1]+o[3],o[2]+1)}
 if(!PB)for(const[x,y]of[[10,9],[17,17],[29,9],[31,17],[38,9],[8,23],[19,25],[29,23],[47,9],[49,17],[56,9],[58,17],[47,25],[17,51],[8,61],[10,51],[58,25]])put('lamp',fx(x),fy(y));
 for(const[a,c,d,e,t]of ROADS)if(!t){const h=d>a;for(let q=(h?a:c)+3;q<(h?d:e);q+=6)put('lamp',h?q:a-1,h?c-1:q,0,0)}
 if(!PB)for(const[x,y]of[[12,17],[24,9],[33,17],[40,25],[53,9],[60,17],[12,51]])put('stop',fx(x),fy(y));
 if(!PB)for(const[k,x,y,v]of[['garden',17,42],['garden',15,42],['garden',21,40],['garden',21,41],['garden',28,41],['garden',31,41],['garden',10,42],['garden',24,36],['garden',25,37],['garden',7,41],['well',17,40],['well',28,37],['hay',14,42],['hay',31,43],['hay',12,37],['hay',38,37],['shed',18,42],['shed',11,40],['shed',28,44],['garden',22,52],['garden',22,53],['garden',26,52],['garden',26,53],['garden',30,53],['garden',32,57],['garden',28,57],['garden',22,60],['garden',56,35],['garden',61,36],['garden',61,35],['garden',52,47],['well',22,55],['well',28,55],['well',61,37],['hay',19,55],['hay',32,59],['hay',28,64],['hay',56,41],['hay',49,48],['shed',31,60],['shed',64,37],['shed',22,58],['garden',73,35],['garden',73,36],['garden',84,36],['garden',89,36],['garden',87,41],['garden',87,42],['well',81,36],['hay',90,36],['garden',74,53],['garden',77,53],['hay',74,57],['shed',74,55],['garden',35,65],['garden',38,65],['hay',35,69],['well',35,67],['garden',54,66],['garden',49,76],['garden',49,82],['garden',53,84],['garden',62,77],['garden',65,77],['hay',57,79],['hay',62,79],['well',61,79],['shed',65,79],['shed',49,77],['hay',68,82],['garden',74,77],['garden',87,77],['garden',74,89],['garden',78,89],['hay',79,88],['shed',75,90]])put(k,fx(x),fy(y),x%3);for(const[k,x,y,v]of XP)if(k!=='car')put(k,x,y,v);
 for(const[x,y,a,c]of(PB?[]:[[17,14,4,'#c9b98c'],[8,11,8,'#6f8f9a'],[24,6,0,'#7a3b30'],[37,20,12,'#9fae86'],[17,20,4,'#d8d2c0'],[46,15,0,'#5b6f8f'],[8,27,4,'#b5703a'],[37,3,4,'#8a8f94'],[24,13,0,'#4f6b52'],[47,12,4,'#c9b98c'],[55,11,8,'#7a3b30'],[58,20,4,'#9fae86'],[49,27,4,'#6f8f9a'],[8,60,4,'#5b6f8f'],[15,53,0,'#b5703a'],[56,4,4,'#d8d2c0'],[71,6,0,'#6f8f9a'],[74,4,4,'#b5703a'],[83,2,0,'#9fae86'],[79,14,0,'#7a3b30'],[91,12,4,'#d8d2c0'],[70,14,0,'#5b6f8f'],[74,21,4,'#c9b98c'],[84,20,4,'#4f6b52'],[8,69,4,'#7a3b30'],[16,69,4,'#9fae86'],[8,78,4,'#5b6f8f'],[17,78,4,'#d8d2c0'],[25,68,4,'#b5703a'],[8,90,4,'#c9b98c'],[16,90,4,'#6f8f9a'],[24,75,0,'#4f6b52'],[89,67,4,'#7a3b30'],[89,70,4,'#6f8f9a'],[79,72,0,'#c9b98c']]).map(q=>[fx(q[0]),fy(q[1]),q[2],q[3]]).concat(XP.filter(q=>q[0]==='car').map(q=>q.slice(1)))){const i=idx(x,y);if(!b[i]&&!lockE.has(i)&&s[i]!==1){b[i]=1;W.props.push({k:'car',x,y,w:1,d:1,a,c})}}
}
const mkObj=i=>{const b=BLD[i];return{id:i,k:b[0],x:b[1],y:b[2],w:b[3],d:b[4],e:entry(b),v:(b[6]&&b[6].v)||0,dd:b[6]&&b[6].dd,own:-1,g:null,t:{}}};
function setIce(sea){ // зимой вода замерзает и по ней можно ехать, кроме полыньи у паромов и причала теплохода
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(W.surf[idx(x,y)]===3)W.blk[idx(x,y)]=sea==='win'&&!FERRY.some(f=>x===f.x&&y>=Math.floor(f.a)&&y<=Math.ceil(f.b))&&!BLD.some(b=>(b[0]==='ship'||b[0]==='avrora')&&x>=b[1]&&x<b[1]+b[3]&&y>=b[2]-1&&y<=b[2]+b[4])?0:1}
// ---------- дорожные работы: перекрывают дорогу на неделю, объезд есть всегда ----------
let WKB=[]; // клетки, закрытые сейчас
const workTiles=w=>[0,1,2,3].map(i=>[w.x+(w.v?0:i),w.y+(w.v?i:0)]);
function applyWorks(){for(const i of WKB)W.blk[i]=0;WKB=[];for(const w of(S&&S.works)||[])for(const[x,y]of workTiles(w)){W.blk[idx(x,y)]=1;WKB.push(idx(x,y))}}
const workAt=(x,y)=>((S&&S.works)||[]).find(w=>workTiles(w).some(t=>t[0]===x&&t[1]===y));
function placeWorks(){S.works=[];applyWorks();const busy=new Set();for(const o of S.objs)if(!o.gone&&o.e)busy.add(idx(...o.e));for(const h of S.heroes)busy.add(idx(h.x,h.y));for(const l of W.lanes)if(l[0].length)busy.add(idx(...l[0][0]));
 const road=(x,y)=>inb(x,y)&&(W.surf[idx(x,y)]===1||W.surf[idx(x,y)]===2),homes=S.objs.slice(0,ND).map(o=>o.e),need=S.objs.filter(o=>!o.gone&&o.e);
 const steps=(a,b,mx)=>{const D={[idx(...a)]:0},q=[a];while(q.length){const[x,y]=q.shift(),k=D[idx(x,y)];if(x===b[0]&&y===b[1])return k;if(k>=mx)continue;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const X=x+i,Y=y+j,n=idx(X,Y);if(!inb(X,Y)||n in D||W.blk[n]||(i&&j&&W.blk[idx(X,y)]&&W.blk[idx(x,Y)]))continue;D[n]=k+1;q.push([X,Y])}}return 99};
 const all=[];for(let y=2;y<N-5;y++)for(let x=2;x<N-5;x++)if(road(x,y))for(const v of[0,1])all.push([Math.random(),x,y,v]);all.sort((a,b)=>a[0]-b[0]);
 for(const[,x0,y0,v]of all){if(S.works.length>=Math.round(WORKS.n*KM()))break;const w={x:x0,y:y0,v,m:Math.random()*4|0},T=workTiles(w);
  const dx=v?0:1,dy=v?1:0,a=[w.x-dx,w.y-dy],b=[w.x+4*dx,w.y+4*dy];if(!road(...a)||!road(...b)||W.blk[idx(...a)]||W.blk[idx(...b)])continue;
  if(T.some(([x,y])=>!road(x,y)||W.blk[idx(x,y)]||busy.has(idx(x,y))||road(x+dy,y+dx)||road(x-dy,y-dx)||(CITY==='spb'?nearWat(x,y,2):Math.abs(y+.5-riverY(x+.5))<3.2)||isWater(x,y)||homes.some(h=>Math.hypot(h[0]-x,h[1]-y)<5)))continue;
  if(S.works.some(q=>Math.hypot(q.x-w.x,q.y-w.y)<11))continue;
  S.works.push(w);applyWorks();const F=flood(...homes[0]);if(steps(a,b,15)>15||need.some(o=>!F[idx(...o.e)])||S.heroes.some(h=>!F[idx(h.x,h.y)])){S.works.pop();applyWorks()}}
 FL=flood(...homes[0])}
function seasonDrop(){ // понедельничные находки
 const put=(n,ok,mk)=>{for(let i=0;i<Math.round(n*KM());i++){const p=freeTile(ok);if(p)S.objs.push({id:newId(),x:p[0],y:p[1],w:1,d:1,e:p,own:-1,g:null,t:{},...mk()})}},off=(x,y)=>W.surf[idx(x,y)]!==1;
 if(S.sea==='win')put(8,off,()=>({k:'chest',n:1+(Math.random()*2|0)}));
 if(S.sea==='spr')put(14,off,()=>{const r=['brd','brk','met','usd'][Math.random()*4|0];return{k:'res',r,n:r==='usd'?1:2+(Math.random()*4|0)}});
 if(S.sea==='sum')put(16,off,()=>({k:'res',r:'bot',n:15+(Math.random()*20|0)}));
 if(S.sea==='aut')put(14,(x,y)=>(CITY==='spb'?isSouth(x,y):uy(y)>33)&&off(x,y),()=>({k:'res',r:'rub',n:300+(Math.random()*4|0)*100,mush:1}))}
function migrate(s){ // старая партия на новой карте: перенести места, разведку и машины
 s.city=CITY;s.sea=s.sea||'aut';setIce(s.sea);const n=Math.round(Math.sqrt(s.expl[0].length)),old=n!==N;
 for(let i=s.players.length;i<ND;i++){ // в старую партию приезжает новый район
  for(const o of s.objs)if(o.id>=i&&o.id<(n<60?100:1000))o.id++;const used=s.players.map(p=>p.col);s.players.push(mkPlayer(i,{human:false,col:(PAINT.slice().reverse().find(c=>!used.includes(c[0]))||PAINT[0])[0]}));const t=mkTown(i),w=Math.floor((s.day-1)/7);t.gar[0].n+=w*14;t.gar[1].n+=w*9;s.towns.push(t);s.heroes.push(mkHero(i,entry(BLD[i])));
  s.rel.forEach((q,j)=>q.push(RELBASE[j][i]));s.rel.push(RELBASE[i].slice(0,i+1));s.st.forEach((q,j)=>q.push(RELBASE[j][i]<=-35?'war':'peace'));s.st.push(RELBASE[i].slice(0,i+1).map(v=>v<=-35?'war':'peace'));s.expl.push('0'.repeat(n*n))}
 if(old){s.expl=s.expl.map(e=>{let o='';for(let y=0;y<N;y++)o+=(y<n?e.substr(y*n,n):'').padEnd(N,'0');return o});if(n<60)for(const o of s.objs)if(o.id>=100)o.id+=1000;
  const E={0:[5,55],2:[52,56],3:[27,58],4:[62,6],5:[62,28]};for(const h of s.heroes)for(const k in E)if(h.x===E[k][0]&&h.y===E[k][1]){const e=entry(BLD[k]);h.x=e[0];h.y=e[1]}s.works=null} // базы разъехались
 const mine=s.objs.filter(o=>o.id<1000),rest=s.objs.filter(o=>o.id>=1000&&!o.gone);
 const fix=BLD.map((b,i)=>{const m=mkObj(i),q=mine.find(o=>o.id===i&&o.k===b[0]);if(q)for(const k in q)if(!(k in m)||['own','g','t'].includes(k))m[k]=q[k];return m});
 s.objs=fix;S=s;applyWorks();const D=FL=flood(...fix[0].e);
 for(const h of s.heroes){h.lost=h.lost||{};if(h.down||!D[idx(h.x,h.y)]){const t=s.towns.find(t=>t.owner===h.i)||s.towns[h.i],e=fix[t.i].e;h.x=e[0];h.y=e[1]}}
 s.objs.push(...rest.filter(o=>D[idx(o.x,o.y)]&&!fix.some(q=>q.e&&q.e[0]===o.x&&q.e[1]===o.y)));
 if(old){for(let i=0;i<70;i++){const p=freeTile((x,y)=>x>=n||y>=n);if(p){const k=['bot','bot','brd','brk','met','rub'][i%6];s.objs.push({id:newId(),k:'res',x:p[0],y:p[1],w:1,d:1,e:p,own:-1,g:null,t:{},r:k,n:k==='rub'?800:k==='bot'?30:5})}}for(const p of s.players)if(p.human)for(const t of s.towns)if(t.owner===p.i)explore(p.i,...fix[t.i].e,7)}
 if(!s.objs.some(o=>o.k==='amb'))addMobile();else if(old)addMobile();for(const h of s.heroes)if(!h.sp.includes('bodun')){h.sp.push('bodun');if(h.i===0)for(let i=0;i<6;i++){const p=freeTile((x,y)=>W.surf[idx(x,y)]!==1);if(p)s.objs.push({id:newId(),k:'page',x:p[0],y:p[1],w:1,d:1,e:p,own:-1,g:null,t:{}})}}spawnBnd();if(!s.works)placeWorks();applyBr();return s}
const newId=()=>S.objs.reduce((m,o)=>Math.max(m,o.id),1000)+1;
function freeTile(ok){for(let t=0;t<600;t++){const x=1+Math.random()*(N-2)|0,y=1+Math.random()*(N-2)|0,i=idx(x,y);if(W.blk[i]||W.surf[i]===3||!FL[i]||S.objs.some(o=>!o.gone&&o.e&&o.e[0]===x&&o.e[1]===y)||S.heroes.some(h=>h.x===x&&h.y===y)||(ok&&!ok(x,y)))continue;return[x,y]}return null}
let FL=null; // клетки, куда можно доехать
const homeD=(x,y)=>Math.min(...S.objs.slice(0,ND).map(o=>Math.hypot(o.e[0]-x,o.e[1]-y)));
function spawnGop(){const p=freeTile((x,y)=>homeD(x,y)>6&&W.surf[idx(x,y)]!==3);if(!p)return;const w=Math.floor((S.day-1)/7);S.objs.push({id:newId(),k:'gop',x:p[0],y:p[1],w:1,d:1,e:p,own:-1,g:{u:'gopn',n:8+w*5+(Math.random()*(9+w*4)|0)},t:{},cool:0})}
function spawnBnd(){for(let i=S.objs.filter(o=>o.k==='bnd'&&!o.gone).length;i<Math.round(7*KM());i++){const p=freeTile((x,y)=>homeD(x,y)>8&&W.surf[idx(x,y)]===1);if(!p)return;const w=Math.floor((S.day-1)/7);S.objs.push({id:newId(),k:'bnd',x:p[0],y:p[1],w:1,d:1,e:p,own:-1,g:{u:'band',n:3+w*2+(Math.random()*(3+w)|0)},t:{},cool:0,dir:4*(Math.random()*4|0)})}}
function addMobile(){FL=flood(...S.objs[0].e);spawnBnd();for(let i=S.objs.filter(o=>o.k==='gop'&&!o.gone).length;i<Math.round(19*KM());i++)spawnGop();for(let i=S.objs.filter(o=>o.k==='amb').length;i<Math.round(5*KM());i++){const p=freeTile((x,y)=>W.surf[idx(x,y)]===1);if(p)S.objs.push({id:newId(),k:'amb',x:p[0],y:p[1],w:1,d:1,e:p,own:-1,g:null,t:{},dir:4*(i%4)})}}
// ---------- новая партия ----------
const RELBASE=[[0,30,0,5,-40,10,-10,10],[30,0,-40,10,0,-5,-20,30],[0,-40,0,-35,10,20,-40,-38],[5,10,-35,0,35,-10,10,5],[-40,0,10,35,0,-40,-15,-20],[10,-5,20,-10,-40,0,30,5],[-10,-20,-40,10,-15,30,0,20],[10,30,-38,5,-20,5,20,0]];
const mkPlayer=(i,c)=>({i,human:!!c.human,name:c.name||DISTRICTS[i].n,col:c.col,alive:true,homeless:0,gift:{},res:{rub:4000,bot:15,brd:10,brk:8,met:4,usd:2}});
const mkTown=i=>({i,owner:i,b:{dw1:1},done:0,av:[14,0,0,0,0],gar:[{u:ROSTER[i][0],n:26},{u:ROSTER[i][1],n:12},null,null,null,null,null]});
const mkHero=(i,e)=>({i,x:e[0],y:e[1],dir:4,lv:1,xp:0,at:1,df:1,sk:{},arts:[],mana:30,fuel:0,bonus:0,mo:0,zel:0,sp:['boil','tea','bodun'],down:0,lost:{},army:[{u:ROSTER[i][0],n:22},{u:ROSTER[i][1],n:8},null,null,null,null,null]});
const misO=()=>S.objs[S.mis==='mart'?RIGA:TEREM]; // место миссии
const misArmy=()=>misOf().foes.map(([u,n])=>({u,n})),placeK=()=>S&&S.mis==='kollekt'?'agent':'terem';
function newGame(cfg,sea,mis){setIce(sea||SEA); // cfg: [{human,name,col}] ×5
 const seed=(Date.now()^Math.random()*1e9)>>>0,r=rngOf(seed);
 S={v:1,city:CITY,sz:MSZ,mis:mis||'war',sea:sea||SEA,seed,day:1,cur:0,week:0,log:[],offers:[],objs:[],over:null,
  players:cfg.map((c,i)=>mkPlayer(i,c)),
  towns:DISTRICTS.map((_,i)=>mkTown(i)),
  heroes:[],rel:[],st:[],expl:DISTRICTS.map(()=>'0'.repeat(N*N))};
 const base=RELBASE;
 S.rel=base.map(a=>a.slice());S.st=base.map(a=>a.map(v=>v<=-35?'war':'peace'));
 applyWorks();BLD.forEach((b,i)=>S.objs.push(mkObj(i)));if(misOf())misO().foe=misArmy();
 const G=(k,x,y,u,n)=>{const o=S.objs.find(o=>o.k===k&&o.x===fx(x)&&o.y===fy(y));o.g={u,n}};
 for(const o of S.objs.slice(CITY==='spb'?ND:BASE.BLD.length)){const q=({scrap:[['gopn',20],['kach',10],['shpa',22]],exch:[['kach',15],['rek',12]],factory:[['rek',18]],brick:[['shpa',26],['dog',25]],saw:[['dog',23],['shpa',23]]})[o.k];if(q&&r()<.75){const z=q[r()*q.length|0];o.g={u:z[0],n:z[1]+(r()*4|0)}}}
 if(CITY!=='spb'){G('scrap',11,4,'shpa',22);G('scrap',42,41,'kach',9);G('exch',36,21,'rek',12);G('factory',15,2,'rek',16);G('brick',33,26,'shpa',24);G('brick',33,35,'dog',26);G('saw',42,13,'dog',24);G('saw',5,35,'dog',22);G('kiosk',37,13,'shpa',18);G('factory',59,45,'rek',18);G('brick',50,35,'shpa',26);G('scrap',60,13,'gopn',20);G('saw',12,63,'dog',20);G('saw',53,58,'shpa',24);G('exch',48,44,'kach',16);G('factory',78,2,'rek',17);G('factory',20,88,'rek',18);G('factory',91,77,'rek',20);G('exch',82,21,'rek',12);G('exch',28,83,'kach',15);G('scrap',78,18,'shpa',22);G('scrap',78,52,'kach',10);G('scrap',24,88,'gopn',20);G('scrap',35,88,'dog',26);G('brick',85,45,'shpa',26);G('brick',48,69,'dog',24);G('brick',66,89,'gopn',22);G('saw',90,25,'dog',22);G('saw',78,57,'shpa',22);G('saw',85,81,'dog',24)}
 let id=1000;const add=(k,x,y,e)=>{const o={id:id++,k,x,y,w:1,d:1,e:[x,y],own:-1,g:null,t:{},...e};S.objs.push(o);return o};
 if(CITY==='spb'){for(const b of SBR)if(b.n){const m=b.a-1;add('guard',b.v?b.c:m,b.v?m:b.c,{g:{u:'kach',n:12+(r()*3|0)}})}}else{for(const[x,y,u,n]of[[18,32,'kach',12],[39,32,'kach',12],[9,32,'gopn',20],[57,31,'kach',13],[76,31,'kach',13]])add('guard',fx(x),fy(y),{g:{u,n}});for(const x of BRIDGES.slice(BASE.BRIDGES.length))add('guard',x,31+MRY,{g:{u:'kach',n:13}});add('chest',fx(11),fy(46),{n:3});add('chest',fx(46),fy(19),{n:2})}
 for(let i=0;i<ND;i++)S.heroes.push(mkHero(i,S.objs[i].e));
 // подбираемое: только там, куда можно доехать
 const free=[];const D=flood(S.heroes[0].x,S.heroes[0].y);const taken=new Set(S.objs.filter(o=>o.e).map(o=>idx(...o.e)));
 for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=idx(x,y);if(D[i]&&W.surf[i]!==1&&W.surf[i]!==3&&!taken.has(i))free.push([x,y])}
 const homes=S.objs.slice(0,ND).map(o=>o.e);const hd=(x,y)=>Math.min(...homes.map(h=>Math.hypot(h[0]-x,h[1]-y)));
 const got=[];const pick=(mn,mx)=>{for(let t=0;t<300;t++){const p=free[r()*free.length|0];const h=hd(...p);if(h<mn||h>mx||got.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<2.2))continue;got.push(p);return p}return null};
 for(const h of homes)for(const k of['rub','bot','brd','brk']){for(let t=0;t<200;t++){const p=free[r()*free.length|0];const q=Math.hypot(p[0]-h[0],p[1]-h[1]);if(q<2||q>8||got.some(z=>Math.hypot(z[0]-p[0],z[1]-p[1])<2))continue;got.push(p);add('res',p[0],p[1],{r:k,n:k==='rub'?500+(r()*5|0)*100:k==='bot'?20+(r()*20|0):4+(r()*4|0)});break}}
 const KQ=KM();for(let i=0;i<170*KQ;i++){const p=pick(4,190);if(!p)continue;const k=['bot','bot','bot','brd','brk','met','rub','usd'][r()*8|0];const o=add('res',p[0],p[1],{r:k,n:k==='rub'?600+(r()*8|0)*100:k==='bot'?20+(r()*40|0):k==='usd'?1+(r()*3|0):3+(r()*6|0)});if(k==='usd'||r()<.2)o.g={u:r()<.5?'dog':'shpa',n:14+(r()*14|0)}}
 for(let i=0;i<48*KQ;i++){const p=pick(5,190);if(p)add('chest',p[0],p[1],{n:1+(r()*3|0)})}
 const A=Object.keys(ARTS).sort(()=>r()-.5);for(let i=0;i<Math.min(A.length,Math.round(10*Math.sqrt(KQ)));i++){const p=pick(8,190);if(p){const s=['pidz','kast','magn'].includes(A[i]);add('art',p[0],p[1],{a:A[i],g:{u:s?'rek':'shpa',n:s?7+(r()*5|0):20+(r()*14|0)}})}}
 for(let i=0;i<14*KQ;i++){const p=pick(6,190);if(p)add('page',p[0],p[1],i<6?{}:{g:{u:['shpa','dog','gopn'][i%3],n:12+(r()*10|0)}})}
 S.shop=Object.keys(ARTS).sort(()=>r()-.5).slice(0,3);
 addMobile();placeWorks();raiseBr();
 S.heroes.forEach(h=>{h.lost={};h.fuel=maxFuel(h);if(S.players[h.i].human){explore(h.i,h.x,h.y,eye(h)+1);if(misOf())explore(h.i,...misO().e,5)}});
}
function flood(x,y){const D=new Uint8Array(N*N),q=[[x,y]];D[idx(x,y)]=1;while(q.length){const[a,b]=q.pop();for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const X=a+i,Y=b+j,k=idx(X,Y);if(inb(X,Y)&&!D[k]&&!W.blk[k]&&!(i&&j&&W.blk[idx(X,b)]&&W.blk[idx(a,Y)])){D[k]=1;q.push([X,Y])}}}return D}
// ---------- показатели ----------
const arts=(h,k)=>h.arts.reduce((s,a)=>s+(ARTS[a][k]||0),0);
const hAt=h=>h?h.at+2*(h.sk.att||0)+arts(h,'at')+(h.kat||0):0, hDf=h=>h?h.df+2*(h.sk.def||0)+arts(h,'df')+(h.zel||0)+(h.kdf||0):0;
const vhs=(h,k)=>h&&h.vhs&&h.vhs.w===wk()&&h.vhs.k===k?1:0;
const hMo=h=>h?(S.sea==='spr'?1:0)+vhs(h,'bayn')+(h.mo||0)+(h.sk.lead||0)+arts(h,'mo'):0, maxMana=h=>30+10*(h.sk.link||0)+arts(h,'ma');
const maxFuel=h=>30+3*(h.sk.drive||0)+h.bonus+arts(h,'fu')+4*vhs(h,'ring'), eye=h=>6+(CITY==='spb'&&S.sea==='sum'?2:0)+2*(h.sk.eye||0)+arts(h,'ey');
const armyV=(a,h)=>a.reduce((s,q)=>s+(q?q.n*uval(UNITS[q.u]):0),0)*(1+(hAt(h)+hDf(h))*.03);
const townObj=t=>S.objs[t.i];
const townsOf=p=>S.towns.filter(t=>t.owner===p);
function income(p){const o={};RES.forEach(k=>o[k]=0);for(const t of townsOf(p))o.rub+=t.b.hall3?1300:t.b.hall2?800:500;for(const q of S.objs)if(q.own===p&&KINDS[q.k].mine)for(const k in KINDS[q.k].mine)o[k]+=KINDS[q.k].mine[k];o.rub=Math.round(o.rub*(1+.1*(S.heroes[p].sk.trade||0)));return o}
const can=(p,c,m=1)=>Object.keys(c).every(k=>S.players[p].res[k]>=c[k]*m);
const pay=(p,c,m=1)=>{for(const k in c)S.players[p].res[k]-=c[k]*m};
function log(t,who){S.log.unshift({d:S.day,t,w:who??-1});S.log.length>60&&S.log.pop()}
function explore(p,x,y,R){const a=S.expl[p].split('');let ch=false;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++)if(i*i+j*j<=R*R+1&&inb(x+i,y+j)){const k=idx(x+i,y+j);if(a[k]==='0'){a[k]='1';ch=true}}if(ch){S.expl[p]=a.join('');if(typeof View!=='undefined')View.fogDirty=true}}
const seen=(p,x,y)=>S.expl[p][idx(x,y)]==='1';
function addArmy(a,u,n){let s=a.find(q=>q&&q.u===u);if(s){s.n+=n;return true}const i=a.findIndex(q=>!q);if(i<0)return false;a[i]={u,n};return true}
// ---------- путь ----------
const COST=new Proxy({},{get:(_,k)=>SFX[S.sea||'aut'].cost[k]}); // литры за клетку зависят от сезона
function stopAt(p,x,y){ // что останавливает машину на клетке
 const h=S.heroes.find(h=>h.i!==p&&!h.down&&S.players[h.i].alive&&h.x===x&&h.y===y);if(h)return h;
 return S.objs.find(o=>!o.gone&&o.e&&o.e[0]===x&&o.e[1]===y&&(o.g||['res','chest','art','guard','page'].includes(o.k)))}
function paths(h){const D=new Float32Array(N*N).fill(1e9),P=new Int32Array(N*N).fill(-1),st=idx(h.x,h.y);D[st]=0;
 const stops=new Set();for(const o of S.objs)if(!o.gone&&o.e&&(o.g||o.w===1&&['res','chest','art','guard','page'].includes(o.k)))stops.add(idx(...o.e));for(const q of S.heroes)if(q.i!==h.i&&!q.down&&S.players[q.i].alive)stops.add(idx(q.x,q.y));
 const B=[[]];B[0].push(st);for(let b=0;b<B.length;b++){const L=B[b];if(!L)continue;for(let z=0;z<L.length;z++){const k=L[z];if(Math.floor(D[k]*4)!==b)continue;if(k!==st&&stops.has(k))continue;const x=k%N,y=k/N|0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){if(!i&&!j)continue;const X=x+i,Y=y+j,q=idx(X,Y);if(!inb(X,Y)||W.blk[q])continue;if(i&&j&&W.blk[idx(X,y)]&&W.blk[idx(x,Y)])continue;const c=D[k]+COST[W.surf[q]]*(i&&j?1.41:1);if(c<D[q]-1e-4){D[q]=c;P[q]=k;const n=Math.floor(c*4);(B[n]||(B[n]=[])).push(q)}}}}
 return{D,P,to(x,y){let k=idx(x,y);if(D[k]>1e8)return null;const a=[];while(k!==st&&k>=0){a.unshift([k%N,k/N|0,D[k]]);k=P[k]}return a}}}
const DIR={'1,0':0,'1,1':2,'0,1':4,'-1,1':6,'-1,0':8,'-1,-1':10,'0,-1':12,'1,-1':14};
async function drive(h,path,vis){ // возвращает true, если доехал до конца
 for(let i=0;i<path.length;i++){const[x,y]=path[i],k=idx(x,y),c=COST[W.surf[k]]*(x!==h.x&&y!==h.y?1.41:1);if(h.fuel<c-.01)return false;
  h.dir=DIR[(x-h.x)+','+(y-h.y)]??h.dir;const s=stopAt(h.i,x,y);if(s){h.fuel-=c;const ok=await meet(h,s,x,y);return ok?'met':false}
  h.fuel-=c;const ox=h.x,oy=h.y;h.x=x;h.y=y;if(vis&&!View.fast)await View.slide(h,ox,oy);if(S.players[h.i].human)explore(h.i,x,y,eye(h));if(S.over)return false;
  const gp=S.objs.find(o=>o.k==='gai'&&o.e[0]===x&&o.e[1]===y);if(gp&&!await gaiStop(h,gp)){h.x=ox;h.y=oy;return false}}
 const o=S.objs.find(o=>!o.gone&&o.e&&o.e[0]===h.x&&o.e[1]===h.y&&!KINDS[o.k].decor);if(o)await visit(h,o);return true}
async function meet(h,s,x,y){
 if(s.k==='gop'||s.k==='bnd'){const r=await(s.k==='bnd'?meetBnd:meetGop)(h,s,false);if(r){h.x=x;h.y=y;if(S.players[h.i].human)explore(h.i,x,y,eye(h))}return r}
 if(s.army){ // чужой бригадир
  const a=S.st[h.i][s.i];if(a!=='war'){if(!S.players[h.i].human)return false;if(a==='ally'){await UI.say(DISTRICTS[s.i].hero.n,'«Здорово, союзник! Проезжай, места хватит». Объезжайте его стороной.');return false}
   if(await UI.ask('Мирный бригадир',`С районом «${DISTRICTS[s.i].n}» сейчас мир. Нападение начнёт вражду.`,['Напасть','Проехать мимо'])!==0)return false;setWar(h.i,s.i)}
  const r=await fight({p:h.i,h,army:h.army},{p:s.i,h:s,army:s.army},{});if(r==='att'){const t=S.towns.find(t=>townObj(t).e[0]===x&&townObj(t).e[1]===y);h.x=x;h.y=y;if(t)await visit(h,townObj(t))}return r==='att'}
 if(s.g){const u=UNITS[s.g.u];if(S.players[h.i].human){const q=['пара','несколько','дюжина','толпа','орава'][Math.min(4,s.g.n/9|0)];if(await UI.ask(u.n,`Дорогу перекрыли: ${u.n.toLowerCase()}, ${q} (около ${Math.round(s.g.n/5)*5||s.g.n}). ${danger(h,s.g)}`,['Разобраться','Отъехать'],unitURL(u.id))!==0)return false}
  const g=s.g,a=stacks(g);
  const r=await fight({p:h.i,h,army:h.army},{p:-1,h:null,army:a,name:u.n},{});if(r!=='att'){const left=a.reduce((q,z)=>q+(z?z.n:0),0);if(left>0)g.n=left;return false}s.g=null;if(s.k==='guard')s.gone=1;h.x=x;h.y=y;if(S.players[h.i].human)explore(h.i,x,y,eye(h));if(s.k==='guard')return true;return visit(h,s),true}
 h.x=x;h.y=y;if(S.players[h.i].human)explore(h.i,x,y,eye(h));await visit(h,s);return true}
const stacks=g=>{const n=Math.min(4,Math.max(1,Math.ceil(g.n/8))),a=Array(7).fill(null);for(let i=0;i<n;i++)a[i]={u:g.u,n:Math.floor(g.n/n)+(i<g.n%n?1:0)};return a};
// ---------- гопники ----------
const gopR=(h,o)=>armyV(h.army,h)/Math.max(1,o.g.n*uval(UNITS[o.g.u]));
function gopAway(o,h){const p=freeTile((x,y)=>{const d=Math.hypot(x-h.x,y-h.y);return d>7&&d<18&&homeD(x,y)>5});if(p){o.x=p[0];o.y=p[1];o.e=p}o.cool=S.day+4}
async function meetGop(h,o,atk){ // true: дорога свободна
 const P=S.players[h.i],H=P.human,g=o.g,r=gopR(h,o);if(!o.md||o.md[0]!==S.day)o.md=[S.day,Math.random(),Math.random()*4|0];const v=o.md[1],img=H&&!View.fast?unitURL(g.u):null,say=GOP.say[o.md[2]],cnt=`${g.n} ${plur(g.n,'человек','человека','человек')}`;
 const ask=(t,b)=>UI.ask('Гопники',`${t}<br>Их ${cnt}. ${danger(h,g)}`,b,img);
 const join=async()=>{if(addArmy(h.army,g.u,g.n)){o.gone=1;Snd('coin');if(H)UI.fly(`+${g.n} гопников в бригаде`,h);return true}if(H)await UI.say('Нет места','В бригаде заняты все семь мест.');gopAway(o,h);return true};
 if(r>GOP.flee&&v<.4){if(!H)return join();if(await ask(GOP.join[o.md[2]%2]+' Хотят присоединиться бесплатно.',['Взять в бригаду','Пусть идут домой'])===0)return join();o.gone=1;return true}
 if(r>GOP.flee&&v<.85){if(!H){gopAway(o,h);return true}if(await ask('Увидели вашу бригаду, побросали семечки и побежали.',['Пусть бегут','Догнать'])===0){gopAway(o,h);return true}}
 else if(r>1.2&&v<.28){const c=g.n*25;if(H){const k=await ask(`«Начальник, работы нет? За ${c} рублей мы с тобой».`,[P.res.rub>=c?`Нанять за ${c}`:`Нужно ${c} рублей`,'Разобраться','Отъехать']);if(k===2){if(atk)o.cool=S.day+3;return false}if(k===0){if(P.res.rub<c){o.cool=S.day+2;return false}P.res.rub-=c;return join()}}else if(P.res.rub>c*3){P.res.rub-=c;return join()}}
 else if(H){const c=Math.min(P.res.rub,150+g.n*12);const k=await ask(say,atk?['Разобраться',`Откупиться: ${c} рублей`]:['Разобраться','Отъехать']);if(k===1){if(atk){P.res.rub-=c;o.cool=S.day+6;UI.fly(`−${c} рублей`,h)}return false}}
 else if(atk&&r<1.1){P.res.rub-=Math.min(P.res.rub,150+g.n*12);o.cool=S.day+6;return false}
 const a=stacks(g),q=await fight({p:h.i,h,army:h.army},{p:-1,h:null,army:a,name:'Гопники'},{});
 if(q==='att'){o.gone=1;const m=g.n*10;P.res.rub+=m;if(H)UI.fly(`+${m} рублей из карманов`,h);return true}
 const l=a.reduce((s,z)=>s+(z?z.n:0),0);if(l>0)g.n=l;else o.gone=1;o.cool=S.day+3;const m=Math.min(P.res.rub,300);P.res.rub-=m;return false}
async function meetBnd(h,o,atk){ // true: дорога свободна
 const P=S.players[h.i],H=P.human,g=o.g,r=gopR(h,o);if(!o.md||o.md[0]!==S.day)o.md=[S.day,Math.max(200,Math.min(1500,Math.round((200+S.day*10+P.res.rub*.1)/50)*50)),Math.random()*4|0];const c=o.md[1],poor=P.res.rub<c,b=Math.min(10,P.res.bot);
 const give=()=>{if(poor){P.res.rub=0;P.res.bot-=b}else P.res.rub-=c;gopAway(o,h);o.cool=S.day+6;Snd('coin')};let fightIt=true;
 if(H){const k=await UI.ask('Бандиты',`${BND.say[o.md[2]]}<br>Белая «шестёрка» перегородила дорогу. Их ${g.n}, требуют ${c} рублей. ${danger(h,g)}`,['Драка',poor?`Отдать всё: ${P.res.rub} рублей${b?` и ${b} бутылок`:''}`:`Отдать ${c} рублей`,...(atk?[]:['Отъехать'])],View.fast?null:unitURL(g.u));if(k===2)return false;if(k===1){give();return true}}
 else if(r<1.25){give();return true}
 const a=stacks(g),q=await fight({p:h.i,h,army:h.army},{p:-1,h:null,army:a,name:'Бандиты'},{});
 if(q==='att'){o.gone=1;const m=c+g.n*40;P.res.rub+=m;P.res.usd+=1;if(H)UI.fly(`+${m} рублей и 1 валюта из бардачка`,h);return true}
 const l=a.reduce((s,z)=>s+(z?z.n:0),0);if(l>0)g.n=l;else o.gone=1;o.cool=S.day+5;P.res.rub-=Math.min(P.res.rub,c);return false}
function gopMove(){ // ночью компании бродят: к слабым подходят, от сильных уходят
 for(const o of S.objs){const bn=o.k==='bnd';if((o.k!=='gop'&&!bn)||o.gone)continue;let T=null,td=bn?20:10;for(const h of S.heroes){if(h.down||!S.players[h.i].alive)continue;const d=Math.max(Math.abs(h.x-o.x),Math.abs(h.y-o.y));if(d<td){td=d;T=h}}
  const r=T?gopR(T,o):0,mode=bn?(T&&r<BND.pass&&(o.cool||0)<=S.day&&S.day>2?1:0):T&&r>GOP.flee?-1:T&&r<GOP.attack&&(o.cool||0)<=S.day&&S.day>3?1:0;let D=null;if(mode){D=new Int16Array(N*N).fill(999);const q=[[T.x,T.y]];D[idx(T.x,T.y)]=0;for(let z=0;z<q.length;z++){const[a,b]=q[z],k=D[idx(a,b)];if(k>(bn?26:14))break;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const X=a+i,Y=b+j;if(inb(X,Y)&&D[idx(X,Y)]===999&&!W.blk[idx(X,Y)]){D[idx(X,Y)]=k+1;q.push([X,Y])}}}}
  for(let st=0;st<(bn?(mode?13:8):mode===1?7:3);st++){const c=[];for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const X=o.x+i,Y=o.y+j;if((!i&&!j)||!inb(X,Y)||W.blk[idx(X,Y)]||(i&&j&&W.blk[idx(X,o.y)]&&W.blk[idx(o.x,Y)])||S.objs.some(q=>q!==o&&!q.gone&&q.e&&q.e[0]===X&&q.e[1]===Y)||S.heroes.some(h=>h.x===X&&h.y===Y)||homeD(X,Y)<2.5||(bn&&!mode&&W.surf[idx(X,Y)]!==1&&W.surf[idx(o.x,o.y)]===1))continue;c.push([X,Y,D?D[idx(X,Y)]:0])}
   if(!c.length)break;if(mode===1&&D[idx(o.x,o.y)]<=1)break;const n=mode?c.sort((a,b)=>mode*(a[2]-b[2]))[0]:c[Math.random()*c.length|0];if(mode===1&&n[2]>=D[idx(o.x,o.y)])break;if(bn)o.dir=DIR[(n[0]-o.x)+','+(n[1]-o.y)]??o.dir;o.x=n[0];o.y=n[1];o.e=[n[0],n[1]]}}
 for(const o of S.objs)if(o.k==='amb')ambMove(o)}
async function gopAttack(p){const h=S.heroes[p];if(h.down||S.day<3||S.objs.some(o=>o.k==='town'&&o.e[0]===h.x&&o.e[1]===h.y))return;
 const z=S.objs.find(o=>o.k==='bnd'&&!o.gone&&(o.cool||0)<=S.day&&Math.max(Math.abs(o.x-h.x),Math.abs(o.y-h.y))<=1&&gopR(h,o)<BND.pass);if(z)return meetBnd(h,z,true);if(S.day<4)return;
 const o=S.objs.find(o=>o.k==='gop'&&!o.gone&&(o.cool||0)<=S.day&&Math.max(Math.abs(o.x-h.x),Math.abs(o.y-h.y))<=1&&gopR(h,o)<GOP.attack);if(o)await meetGop(h,o,true)}
// ---------- больница и скорая ----------
const lostN=h=>Object.values(h.lost||{}).reduce((a,b)=>a+b,0);
function patch(h,share,mx){const out=[];for(const u of Object.keys(h.lost||{}).sort((a,b)=>UNITS[b].t-UNITS[a].t)){if(mx<=0)break;const n=Math.min(mx,h.lost[u],Math.max(1,Math.floor(h.lost[u]*share)));if(n<1||!addArmy(h.army,u,n))continue;h.lost[u]-=n;if(h.lost[u]<1)delete h.lost[u];mx-=n;out.push(`${UNITS[u].n}: +${n}`)}return out}
function ambMove(o){const L=S.heroes.filter(h=>!h.down&&S.players[h.i].alive&&lostN(h)>2),h=L.length&&Math.random()<.6?L[Math.random()*L.length|0]:null;const p=freeTile((x,y)=>W.surf[idx(x,y)]===1&&(!h||Math.hypot(x-h.x,y-h.y)<9))||freeTile((x,y)=>W.surf[idx(x,y)]===1);if(p){o.x=p[0];o.y=p[1];o.e=p;const i=idx(p[0]+1,p[1]);o.dir=W.surf[i]===1?(Math.random()<.5?0:8):(Math.random()<.5?4:12)}}
// ---------- пост ГАИ ----------
async function gaiStop(h,o){const p=h.i,P=S.players[p],H=P.human;if((o.t[p]||0)>=S.day)return true;const pass=d=>{o.t[p]=S.day+d;return true};
 if(!o.md||o.md[0]!==S.day)o.md=[S.day,Math.random(),Math.random(),Math.random()*GAI.length|0];const[,v,w,q]=o.md;
 if(v<.15){if(H)await UI.say('Пост ГАИ','Инспектор козырнул: «Счастливого пути!» Сегодня бесплатно.',o);return pass(0)}
 const k=h.sk.talk?.75:1,rub=Math.round(Math.min(500,150+S.day*6)*k/10)*10;let c={rub};if(w<.2)c={bot:12};else if(w<.32)c={brd:2};else if(w<.42)c={brk:2};if(!can(p,c))c={rub};
 if(!can(p,c)){if(H)await UI.say('Пост ГАИ','Взять с вас нечего. Пишите объяснительную: −3 литра хода.',o);h.fuel=Math.max(0,h.fuel-3);return pass(0)}
 const r=Object.keys(c)[0],txt=`${c[r]} ${{rub:'рублей',bot:'бутылок',brd:'доски',brk:'кирпича'}[r]}`;
 if(!H){pay(p,c);return pass(0)}
 const wk3=rub*3,b=[`Отдать ${txt}`];if(P.res.rub>=wk3)b.push(`Пропуск на неделю: ${wk3} рублей`);b.push('Развернуться');
 const a=await UI.ask('Пост ГАИ',`${GAI[q]}<br>Проезд сегодня стоит ${txt}. Можно развернуться и объехать дворами.`,b,View.fast?null:objURL(o));
 if(a===b.length-1)return false;if(a===1){P.res.rub-=wk3;Snd('coin');return pass(6)}pay(p,c);UI.fly('−'+txt,h);Snd('coin');return pass(0)}
function danger(h,g){const q=g.n*uval(UNITS[g.u])/Math.max(1,armyV(h.army,h));return q<.35?'Справитесь легко.':q<.7?'Придётся повозиться.':q<1.05?'Силы равны.':'Они сильнее вас!'}
// ---------- режим боя: ask спросить, man вручную, auto быстрый расчёт ----------
// NET: открытая партия по сети (net.js) или null. LOC: управляет ли этим районом человек за этим экраном
let NET=null;const LOC=p=>p>=0&&(NET?p===NET.me&&!!S.players[p].human:!!S.players[p].human);
const FMODE={ask:'Спрашивать',man:'Вручную',auto:'Автоматически'};
async function playFight(A,D,o){
 const hu=[A,D].filter(q=>LOC(q.p)),P=hu.map(q=>S.players[q.p]);if(View.fast)return Battle.run(A,D,o);
 let m=P.length>1?(P.every(p=>p.bm==='auto')?'auto':P.some(p=>p.bm==='man')?'man':'ask'):P[0].bm||'ask';
 const side=q=>`<p><b>${UI.esc(nameOf(q))}</b><br>${q.army.filter(Boolean).map(s=>`${UNITS[s.u].n}: ${s.n}`).join('<br>')}</p>`;
 if(m==='ask'){const v=armyV(A.army,A.h)/Math.max(1,armyV(D.army,D.h)*[1,1.25,1.4][o.siege||0]),mine=hu[0]===A?v:1/v;
  const k=await UI.ask('Как будем драться?',`<div class="two">${side(A)}${side(D)}</div>${P.length>1?'':mine>2?'Перевес за вами.':mine>1.15?'Вы немного сильнее.':mine>.87?'Силы равны.':'Противник сильнее.'}<label class="chk"><input type="checkbox" id="bm-r"> Запомнить выбор. Поменять можно в меню.</label>`,['Вручную','Автоматически']);
  m=k===1?'auto':'man';if($('bm-r')&&$('bm-r').checked)for(const p of P)p.bm=m}
 if(m!=='auto')return Battle.run(A,D,o);
 const snap=q=>({army:q.army.map(s=>s&&{...s}),mana:q.h&&q.h.mana}),b=[snap(A),snap(D)];View.fast=true;let r;try{r=await Battle.run(A,D,o)}finally{View.fast=false}
 const loss=(q,s)=>{const c={};for(const z of s.army)if(z)c[z.u]=(c[z.u]||0)+z.n;for(const z of q.army)if(z)c[z.u]-=z.n;const L=Object.keys(c).filter(u=>c[u]>0);return`<p><b>${UI.esc(nameOf(q))}</b><br>${L.map(u=>`${UNITS[u].n}: −${c[u]}`).join('<br>')||'без потерь'}</p>`};
 const win=(r==='att')===(hu[0]===A);Snd(win?'win':'lose');
 const k=await UI.ask(P.length>1?`Победа: ${UI.esc(nameOf(r==='att'?A:D))}`:win?'Победа!':'Поражение',`<div class="two">${loss(A,b[0])}${loss(D,b[1])}</div>Бой прошёл автоматически.`,NET&&[A,D].some(q=>q.p>=0&&!LOC(q.p)&&S.players[q.p].human)?['Принять итог']:['Принять итог','Переиграть вручную']);
 if(k!==1)return r;[A,D].forEach((q,i)=>{b[i].army.forEach((s,j)=>q.army[j]=s);if(q.h)q.h.mana=b[i].mana});return Battle.run(A,D,o)}
// ---------- бой ----------
async function fight(A,D,o){
 const hu=q=>LOC(q.p),far=q=>!hu(q)&&q.p>=0&&S.players[q.p].human,n0=[A,D].map(q=>q.army.reduce((a,s)=>a+(s?s.n:0),0));let r;const cnt=q=>q.army.reduce((m,s)=>{if(s)m[s.u]=(m[s.u]||0)+s.n;return m},{}),b0=[A,D].map(q=>q.h&&cnt(q));const v0=armyV(A.army),v1=armyV(D.army);
 if(hu(A)||hu(D)){if(hu(D)&&!hu(A))await UI.say('На вас напали!',`${UI.esc(S.players[D.p].name)}, ${nameOf(A)} приехал на разборку.`);r=await playFight(A,D,o)}else if(far(A)||far(D)){const f=View.fast;View.fast=true;try{r=await Battle.run(A,D,o)}finally{View.fast=f}}else r=autoFight(A,D,o);
 [A,D].forEach((q,i)=>{if(!far(q))return;const z=i?A:D,won=(r==='att')===!i,k=n0[i]-q.army.reduce((a,s)=>a+(s?s.n:0),0),P=S.players[q.p];(P.rep=P.rep||[]).push([i?'На вас нападали':'Был бой',`День ${S.day}. ${nameOf(z)}${z.p>=0?`, район «${DISTRICTS[z.p].n}»`:''} ${i?'приезжал':'встретился'} на разборку${q.h?'':` в «${nameOf(q)}»`}. ${r==='flee'?'Противник уехал.':won?'Ваши отбились.':'Ваши проиграли.'} Потери: ${k} из ${n0[i]}.`])});
 const w=r==='att'?A:D,l=r==='att'?D:A;const xp=Math.round((r==='att'?v1:v0)*1.1);
 [A,D].forEach((q,i)=>{if(!q.h)return;const L=q.h.lost||(q.h.lost={}),c=cnt(q);for(const u in b0[i]){const d=b0[i][u]-(c[u]||0);if(d>0)L[u]=(L[u]||0)+d}});
 for(const q of[A,D])if(q.h){q.h.mo=0;q.h.zel=0;q.h.kat=0;q.h.kdf=0}
 if(r==='flee'){if(A.h)downHero(A.h,1);return r}
 if(l.h)downHero(l.h,2);if(w.h&&!w.h.down)await gainXp(w.h,xp);
 if(w.p>=0&&l.p>=0)log(`${nameOf(w)} побеждает: ${nameOf(l)} отступает.`,w.p);return r}
const nameOf=q=>q.h?DISTRICTS[q.h.i].hero.n:q.name||(q.p>=0?DISTRICTS[q.p].n:'Ничьи');
function autoFight(A,D,o){const a=armyV(A.army,A.h),d=armyV(D.army,D.h)*[1,1.25,1.4][o.siege||0];const win=a*(.85+Math.random()*.3)>d;const W1=win?A:D,L=win?D:A,q=Math.min(1,Math.pow(win?d/a:a/d,1.5)*.75);
 W1.army.forEach((s,i)=>{if(s){s.n-=Math.floor(s.n*q*(.8+Math.random()*.4));if(s.n<1)W1.army[i]=null}});if(!W1.army.some(Boolean)){const b=W1.army;b[0]={u:W1.p>=0?ROSTER[W1.p][0]:'shpa',n:1}}L.army.fill(null);return win?'att':'def'}
function downHero(h,d){const t=townsOf(h.i)[0];h.down=d+1;h.fuel=0;if(t){const e=townObj(S.towns[h.i].owner===h.i?S.towns[h.i]:t).e;h.x=e[0];h.y=e[1]}}
const xpNeed=l=>Math.round(250*l*(1+l*.35));
async function gainXp(h,x){h.xp+=x;while(h.xp>=xpNeed(h.lv)){h.xp-=xpNeed(h.lv);h.lv++;if(h.lv%2)h.at++;else h.df++;const c=Object.keys(SKILLS).filter(k=>(h.sk[k]||0)<3).sort(()=>Math.random()-.5).slice(0,2);let k=c[0];
  if(LOC(h.i)&&c.length>1){const f=k=>`<b>${SKILLS[k].n} ${'I'.repeat((h.sk[k]||0)+1)}</b><br>${SKILLS[k].ad}`;k=c[await UI.ask(`${DISTRICTS[h.i].hero.n}: уровень ${h.lv}`,`Опыт не пропьёшь. +1 к ${h.lv%2?'атаке':'защите'}. Чему ещё научился?<div class="two"><p>${f(c[0])}</p><p>${f(c[1])}</p></div>`,[SKILLS[c[0]].n,SKILLS[c[1]].n],faceURL(DISTRICTS[h.i].hero,h.i))]||c[0]}
  if(k)h.sk[k]=(h.sk[k]||0)+1}}
// ---------- посещение мест ----------
const weeksL=()=>[...SEASONS[S.sea||'aut'].w,...WEEKS];
const wk=()=>Math.floor((S.day-1)/7)+1;
// миссии: логово в середине карты. o.foe кто там сейчас, полный состав в GOALS
const misV=()=>armyV(misArmy()),misR=h=>armyV(h.army,h)/Math.max(1,armyV(misO().foe)),misTalk=q=>q<.35?misOf().early:q<.7?'Маловато людей. Подкопите ещё.':q<.95?'Почти равны, но они сильнее.':q<1.25?'Силы равны, будет жарко.':'Перевес за вами. Пора!';
const misList=a=>{const c={};for(const s of a)if(s)c[s.u]=(c[s.u]||0)+s.n;return Object.keys(c).map(u=>`${UNITS[u].n}: ${c[u]}`).join('<br>')};
async function visitMis(h,o){const p=h.i,P=S.players[p],H=P.human,M=misOf()&&o===misO()?misOf():null,pic={...o,k:o.id===TEREM?placeK():o.k};
 if(!M&&S.sea!=='win')return H?UI.say('Терем Деда Мороза','Терем пустой, на двери записка: «Дед Мороз отдыхает. Приходите зимой».',o):0;
 if(!M){if(o.t[p])return H?UI.ask('Дед Мороз','«Подарок у тебя уже был. Приезжай на следующий Новый год!»',['Спасибо, дедушка'],morozURL()):0;o.t[p]=1;P.res.rub+=1000;h.mo=Math.max(h.mo||0,1);if(H){Snd('win');await UI.ask('Дед Мороз','«Стишок знаешь? Ну ладно, вижу, хороший человек». В мешке 1000 рублей и мандарины: настроение +1 до следующего боя.',['Спасибо, дедушка'],morozURL())}return}
 const bn=M.buy?misBuy(P):null;if(H){const a=await UI.ask(M.place,`${M.ask}<div class="two"><p><b>${M.foe}</b><br>${misList(o.foe)}</p><p><b>Ваша бригада</b><br>${h.army.filter(Boolean).map(s=>`${UNITS[s.u].n}: ${s.n}`).join('<br>')}</p></div>${misTalk(misR(h))}${bn?`<br>${bn.t}`:''}`,bn&&bn.ok?[M.btn,`Купить оптом: ${bn.c} руб.`,'Отъехать']:[M.btn,'Отъехать'],unitURL(M.boss));
  if(bn&&bn.ok&&a===1){P.res.rub-=bn.c;P.fl={w:wk(),n:bn.n+1,d:S.day};M.foes.forEach(([u,n],i)=>{const s=o.foe[i];if(!s||UNITS[u].boss)return;s.n-=Math.ceil(n*.1);if(s.n<=0)o.foe[i]=null});Snd('coin');log(`${DISTRICTS[p].hero.n} скупает букеты ${cyt('на Рижском рынке')}.`,p);return visitMis(h,o)}
  if(a!==0)return}
 const r=await fight({p,h,army:h.army},{p:-1,h:null,army:o.foe,name:M.foe},{});
 if(r!=='att'){log(`${DISTRICTS[p].hero.n} ${M.flog}`,p);if(H)await UI.say(M.fail[0],M.fail[1],pic);return}
 o.foe=[];S.over={w:p,t:S.mis};log(`${S.players[p].name} ${M.wlog}`,p)}
// оптовая покупка: раз в день, каждая следующая за неделю дороже на 1000
function misBuy(P){const f=P.fl&&P.fl.w===wk()?P.fl:{n:0,d:0},c=3000+1000*f.n,left=misO().foe.some(s=>s&&!UNITS[s.u].boss);if(!left)return{t:'Осталась одна Королева роз. Её деньгами не взять.'};if(f.d===S.day)return{t:'Сегодня букеты уже выкупили. Следующая партия завтра.'};return{c,n:f.n,ok:P.res.rub>=c,t:P.res.rub>=c?'Можно выкупить партию букетов: каждый десятый продавец распродастся и уйдёт домой.':`Партия букетов стоит ${c} рублей, столько пока нет.`}}
function rigaGift(h,b){const p=h.i,[,,ef,n]=b;if(ef==='mo')h.mo=(h.mo||0)+n;if(ef==='df')h.zel=(h.zel||0)+n;if(ef==='fu')h.fuel+=n;if(ef==='rub')S.players[p].res.rub+=n;if(ef==='ma')h.mana=maxMana(h);if(ef==='rel')for(const q of S.players)if(q.alive&&q.i!==p)chRel(p,q.i,n)}
async function visitRiga(h,o){const p=h.i,P=S.players[p],B=RIGAB[S.sea||'aut'],k=1.35+.1*(h.sk.trade||0);if(!P.human){if(o.t[p]!==wk()){o.t[p]=wk();rigaGift(h,B.o[Math.random()*3|0])}return}
 for(;;){if(o.t[p]===wk()){if(await UI.ask(KINDS.riga.n,`${B.ad} Подарок на этой неделе вы уже взяли, новый будет в понедельник. Но поменяться всегда можно.`,['Обмен','Уехать'],objURL(o))===0)await UI.trade(p,k,KINDS.riga.n);return}
  const a=await UI.ask(KINDS.riga.n,`${B.ad} Постоянным покупателям раз в неделю подарок, выберите один.<br>${B.o.map(q=>`<b>${q[0]}:</b> ${q[1]}.`).join('<br>')}`,[...B.o.map(q=>q[0]),'Обмен'],objURL(o));if(a===3){await UI.trade(p,k,KINDS.riga.n);return}
  o.t[p]=wk();rigaGift(h,B.o[a]);Snd('coin');UI.fly(B.o[a][1],h);return}}
async function visit(h,o){if(SPBK.includes(o.k))return visitSpb(h,o);if(o.k==='terem'||(o.k==='riga'&&S.mis==='mart'))return visitMis(h,o);if(o.k==='riga')return visitRiga(h,o);const p=h.i,P=S.players[p],H=P.human,k=o.k,Kn=KINDS[k].n;const once=(key='w')=>{const q=key==='w'?wk():1;if(o.t[p]===q)return false;o.t[p]=q;return true};
 const say=(t,b=Kn)=>H?UI.say(b,t,o):0;const give=(r,n)=>{P.res[r]+=n;if(H)UI.fly(`+${n} ${RN[r].toLowerCase()}`,h);Snd('coin')};
 if(o.g&&k!=='town'){const r=await meet(h,o,...o.e);return r}
 if(k==='res'){o.gone=1;give(o.r,o.n);return}
 if(k==='chest'){o.gone=1;const m=o.n*500+500,x=o.n*250+250;if(!H||await UI.ask('Чемодан','Кто-то забыл на обочине. Деньги себе или раздать бригаде?',[`Взять ${m} руб.`,`Раздать: ${x} опыта`])===0)give('rub',m);else await gainXp(h,x);return}
 if(k==='page'){o.gone=1;const q=learnAny(h);if(!q)return give('rub',500);Snd('spell');if(H)await UI.ask('Страница из книги примет',`Выпала из чьей-то сумки. Теперь она ваша: <b>${SPELLS[q].n}</b>.<br>${SPELLS[q].ad}`,['В книгу'],iconURL(q));return}
 if(k==='gad'){if(!H){if(once()&&P.res.rub>1500&&learnAny(h))P.res.rub-=600;return}return UI.gad(h,o)}
 if(k==='art'){o.gone=1;h.arts.push(o.a);await say(ARTS[o.a].ad+'.',ARTS[o.a].n);return}
 if(KINDS[k].mine){if(o.own!==p){if(o.own>=0&&S.st[p][o.own]!=='war'){if(!H)return;if(S.st[p][o.own]==='ally')return say('Это точка союзника. Своих не обижаем.');if(await UI.ask(Kn,`Точку держит «${DISTRICTS[o.own].n}». Забрать и начать вражду?`,['Забрать','Не надо'])!==0)return;setWar(p,o.own)}
   o.own=p;const m=KINDS[k].mine,r=Object.keys(m)[0];if(H)UI.fly(`${Kn} теперь ваш: +${m[r]} в день`,h);Snd('coin')}return}
 if(k==='town'){const t=S.towns[o.dd];if(t.owner===p){h.mana=maxMana(h);upArmy(t,h.army);upArmy(t,t.gar);if(H)await UI.town(t);return}
  const s=S.st[p][t.owner];if(s==='ally')return say('Союзники угощают чаем. Набирать людей можно только у себя.',DISTRICTS[t.i].n);if(s!=='war'){if(!H)return;if(await UI.ask(DISTRICTS[t.i].n,'Сейчас с районом мир. Начать вражду и пойти на захват?',['На захват','Развернуться'])!==0)return;setWar(p,t.owner)}
  if(t.gar.some(Boolean)){const r=await fight({p,h,army:h.army},{p:t.owner,h:null,army:t.gar,name:DISTRICTS[t.i].n},{siege:t.b.fence||0});if(r!=='att')return}
  const old=t.owner;t.owner=p;lightUp(t);t.gar.fill(null);log(`${DISTRICTS[t.i].n}: новый хозяин, ${S.players[p].name}!`,p);if(old!==p&&S.players[old].human&&!LOC(old))(S.players[old].rep=S.players[old].rep||[]).push(['Район захвачен',`День ${S.day}. «${DISTRICTS[t.i].n}» теперь держит район «${DISTRICTS[p].n}».`]);if(!townsOf(old).length){if(old!==p)S.players[old].homeless=7}
  if(H)await UI.say('Район взят',`«${DISTRICTS[t.i].n}» теперь ваш. Можно нанимать местных мастеров.`);checkEnd();return}
 // остальное: магазины и заведения
 if(k==='factory'){if(!once('1'))return say('Цех пуст, только ветер гуляет.');give('rub',3000);give('met',8);give('usd',4);await gainXp(h,400);return say('В цеху нашли 3000 рублей, 8 металла и 4 валюты.')}
 if(k==='stekl'){const n=P.res.bot,pr=22+4*(h.sk.trade||0);if(!n)return say('«Тары нет? Тогда не занимай очередь».');if(!H||await UI.ask(Kn,`Сдать ${n} ${plur(n,'бутылку','бутылки','бутылок')} по ${pr} рублей? Выйдет ${n*pr}.`,['Сдать всё','Оставить'])===0){P.res.bot=0;give('rub',n*pr)}return}
 if(k==='bulka'){if(h.mo>=2)return say('Бригада уже сыта.');h.mo=(h.mo||0)+1;return say(CITY==='spb'?'Шесть пышек в сахарной пудре и кофе с молоком из бака. +1 к настроению до следующего боя.':'Батон ещё тёплый, горбушку съели по дороге. +1 к настроению до следующего боя.')}
 if(k==='kino'){if(!H){if(once())await gainXp(h,200);return}return UI.kino(h,o)}
 if(k==='pivo'){if(!H){if(once()&&P.res.rub>1500){P.res.rub-=300;h.mo=(h.mo||0)+1}return}return UI.pivo(h,o)}
 if(k==='gastro'){if(!once())return say('Полки пустые. Завоз в понедельник.');const r=['brd','brk','met'][Math.random()*3|0];give('bot',12);give(r,3);return say(`Выбросили дефицит! 12 бутылок и 3 ${RN[r].toLowerCase()} в придачу.`)}
 if(k==='lib'){if(!once('1'))return say('Библиотекарь просит вернуть книгу.');const c=Object.keys(SKILLS).filter(q=>(h.sk[q]||0)<3);const q=c[Math.random()*c.length|0];h.sk[q]=(h.sk[q]||0)+1;return say(`Прочитали от корки до корки. Новый навык: <b>${SKILLS[q].n}</b>. ${SKILLS[q].ad}`)}
 if(k==='school'){if(!once('1'))return say('Уроки окончены.');h.df++;return say('Физрук тряхнул стариной. +1 к защите навсегда.')}
 if(k==='banya'){h.mana=maxMana(h);if(S.sea==='win'&&!h.zel){h.zel=1;return say('Попарились и нырнули в сугроб. Связи восстановлены, +1 к защите до следующего боя.')}return say('С лёгким паром! Связи восстановлены: все нужные люди тоже были тут.')}
 if(k==='azs'){const f=maxFuel(h);if(h.fuel>=f-.5)return say('Бак и так полный.');if(once()){h.fuel=f;return say('Полный бак за счёт заведения. Раз в неделю бесплатно.')}if(P.res.rub>=300&&(!H||await UI.ask(Kn,'Полный бак за 300 рублей?',['Залить','Нет'])===0)){P.res.rub-=300;h.fuel=f}return}
 if(k==='auto'){const c=1000*(1+h.bonus/2);if(h.bonus>=6)return say('Больше из этого мотора не выжать.');if(!H){if(P.res.rub>c*3){P.res.rub-=c;h.bonus+=2}return}if(P.res.rub<c)return say(`Форсировка стоит ${c} рублей. Приходите с деньгами.`);if(await UI.ask(Kn,`Перебрать мотор автобуса за ${c} рублей? +2 литра хода в день навсегда.`,['Форсировать','Потом'])===0){P.res.rub-=c;h.bonus+=2;h.fuel+=2}return}
 if(k==='apt'){if(h.zel)return say('Зелёнки уже хватает.');h.zel=1;return say('Намазали коленки зелёнкой. +1 к защите до следующего боя.')}
 if(k==='spring'){if(!once())return say('Родник отдыхает до понедельника.');h.fuel+=5;return say('Холодная, аж зубы сводит. +5 литров хода сегодня.')}
 if(k==='gai')return;
 if(k==='hosp'){if(!lostN(h))return say('Все здоровы. Главврач просит не занимать коридор.');if(o.t[p]===wk())return say('Палаты полные. Приезжайте в понедельник.');const L=patch(h,.25,10);if(!L.length)return say('В бригаде нет свободного места для выписанных.');o.t[p]=wk();return say('Кого смогли, поставили на ноги:<br>'+L.join('<br>'))}
 if(k==='amb'){if(!lostN(h))return say('«Раненых нет? Тогда не задерживайте, у нас вызов».');const L=patch(h,.1,3);if(!L.length)return say('В бригаде нет свободного места.');if(H)await UI.say(Kn,'Перевязали прямо на капоте:<br>'+L.join('<br>'),{img:View.fast?null:carSprite('#f1efe6',2,'van').c.toDataURL()});ambMove(o);return}
 if(k==='ferry'){if(!H)return;const F=FERRY[o.dd],nor=h.y===F.n;if(P.res.rub<100)return say('Паромщик ждёт 100 рублей.');if(h.fuel<3)return say('Нужно 3 литра хода. Приезжайте завтра с утра.');if(await UI.ask(Kn,'На тот берег за 100 рублей и 3 литра хода?',['Плывём','Остаться'],objURL(o))!==0)return;const ty=nor?F.s:F.n,q=S.heroes.find(z=>z!==h&&!z.down&&z.x===F.x&&z.y===ty)||S.objs.find(z=>!z.gone&&z.g&&z.e[0]===F.x&&z.e[1]===ty);if(q)return say('На том берегу занято. Паром подождёт.');P.res.rub-=100;h.fuel-=3;await View.ferry(h,o.dd,nor);h.x=F.x;h.y=ty;h.dir=nor?4:12;explore(p,h.x,h.y,eye(h));return}
 if(k==='kvas'){if(!once())return say('Бочка пустая. Новую привезут в понедельник.');if(S.sea==='win'){h.mana=Math.min(maxMana(h),h.mana+10);h.zel=(h.zel||0)+1;return say('Квас замёрз, зато продавщица налила горячего чаю. +10 связей и +1 к защите до следующего боя.')}if(S.sea==='sum'){h.mo=(h.mo||0)+2;return say('В такую жару нет ничего лучше. +2 к настроению до следующего боя!')}h.mo=(h.mo||0)+1;return say('Холодный, из большой кружки. +1 к настроению до следующего боя.')}
 if(k==='milk'){if(!once())return say('Молоко разобрали ещё в семь утра.');h.fuel+=3;return say('Налили в трёхлитровую банку. +3 литра хода сегодня.')}
 if(k==='fish'){if(!once())return say('Рыбаки на льду. То есть на берегу.');if(CITY==='spb'&&S.sea==='spr'){give('bot',15);give('rub',900);return say('Корюшка пошла! Весь ящик пахнет огурцом. 15 бутылок и рыбы на 900 рублей.')}if(S.sea==='sum'){give('bot',25);give('rub',700);return say('Лето, клюёт на голый крючок! 25 бутылок и карасей на 700 рублей.')}if(S.sea==='win'){give('rub',600);return say('Подлёдный лов: окуней продали за 600 рублей. Бутылок зимой не находят.')}give('bot',15);give('rub',400);return say('Рыбаки отдали 15 бутылок и ведро карасей, карасей продали за 400.')}
 if(k==='dacha'){if(!once())return say('Урожай собран. Приезжайте через неделю.');if(S.sea==='aut'||S.sea==='sum'){give('rub',600);h.mo=(h.mo||0)+1;return say(S.sea==='aut'?'Картошку копали всей бригадой: +600 рублей и +1 к настроению.':'Клубника, огурцы и шашлык: +600 рублей и +1 к настроению.')}give('rub',300);h.mo=(h.mo||0)+1;return say('Мешок картошки и банка огурцов: +300 рублей и +1 к настроению.')}
 if(k==='hut'){if(!H)return;explore(p,o.x,o.y,13);return say('Лесник показал все тропы.')}
 if(k==='video'){if(H)return UI.video(h);return}
 if(k==='univer'){if(H)return UI.shop(h);return}
 if(k==='rynok'||k==='hoz'||k==='stalls'){if(H)return UI.trade(p,k==='hoz'?1.25:k==='stalls'?1.1:1+.1*(h.sk.trade||0),Kn);return}
}
// ---------- кино и пивная ----------
function weekly(o,make){if(o.wd!==wk()){o.wd=wk();o.wv=make()}return o.wv}
const filmsOf=o=>weekly(o,()=>Object.keys(FILMS).sort(()=>Math.random()-.5).slice(0,3));
async function seeFilm(h,k){const p=h.i,F=FILMS[k];S.players[p].res.rub-=150;(h.film||(h.film={}))[k]=wk();
 if(F.ef==='at')h.kat=2;if(F.ef==='df')h.kdf=2;if(F.ef==='mo')h.mo=(h.mo||0)+1;if(F.ef==='ma')h.mana=maxMana(h);if(F.ef==='rel')for(const q of S.players)if(q.alive&&q.i!==p)chRel(p,q.i,6);
 Snd('win');await UI.ask(F.n,`${F.say}<br><b>${F.ad}.</b>`,['На выход'],posterURL(k));if(F.ef==='xp')await gainXp(h,250)}
const heads=h=>h.army.reduce((s,q)=>s+(q?q.n:0),0);
const barOf=o=>weekly(o,()=>{const L=Object.values(UNITS).filter(u=>u.d>=0&&u.t<4&&!u.base).sort(()=>Math.random()-.5).slice(0,2);return L.map(u=>({u:u.id,n:[0,8,5,3][u.t]+(Math.random()*[0,7,4,3][u.t]|0)}))});
// ---------- книга примет: обучение и приметы для карты ----------
function learnAny(h){const L=LEARN.filter(k=>!h.sp.includes(k));if(!L.length)return null;const k=L[Math.random()*L.length|0];h.sp.push(k);return k}
const gadOf=o=>weekly(o,()=>LEARN.slice().sort(()=>Math.random()-.5).slice(0,4));
async function castMap(h,k){const p=h.i,P=S.players[p],Q=SPELLS[k];h.ms=h.ms||{};if(h.mana<Q.m||h.ms[k]===S.day)return;
 if(k==='coin'){const t=townsOf(p).map(t=>({t,e:townObj(t).e})).sort((a,b)=>Math.hypot(a.e[0]-h.x,a.e[1]-h.y)-Math.hypot(b.e[0]-h.x,b.e[1]-h.y))[0];if(!t)return UI.say(Q.n,'Возвращаться некуда: своей базы нет.');if(S.heroes.some(q=>q!==h&&!q.down&&q.x===t.e[0]&&q.y===t.e[1]))return UI.say(Q.n,'У базы стоит чужой автобус. Монетка не сработает.');h.x=t.e[0];h.y=t.e[1];h.dir=4;explore(p,h.x,h.y,eye(h));View.focus(h.x,h.y)}
 h.mana-=Q.m;h.ms[k]=S.day;Snd('spell');
 if(k==='sit'){h.fuel+=6;UI.fly('Посидели на чемоданах: +6 литров',h)}if(k==='palm'){P.res.rub+=300;UI.fly('+300 рублей',h)}if(k==='soro'){explore(p,h.x,h.y,15);UI.fly('Сорока всё рассказала',h)}if(k==='coin')UI.fly('И снова дома',h)}
const PRICE={rub:1,bot:20,brd:180,brk:180,met:350,usd:900};
// ---------- дипломатия ----------
const relWord=(i,j)=>S.st[i][j]==='ally'?'союзники':S.st[i][j]==='war'?'враждуют':S.rel[i][j]>=30?'дружат':S.rel[i][j]<=-15?'косятся друг на друга':'живут мирно';
function chRel(i,j,d){if(i===j)return;const v=Math.max(-100,Math.min(100,S.rel[i][j]+d));S.rel[i][j]=S.rel[j][i]=v}
function setSt(i,j,s){S.st[i][j]=S.st[j][i]=s}
function setWar(i,j){if(S.st[i][j]==='ally')for(let q=0;q<ND;q++)if(q!==i)chRel(i,q,-10);setSt(i,j,'war');if(S.rel[i][j]>-40)chRel(i,j,-50);for(let q=0;q<ND;q++)if(q!==i&&q!==j){if(S.st[q][j]==='ally')chRel(i,q,-25);if(S.st[q][j]==='war')chRel(i,q,12)}log(`«${DISTRICTS[i].n}» враждует с районом «${DISTRICTS[j].n}».`,i)}
function setAlly(i,j){setSt(i,j,'ally');if(S.rel[i][j]<60)chRel(i,j,60-S.rel[i][j]);for(let q=0;q<ND;q++)if(q!==i&&q!==j&&S.st[q][j]==='war')chRel(i,q,-12);log(`Союз: «${DISTRICTS[i].n}» и «${DISTRICTS[j].n}» теперь заодно.`,i);checkEnd()}
function diplo(p,q,act,x){const P=S.players[p],h=S.heroes[p],k=1+.33*(h.sk.talk||0),A=S.players[q];
 if(act==='gift'){if((P.gift[q]||0)>S.day)return`Подарок уже был. Следующий через ${P.gift[q]-S.day} дн.`;if(P.res.rub<1000)return'Нужно 1000 рублей.';P.res.rub-=1000;A.res.rub+=1000;P.gift[q]=S.day+3;const d=Math.round((10+Math.random()*7)*k);chRel(p,q,d);return`Посидели, поговорили. Отношения +${d}.`}
 if(act==='help'){if((P.gift[q]||0)>S.day)return`Помощь уже была. Следующая через ${P.gift[q]-S.day} дн.`;if(!can(p,{brd:5,brk:5}))return'Нужно 5 досок и 5 кирпича.';pay(p,{brd:5,brk:5});P.gift[q]=S.day+3;const d=Math.round((17+Math.random()*8)*k);chRel(p,q,d);return`Починили крышу и лавочки. Отношения +${d}.`}
 if(act==='peace'||act==='ally'){if(A.human){S.offers.push({from:p,to:q,k:act});return'Предложение передано. Ответ будет на ходу соседа.'}
  if(act==='peace'){if(S.rel[p][q]>=-25){setSt(p,q,'peace');chRel(p,q,10);log(`«${DISTRICTS[p].n}» и «${DISTRICTS[q].n}» помирились.`,p);return'По рукам. Мир.'}return'«Сначала извинись по-человечески». Нужны отношения от −25.'}
  if(S.rel[p][q]>=60){setAlly(p,q);return'Скрепили рукопожатием. Союз!'}return'«Мы тебя мало знаем». Для союза нужны отношения от 60.'}
 if(act==='war'){setWar(p,q);return'Вражда объявлена.'}
 if(act==='stir'){if(P.res.usd<2)return'Нужно 2 валюты.';P.res.usd-=2;if(Math.random()<.2){chRel(p,q,-15);return'Слух раскусили. Отношения с вами −15.'}chRel(q,x,-Math.round(30*k));if(S.rel[q][x]<=-35&&S.st[q][x]!=='war'){setWar(q,x)}else if(S.rel[q][x]<30&&S.st[q][x]==='ally')setSt(q,x,'peace');return`Слух пошёл. Теперь «${DISTRICTS[q].n}» и «${DISTRICTS[x].n}»: ${relWord(q,x)}.`}}
function dailyDrift(){const L=S.players.filter(p=>p.alive).map(p=>p.i);if(L.length<3||Math.random()>.45)return;const i=L[Math.random()*L.length|0],j=L.filter(q=>q!==i)[Math.random()*(L.length-1)|0];if(S.players[i].human&&S.players[j].human)return;
 const bad=Math.random()<.5,d=8+Math.random()*10|0;chRel(i,j,bad?-d:d);log(`«${DISTRICTS[i].n}» и «${DISTRICTS[j].n}» ${(bad?QUARREL:FRIEND)[Math.random()*5|0]}.`);
 if(!S.players[i].human&&!S.players[j].human){if(S.rel[i][j]<=-45&&S.st[i][j]==='peace')setWar(i,j);else if(S.rel[i][j]>=65&&S.st[i][j]==='peace')setAlly(i,j);else if(S.rel[i][j]>-5&&S.st[i][j]==='war')setSt(i,j,'peace')}}
function checkEnd(){if(S.over)return;const L=S.players.filter(p=>p.alive);for(const p of L)if(!L.some(q=>q.i!==p.i&&S.st[p.i][q.i]!=='ally')){S.over={w:p.i,t:L.length>1?'peace':'war'};return}}
// ---------- день и неделя ----------
function newDay(){S.day++;const mon=(S.day-1)%7===0;
 for(const p of S.players){if(!p.alive)continue;const o=income(p.i);RES.forEach(k=>p.res[k]+=o[k]);const h=S.heroes[p.i];if(h.down){h.down--;if(!h.down&&!h.army.some(Boolean))h.army[0]={u:ROSTER[p.i][0],n:8}}h.fuel=h.down?0:maxFuel(h);h.mana=Math.min(maxMana(h),h.mana+5);
  if(!townsOf(p.i).length){if(--p.homeless<=0){p.alive=false;for(const q of S.objs)if(q.own===p.i)q.own=-1;log(`Бригада района «${DISTRICTS[p.i].n}» разошлась по домам.`)}}}
 S.towns.forEach(t=>{t.done=0;upArmy(t,t.gar)});
 if(mon){S.week=(S.week+1)%weeksL().length;for(const t of S.towns)for(let i=0;i<5;i++)if(t.b['dw'+(i+1)])t.av[i]+=Math.round(UNITS[ROSTER[t.i][i]].gr*(t.b.host?(t.b.host>1?2:1.5):1));
  for(const o of S.objs)if(o.g&&!o.gone)o.g.n=Math.ceil(o.g.n*1.07);S.objs=S.objs.filter(o=>o.id<1000||!o.gone);for(const h of S.heroes)for(const u in h.lost||{}){h.lost[u]=h.lost[u]>>1;if(!h.lost[u])delete h.lost[u]}
  for(let i=S.objs.filter(o=>o.k==='gop').length;i<21;i++)spawnGop();placeWorks();log(WORKS.news[Math.random()*WORKS.news.length|0]);spawnBnd();seasonDrop();S.shop=Object.keys(ARTS).sort(()=>Math.random()-.5).slice(0,3);
  for(let i=0;i<ND;i++)for(let j=0;j<ND;j++)if(i!==j&&S.st[i][j]==='ally'&&!S.players[i].human&&S.players[i].alive&&S.players[j].human){const t=townsOf(j)[0];if(t&&addArmy(t.gar,ROSTER[i][1],4))log(`Союзники прислали подмогу: 4 ${UNITS[ROSTER[i][1]].n.toLowerCase()} ждут в гарнизоне.`,i)}
  log(weeksL()[S.week])}
 if(misOf()){const M=misOf(),V=misV();if(M.daily||mon)misO().foe=misArmy();if(M.ev&&M.ev[S.day]){log(M.ev[S.day]);for(const q of S.players)if(q.human&&q.alive)(q.msg=q.msg||[]).push(M.ev[S.day])}S.rum=S.rum||{};for(const p of S.players){if(p.human||!p.alive||S.rum[p.i]||armyV(S.heroes[p.i].army,S.heroes[p.i])<V)continue;S.rum[p.i]=1;const m=`Район «${DISTRICTS[p.i].n}» собрал сильную бригаду и ${M.eye}. Поторопитесь.`;log(m);for(const q of S.players)if(q.human&&q.alive)(q.msg=q.msg||[]).push(m)}}
 gopMove();raiseBr();dailyDrift();checkEnd()}
const lightUp=t=>{if(t.b.mayak&&S.players[t.owner].human){const o=townObj(t);explore(t.owner,o.x+2,o.y+1,t.b.mayak>1?34:20)}};
// мастера: hireOf кого нанимают, upArmy повышает местных в отряде, upgrade улучшает постройку
const hireOf=(t,i)=>ROSTER[t.i][i]+(t.b['dw'+(i+1)]>1?'2':'');
function upArmy(t,a){let n=0;for(let i=0;i<a.length;i++){const s=a[i];if(!s)continue;const u=UNITS[s.u];if(u.d!==t.i||u.base||!(t.b['dw'+u.t]>1))continue;n+=s.n;const q=a.find(z=>z&&z.u===s.u+'2');if(q){q.n+=s.n;a[i]=null}else s.u+='2'}return n}
function upgrade(t,k){const U=UPG[k];if(!U||t.done||t.b[k]!==1||!can(t.owner,U.c))return false;pay(t.owner,U.c);t.b[k]=2;t.done=1;if(k==='mayak')lightUp(t);if(k.startsWith('dw')){upArmy(t,t.gar);const h=S.heroes[t.owner],e=townObj(t).e;if(!h.down&&h.x===e[0]&&h.y===e[1])upArmy(t,h.army)}return true}
function build(t,k){if(BUILD[k].only!==undefined&&BUILD[k].only!==t.i)return false;const c=(BUILD[k].c);if(t.done||t.b[k]||!can(t.owner,c)||(BUILD[k].req&&!t.b[BUILD[k].req]))return false;pay(t.owner,c);t.b[k]=1;t.done=1;if(k==='mayak')lightUp(t);if(k.startsWith('dw')){const i=+k[2]-1;t.av[i]+=UNITS[ROSTER[t.i][i]].gr}return true}
// ---------- бот ----------
async function botTurn(p){const P=S.players[p],h=S.heroes[p];await gopAttack(p);
 for(const t of townsOf(p)){const pr=['dw3','hall2','dw2','dw4','host','dw3+','hall3','fence','dw5','dw2+','dw4+','dk','dw5+','dw1+','fence+','host+','mark'];const kk=pr.find(q=>{const k=q.replace('+','');return q!==k?t.b[k]===1:!t.b[k]&&!(BUILD[k].req&&!t.b[BUILD[k].req])});if(kk){const k=kk.replace('+',''),up=k!==kk,c=(up?UPG:BUILD)[k].c;for(const r in c)if(r!=='rub'&&P.res[r]<c[r]&&P.res.rub>PRICE[r]*2*(c[r]-P.res[r])+c.rub){P.res.rub-=PRICE[r]*2*(c[r]-P.res[r]);P.res[r]=c[r]}up?upgrade(t,k):build(t,k)}
  for(let i=4;i>=0;i--){const u=UNITS[hireOf(t,i)];let n=t.av[i];for(const r in u.c)n=Math.min(n,Math.floor(P.res[r]/u.c[r]));if(n>0&&addArmy(t.gar,u.id,n)){pay(p,u.c,n);t.av[i]-=n}}}
 if(P.res.bot>40){P.res.rub+=P.res.bot*18;P.res.bot=0}
 // засиделся без дела и силён: ищет, у кого забрать район; слабый просит мира
 if(S.day>28&&S.day%7===3){const my=armyV(h.army,h),pw=q=>armyV(S.heroes[q].army,S.heroes[q])+townsOf(q).reduce((s,t)=>s+armyV(t.gar)*.5,0);const L=S.players.filter(q=>q.alive&&q.i!==p);if(!L.some(q=>S.st[p][q.i]==='war')){const v=L.filter(q=>S.st[p][q.i]!=='ally'&&S.rel[p][q.i]<45).sort((a,b)=>pw(a.i)-pw(b.i))[0];if(v&&my>pw(v.i)*.9)setWar(p,v.i)}else for(const q of L)if(S.st[p][q.i]==='war'&&!q.human&&pw(q.i)>my*2&&Math.random()<.4){setSt(p,q.i,'peace');log(`«${DISTRICTS[p].n}» и «${DISTRICTS[q.i].n}» помирились.`)}}
 if(h.down)return;const takeHome=()=>{const t=townsOf(p).find(t=>townObj(t).e[0]===h.x&&townObj(t).e[1]===h.y);if(!t)return;upArmy(t,h.army);upArmy(t,t.gar);t.gar.forEach((s,i)=>{if(s&&addArmy(h.army,s.u,s.n))t.gar[i]=null});if(S.day>7){const k=h.army.reduce((m,s,i)=>s&&(m<0||UNITS[s.u].t<UNITS[h.army[m].u].t)?i:m,-1);if(k>=0){const n=Math.floor(h.army[k].n*0.3);if(n>3){h.army[k].n-=n;addArmy(t.gar,h.army[k].u,n)}}}};
 takeHome();const bad=new Set();
 for(const[k,f]of[['sit',()=>h.fuel+=6],['palm',()=>P.res.rub+=300]])if(h.sp.includes(k)&&h.mana>=maxMana(h)*.8&&h.mana>=SPELLS[k].m+8&&(h.ms=h.ms||{})[k]!==S.day){h.mana-=SPELLS[k].m;h.ms[k]=S.day;f()}
 const lack=new Set();for(const t of townsOf(p))for(const k of['dw2','hall2','dw3','dw4','dw5'])if(!t.b[k])for(const r in BUILD[k].c)if(P.res[r]<BUILD[k].c[r])lack.add(r);
 for(let step=0;step<12&&h.fuel>1&&!S.over;step++){const T=paths(h),me=armyV(h.army,h);let best=null;const war=S.heroes.filter(q=>q.i!==p&&!q.down&&S.players[q.i].alive&&S.st[p][q.i]==='war').map(q=>({q,v:armyV(q.army,q)}));
  const cons=(x,y,v,id,foe=0)=>{if(bad.has(id))return;const d=T.D[idx(x,y)];if(d>90*N/96)return;for(const z of war)if(z.v>me*1.2&&id!=='h'+z.q.i&&Math.hypot(z.q.x-x,z.q.y-y)<9)v*=0.4;const s=v/(d+4);if(!best||s>best.s)best={s,x,y,id}};
  const gv=g=>g?g.n*uval(UNITS[g.u]):0,safe=g=>gv(g)*1.7<me;
  if(misOf()&&S.day>=60&&misR(h)>1.4)cons(...misO().e,400,'terem');
  for(const o of S.objs){if(o.gone||!o.e||!safe(o.g)||o.k==='terem'||(o.k==='riga'&&S.mis==='mart'))continue;const k=o.k,id='o'+o.id;if(h.x===o.e[0]&&h.y===o.e[1]&&!['res','chest','art','page'].includes(k))continue;if(k==='res')cons(...o.e,12,id);else if(k==='chest'||k==='art'||k==='page')cons(...o.e,18,id);else if(k==='gad'){if(P.res.rub>2500&&o.t[p]!==wk())cons(...o.e,8,id)}else if(k==='bnd')cons(...o.e,8,id);else if(k==='guard'||k==='gop')cons(...o.e,k==='gop'?6:5,id);else if(k==='amb'){if(lostN(h)>4)cons(...o.e,9,id)}else if(k==='hosp'){if(lostN(h)>8&&o.t[p]!==wk())cons(...o.e,16,id)}else if(KINDS[k].mine){if(o.own!==p&&(o.own<0||S.st[p][o.own]==='war'))cons(...o.e,Object.keys(KINDS[k].mine).some(r=>lack.has(r))?32:24,id)}
   else if(['kino','gastro','fish','dacha','kvas','pivo','riga','petrop','admir','hermit','kazan','sphinx'].includes(k)&&o.t[p]!==wk())cons(...o.e,7,id);else if(['lib','school','factory','vsad','avrora','spas'].includes(k)&&o.t[p]!==1)cons(...o.e,k==='factory'?26:12,id)
   else if(k==='town'){const t=S.towns[o.dd];if(t.owner===p){const g=armyV(t.gar),z=war.find(z=>z.v>g*1.1&&Math.hypot(z.q.x-o.e[0],z.q.y-o.e[1])<12);if(z&&me+g>z.v)cons(...o.e,60,id);else if(g>me*.25)cons(...o.e,30*Math.min(2,g/me+.4),id)}else if(S.st[p][t.owner]==='war'&&(S.day>14||!townsOf(p).length)&&armyV(t.gar)*[1.3,1.6,1.8][t.b.fence||0]<me)cons(...o.e,70,id)}}
  for(const q of S.heroes)if(q.i!==p&&!q.down&&S.players[q.i].alive&&S.st[p][q.i]==='war'&&(S.day>10||!S.players[q.i].human)&&armyV(q.army,q)*1.25<me)cons(q.x,q.y,townsOf(p).some(t=>Math.hypot(townObj(t).e[0]-q.x,townObj(t).e[1]-q.y)<14)?70:40,'h'+q.i);
  if(!best)break;const path=T.to(best.x,best.y);if(!path||!path.length){bad.add(best.id);continue}
  const vis=!View.fast&&View.me>=0&&(seen(View.me,h.x,h.y)||seen(View.me,best.x,best.y));if(vis)View.focus(h.x,h.y,true);
  const f0=h.fuel;const r=await drive(h,path,vis);bad.add(best.id);takeHome();if(!r||h.down||f0===h.fuel)break}
 // отношения: бот сам ищет мира, если слаб
 for(const q of S.players)if(q.i!==p&&q.alive&&S.st[p][q.i]!=='ally'&&q.human&&S.rel[p][q.i]>=60&&!S.offers.some(o=>o.from===p&&o.to===q.i)&&Math.random()<.3)S.offers.push({from:p,to:q.i,k:'ally'})}
