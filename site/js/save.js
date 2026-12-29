// СОХРАНЕНИЯ: ячейки в памяти браузера, автокопия прошлой партии, перенос файлом. Партия по сети хранится на сервере.
const SAVMAX=8,SVI='raion_slots',SVK=id=>'raion_s_'+id;
// разведка занимает больше всего места, поэтому пишем её длинами полос
const packE=e=>{if(e[0]==='~')return e;const o=[];let c='0',n=0;for(const q of e){if(q===c)n++;else{o.push(n.toString(36));c=q;n=1}}o.push(n.toString(36));return'~'+o.join(',')};
const unpackE=e=>{if(e[0]!=='~')return e;let c=0,o='';for(const n of e.slice(1).split(','))o+=String(c++%2).repeat(parseInt(n,36)||0);return o};
const packS=s=>({...s,expl:s.expl.map(packE)}),unpackS=s=>{s.expl=s.expl.map(unpackE);return s};
const goodS=s=>!!(s&&s.v===1&&!s.over&&Array.isArray(s.players)&&s.players.length>=6&&Array.isArray(s.heroes)&&Array.isArray(s.towns)&&Array.isArray(s.objs)&&Array.isArray(s.expl));
const savList=()=>{try{const L=JSON.parse(localStorage.getItem(SVI));return Array.isArray(L)?L:[]}catch(e){return[]}};
const savMeta=s=>{const h=s.players.filter(p=>p.human&&p.alive),i=(s.players[s.cur]&&s.players[s.cur].human?s.cur:h.length?h[0].i:0),c=gcity(s);return{city:c,sz:s.sz||'L',sea:s.sea||'aut',day:s.day,d:DNC[c][i],hu:h.length}};
const savTitle=m=>`${m.d}, день ${m.day}`;
function savPut(id,nm,s){const L=savList().filter(q=>q.id!==id),m={id,nm:nm||savTitle(savMeta(s)),t:Date.now(),...savMeta(s)},old=localStorage.getItem(SVK(id));
 try{localStorage.setItem(SVK(id),JSON.stringify(packS(s)));localStorage.setItem(SVI,JSON.stringify([m,...L]));return m}catch(e){try{old===null?localStorage.removeItem(SVK(id)):localStorage.setItem(SVK(id),old)}catch(q){}return null}}
const savGet=id=>{try{const s=unpackS(JSON.parse(localStorage.getItem(SVK(id))));return goodS(s)?s:null}catch(e){return null}};
const savDel=id=>{try{localStorage.removeItem(SVK(id));localStorage.setItem(SVI,JSON.stringify(savList().filter(q=>q.id!==id)))}catch(e){}};
// новая партия или загрузка не должны затирать текущую: прежняя остаётся автокопией
function savStash(){const s=load();if(s)savPut('prev','',s)}
const savFree=()=>{const L=savList().filter(q=>q.id!=='prev').map(q=>q.id);for(let i=1;i<=SAVMAX;i++)if(!L.includes('n'+i))return'n'+i;return null};
async function savPlay(s){savStash();if($('town')&&!$('town').hidden)$('town').hidden=true;busy=true;UI.open('<h2>Загружаем партию</h2><p>Рисуем карту…</p>');const d=$('dlg');d.oncancel=e=>e.preventDefault();await new Promise(r=>setTimeout(r,60));
 try{const c=gcity(s);await swCity(c);CT=c;try{localStorage.setItem('raion_city',c)}catch(e){}setSize(s.sz,c);d.oncancel=null;d.close();busy=false;resume(s)}catch(e){console.error(e);d.oncancel=null;if(d.open)d.close();busy=false;S=null;await UI.ask('Не получилось','Эта запись повреждена, открыть её нельзя. Остальные партии целы.',['Ясно']);showStart()}}
