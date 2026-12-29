// ОБЪЁМНАЯ ГРАФИКА: 3D-модели, заранее снятые в картинки (папка g3). Старая рисовка остаётся запасной и включается в меню.
// G3M (js/g3m.js): ключ -> [файл, x, y, ширина, высота в файле, сдвиг x, сдвиг y, ширина, высота на карте]
let G3=true;try{G3=localStorage.getItem('raion_g3')!=='0'}catch(e){}
const G3F={},G3W={}; // файлы: загруженные картинки; кто ждёт
let g3left=0;
const g3ok=im=>{try{const c=document.createElement('canvas');c.width=c.height=1;const g=c.getContext('2d');g.drawImage(im,0,0);g.getImageData(0,0,1,1);return true}catch(e){return false}};
function g3file(f){if(G3F[f])return G3F[f];g3left++;return G3F[f]=new Promise(res=>{const go=cors=>{const im=new Image();im.decoding='async';if(cors)im.crossOrigin='anonymous';im.onload=()=>{if(!g3ok(im)){if(!cors)return go(1);return end(null)}end(im)};im.onerror=()=>end(null);im.src='g3/'+f+(cors?'?c':'')},end=im=>{g3left--;if(im)G3F[f].im=im;else G3F[f].bad=1;res(im)};go(0)})}
const g3spb=key=>{if(CITY!=='spb'||key[0]!=='o')return null;const q=key.startsWith('origa')?'origa_spb_'+(SEA==='win'?'w':SEA):key+'_spb'+(SEA==='win'?'_w':'');return G3M[q]?q:null}; // питерский вид здания
function g3name(key){ // имя картинки для ключа спрайта
 const pb=g3spb(key);if(pb)return pb;
 const t=key[0];if(key.startsWith('origa'))return'origa_'+(SEA==='win'?'w':SEA);if(t==='o'||t==='y'||t==='b'){const k=SEA==='win'?key+'_w':key;return G3M[k]?k:null}
 if(t==='p'){for(const s of[SEA,'sum'])if(G3M[key+'_'+s])return key+'_'+s;return null}
 if(t==='u'&&/w[13]$/.test(key)&&!G3M[key])key=key.replace(/w[13]$/,'');
 return G3M[key]?key:null}
function g3cut(im,q,o,big){const[,sx,sy,sw,sh,x,y,w,h]=q,c=document.createElement('canvas');c.width=sw;c.height=sh;const g=c.getContext('2d',{willReadFrequently:big});g.drawImage(im,sx,sy,sw,sh,0,0,sw,sh);o.x=x;o.y=y;o.w=w;o.h=h;
 if(big){const D=g.getImageData(0,0,sw,sh).data,W=Math.floor(w),H=Math.floor(h),a=o.a=new Uint8Array(W*H),kx=sw/w,ky=sh/h;for(let v=0;v<H;v++)for(let u=0;u<W;u++)a[v*W+u]=D[((v*ky|0)*sw+(u*kx|0))*4+3]>225?255:0;o.aw=W;const d=document.createElement('canvas');d.width=sw;d.height=sh;d.getContext('2d').drawImage(c,0,0);o.c=d}else o.c=c;o.g3=1;return o}
function g3sprite(key){const n=g3name(key);if(!n)return null;const q=G3M[n],f=g3file(q[0]),big=key[0]==='o';if(f.im)return SPR[key]=g3cut(f.im,q,{},big);return{wait:f,q,big}}
// карта сезона и общие вещи загружаются до начала, бойцы по мере надобности
const g3set=()=>[...new Set(Object.keys(G3M).filter(k=>{const t=k[0],pb=k.includes('_spb');if(pb||!G3)return pb&&CITY==='spb'&&(SEA==='win')===k.endsWith('_w');return t==='b'||t==='k'||t==='w'||k==='raft'||k==='moroz'||k.startsWith('c#')||(t==='o'&&(SEA==='win')===k.endsWith('_w'))||(t==='p'&&(k.endsWith('_'+SEA)||k.endsWith('_sum')))}).map(k=>G3M[k][0]))];
function g3load(cb){if(!G3&&CITY!=='spb')return Promise.resolve();const L=g3set();let n=0;return Promise.all(L.map(f=>g3file(f).then(()=>cb&&cb(++n/L.length))))}
function g3warm(){ // после старта тихо догружаем бойцов, чтобы в бою не ждать
 if(!G3)return;const L=[...new Set((S?S.players.filter(p=>p.human).flatMap(p=>yfiles(p.i)):[]).concat(Object.keys(G3M).filter(k=>k[0]==='u').map(k=>G3M[k][0])))];let i=0;const go=()=>{if(i<L.length&&G3)g3file(L[i++]).then(()=>setTimeout(go,30))};go();go()}
function setG3(v){G3=v;try{localStorage.setItem('raion_g3',v?'1':'0')}catch(e){}for(const k in SPR)delete SPR[k];setSeason(SEA,true);if(v||CITY==='spb')g3load().then(()=>{for(const k in SPR)if(!SPR[k].g3)delete SPR[k];setSeason(SEA,true)})}