// ---------- файл ----------
const TR={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'c',ч:'ch',ш:'sh',щ:'sch',ы:'y',э:'e',ю:'yu',я:'ya'};
async function savFile(s,nm){const f=('raion-'+nm.toLowerCase().replace(/./g,c=>TR[c]??(/[a-z0-9]/.test(c)?c:c==='ь'||c==='ъ'?'':'-'))).replace(/-+/g,'-').replace(/-$/,'').slice(0,60)+'.json',b=new Blob([JSON.stringify({raion:1,nm,s:packS(s)})],{type:'application/json'});
 try{const F=new File([b],f,{type:b.type});if(innerWidth<900&&navigator.canShare&&navigator.canShare({files:[F]})){await navigator.share({files:[F]});return'Файл отправлен туда, куда вы выбрали.'}}catch(e){if(e.name==='AbortError')return''}
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return`Сохраняем файл ${f}. Если загрузка не началась, браузер её запретил: откройте игру в обычном браузере.`}
// чужой файл: убираем всё, что могло бы попасть на страницу как разметка
const savClean=v=>typeof v==='string'?v.replace(/[<>&"'`]/g,''):Array.isArray(v)?v.map(savClean):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,q])=>[savClean(k),savClean(q)])):v;
async function savOpen(file){if(!file||file.size>6e6)return null;try{const o=savClean(JSON.parse(await file.text()));if(!o||o.raion!==1||!goodS(o.s))return null;const s=unpackS(o.s),n={L:96,XL:132,XXL:168}[s.sz];if(!n||s.players.length!==ND||s.heroes.length!==ND||s.towns.length!==ND||s.expl.length!==ND||s.expl.some(e=>e.length!==n*n)||!Number.isInteger(s.day)||!Number.isInteger(s.cur)||!s.players[s.cur]||!s.players[s.cur].human)return null;return{s,nm:String(o.nm||'').slice(0,40)}}catch(e){return null}}
// ---------- окно ----------
const savWhen=t=>{const d=new Date(t),n=new Date(),h=d.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'});return d.toDateString()===n.toDateString()?`сегодня в ${h}`:`${d.toLocaleDateString('ru',{day:'numeric',month:'long'})}, ${h}`};
UI.saves=()=>{const inG=!!S&&View.me>=0&&$('start').hidden&&!(typeof NET!=='undefined'&&NET);let msg='',nm=inG?savTitle(savMeta(S)):'',sure='';
 const name=q=>UI.esc(q.nm),card=q=>`<div class="nb sv"><img src="g3/city_${q.city==='spb'?'spb':'msk'}.webp" alt=""><div><h3>${q.id==='prev'?'Автокопия: ':''}${name(q)}</h3><p>${CITIES[q.city]?CITIES[q.city].n:''}, карта ${UI.esc(q.sz)}, ${(SEASONS[q.sea]||SEASONS.aut).n.toLowerCase()}. ${UI.esc(q.d)}, день ${+q.day}.<br>Сохранено ${savWhen(+q.t)}.</p></div><div class="acts"><button class="go" data-l="${q.id}">Загрузить</button>${inG&&q.id!=='prev'?`<button data-w="${q.id}">${sure==='w'+q.id?'Точно записать поверх?':'Записать поверх'}</button>`:''}<button data-f="${q.id}">В файл</button><button data-d="${q.id}">${sure==='d'+q.id?'Точно удалить?':'Удалить'}</button></div></div>`;
 return UI.panel(()=>{const L=savList();setTimeout(()=>{const i=$('sv-n'),f=$('sv-f');if(i)i.oninput=()=>{nm=i.value};if(f)f.onchange=async()=>{const r=await savOpen(f.files[0]);if(!r){msg='Это не сохранение игры, или файл повреждён.';return $('sv-r').click()}const id=savFree();if(!id){msg=`Все ${SAVMAX} мест заняты. Удалите одну запись и откройте файл ещё раз.`;return $('sv-r').click()}msg=savPut(id,r.nm,r.s)?'Партия из файла добавлена в список. Нажмите «Загрузить».':'В памяти браузера не хватило места.';$('sv-r').click()}});
  return`<h2>Сохранения</h2><p>Игра и сама запоминает каждый ход. Здесь можно оставить запись, чтобы вернуться к этому дню.</p><p class="svm" role="status">${UI.esc(msg)}</p>${inG?`<label class="svn">Название<input id="sv-n" maxlength="40" value="${UI.esc(nm)}"></label><div class="acts"><button class="go" data-new>Сохранить партию</button></div>`:''}<h3 style="margin-top:18px">Записи: ${L.filter(q=>q.id!=='prev').length} из ${SAVMAX}</h3>${L.map(card).join('')||'<p>Пока пусто.</p>'}<input id="sv-f" type="file" accept=".json,application/json" hidden><button id="sv-r" hidden></button><p>Записи хранятся в этом браузере. Чтобы перенести партию на другое устройство или не потерять её при очистке браузера, сохраните её в файл.</p><div class="acts"><button data-o>Открыть из файла</button><button data-x>Закрыть</button></div>`},async(b,pt,end)=>{const a=b.dataset,was=sure;sure='';if(b.id!=='sv-r')msg='';
  if(a.new!==undefined){const id=savFree();if(!id)msg=`Все ${SAVMAX} мест заняты. Запишите поверх одной из записей или удалите лишнюю.`;else if(savPut(id,nm.trim(),S)){msg='Сохранено.';Snd('coin')}else msg='В памяти браузера не хватило места. Удалите старую запись или сохраните в файл.'}
  if(a.w){if(was!=='w'+a.w)sure='w'+a.w;else{msg=savPut(a.w,nm.trim(),S)?'Записано поверх.':'В памяти браузера не хватило места.';Snd('coin')}}
  if(a.d){if(was!=='d'+a.d)sure='d'+a.d;else{savDel(a.d);msg='Запись удалена.'}}
  if(a.f){const s=savGet(a.f),q=savList().find(z=>z.id===a.f);msg=s?await savFile(s,q.nm):'Эту запись прочитать не получилось.'}
  if(a.o!==undefined){$('sv-f').click();return}
  if(a.l){const s=savGet(a.l);if(!s)msg='Эту запись прочитать не получилось.';else{end();return savPlay(s)}}
  if($('dlg').open)pt()})};
function savBtns(){const s=load(),n=savList().length;$('s-cont').hidden=!s;if(s)$('s-cont').textContent='Продолжить: '+savTitle(savMeta(s));$('s-sav').textContent=n?`Сохранения (${n})`:'Сохранения'}
$('s-sav').onclick=()=>UI.saves().then(()=>{if(!$('start').hidden)savBtns()});
