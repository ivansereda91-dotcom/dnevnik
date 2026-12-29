// ИГРА ПО СЕТИ: партия хранится на сервере, ходы по очереди, каждый со своего телефона.
// NET = {code, tok, me, ver, wait, st} пока открыта сетевая партия, иначе null (объявлен в world.js).
(()=>{
const KEY='raion_net',NAME='raion_name',esc=UI.esc;
const mine=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}},keep=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};
const remember=(code,tok)=>{const o=mine();o[code]={tok,t:Date.now()};keep(o)},forget=code=>{const o=mine();delete o[code];keep(o)};
const sleep=t=>new Promise(r=>setTimeout(r,t));
class NetErr extends Error{constructor(s,t){super(t);this.s=s}}
async function call(m,path,{tok,json,body,gz}={}){let r;const h={};if(tok)h.Authorization='Bearer '+tok;if(json)h['Content-Type']='application/json';if(gz)h['X-Gz']='1';
 const c=new AbortController(),t=setTimeout(()=>c.abort(),25000);
 try{r=await fetch('/api/'+path,{method:m,headers:h,body:json?JSON.stringify(json):body,signal:c.signal,cache:'no-store'});const d=await r.json().catch(()=>null);if(!r.ok||!d)throw new NetErr(d&&d.error?r.status:0,d&&d.error||'Сервер не отвечает');return[d,r]}
 catch(e){throw e instanceof NetErr?e:new NetErr(0,'Нет связи с сервером')}finally{clearTimeout(t)}}
async function pack(s){const b=new Blob([JSON.stringify(s)]);if(!window.CompressionStream)return[b,false];try{return[await new Response(b.stream().pipeThrough(new CompressionStream('gzip'))).blob(),true]}catch(e){return[b,false]}}
const who=t=>{$('who').textContent=t||'';$('who').hidden=!t};
const ago=s=>s<90?'только что':s<5400?`${Math.round(s/60)} мин. назад`:s<129600?`${Math.round(s/3600)} ч. назад`:`${Math.round(s/86400)} дн. назад`;
const seatN=(st,i)=>st.seats[i]?st.seats[i].name:DNC[(st.cfg&&st.cfg.city)||CITY][i];
// город чужой партии: подменить карту и названия до того, как показывать районы
async function toCity(c){c=CITIES[c]?c:'msk';if(c===CITY)return;S=null;CT=c;await swCity(c);setSize('L',c);setSeason(SE,true);cities();sizes();seas();goals();rows()}
const link=(code,tok)=>location.origin+location.pathname+'#'+code+(tok?'.'+tok:'');
async function share(url,text){if(navigator.share&&innerWidth<900){try{await navigator.share({title:'Район на район',text,url});return''}catch(e){if(e.name==='AbortError')return''}}try{await navigator.clipboard.writeText(url);return'Ссылка скопирована.'}catch(e){return'Скопируйте ссылку из поля.'}}

// ---------- отправка партии ----------
let tail=Promise.resolve(),dirty=false;
async function push(n,opt={}){const q=new URLSearchParams({ver:n.ver,cur:S.cur,day:S.day,...opt});if(S.over||S.fin)q.set('over',1);const[body,gz]=await pack(S);
 const[st]=await call('PUT',`g/${n.code}/state?${q}`,{tok:n.tok,body,gz});n.ver=st.ver;n.st=st;return st}
// сохранение своего хода: в очередь, без повторов подряд
function save(){const n=NET;if(!n||n.wait||n.passing||dirty)return;dirty=true;tail=tail.then(async()=>{await sleep(250);dirty=false;if(NET!==n||n.wait||n.passing)return;
 try{await push(n);if(n.bad){n.bad=0;hint('Связь вернулась, ход сохранён.')}}catch(e){if(NET!==n)return;if(e.s&&e.s<500)return lost(n,e);n.bad=1;hint('Нет связи: ход пока не сохранён.');setTimeout(()=>{if(NET===n&&!n.wait&&!n.passing)save()},4000)}})}
async function lost(n,e){if(NET!==n)return;if(e.s===404){forget(n.code);NET=null;await UI.ask('Партии больше нет','Её удалили с сервера.',['Ясно']);return showStart()}
 n.wait=true;busy=true;refresh();$('battle').hidden||location.reload();let st=null;try{[st]=await call('GET','g/'+n.code,{tok:n.tok})}catch(q){}if(NET!==n)return;if(st&&st.phase==='play'&&st.cur===n.me)await UI.ask('Ход открыт на другом устройстве','Этот день уже играют там. Можно продолжить здесь с того же места.',['Играть здесь']);else await UI.ask('Партия ушла вперёд','Ход уже сделан с другого устройства или за вас сходил помощник. Показываем свежую карту.',['Ясно']);n.ver=-1;poll(n)}
// ход окончен: отдаём партию дальше
async function pass(extra){const n=NET;n.passing=true;busy=true;await tail;
 for(;;){try{await push(n,{pass:1,...extra});break}catch(e){if(NET!==n)return;if(e.s&&e.s<500){n.passing=false;return lost(n,e)}who('Нет связи. Не закрывайте игру, пробую отправить ход…');await sleep(3000)}}
 n.passing=false;who('');if(NET!==n)return;if(S.over||S.fin)return end();if(S.cur===n.me&&!(extra&&extra.quit))return begin(n);waiting(n)}
async function begin(n){n.wait=false;who('');$('b-end').textContent='Закончить день';document.title='Ваш ход! Район на район';Snd('day');await humanTurn(n.me)}
function waiting(n){n.wait=true;busy=true;View.me=n.me;View.demo=false;View.path=null;document.title='Район на район';refresh();banner(n);clearTimeout(n.t);n.t=setTimeout(()=>poll(n),1500)}
function banner(n){const st=n.st;if(!st||!n.wait)return;const s=st.seats[st.cur];who((S.players[n.me].alive?'':'Ваша бригада разошлась. ')+`Ходит ${seatN(st,st.cur)}${s&&s.on?', сейчас в игре':st.wait>90?', ждём с тех пор: '+ago(st.wait):''}`);$('b-end').textContent=`Ждём: ${seatN(st,st.cur)}`;for(const b of['b-town','b-log','b-menu'])$(b).disabled=false;$('b-town').disabled=!townsOf(n.me).length}
async function fetchS(n){const[s,r]=await call('GET',`g/${n.code}/state`,{tok:n.tok});n.ver=+r.headers.get('X-Ver');return s}
function adopt(n,s){CT=gcity(s);setSize(s.sz,CT);S=migrate(s);for(const i in n.st.seats)if(S.players[i])S.players[i].name=n.st.seats[i].name;FL=flood(...S.objs[0].e);setSeason(S.sea);View.fogDirty=true}
async function poll(n){clearTimeout(n.t);if(NET!==n||!n.wait)return;if(document.hidden){n.t=setTimeout(()=>poll(n),4000);return}
 try{const[st]=await call('GET','g/'+n.code,{tok:n.tok});if(NET!==n||!n.wait)return;n.st=st;
  if(st.ver!==n.ver){const s=await fetchS(n);if(NET!==n||!n.wait)return;if(!$('town').hidden&&$('t-out'))$('t-out').click();adopt(n,s);if(S.over||S.fin)return end();if(S.cur===n.me&&S.players[n.me].alive&&S.players[n.me].human){const d=$('dlg');if(d.open){d.onclick=d.oncancel=null;d.close()}return begin(n)}refresh()}
  if(st.expired&&st.cur!==n.me)return take(n);banner(n)}
 catch(e){if(NET!==n)return;if(e.s===404||e.s===403)return lost(n,{s:404});who('Нет связи, пробую ещё раз…')}
 n.t=setTimeout(()=>poll(n),3000)}
// сосед пропал больше чем на сутки: за него ходит бот
async function take(n){try{[n.st]=await call('POST',`g/${n.code}/take`,{tok:n.tok})}catch(e){n.t=setTimeout(()=>poll(n),4000);return}
 if(!$('town').hidden&&$('t-out'))$('t-out').click();n.passing=true;const c=S.cur,P=S.players[c];refresh();who(`${P.name} давно не заходил, за него ходит бот`);await sleep(600);P.human=false;try{await botTurn(c)}finally{P.human=true}
 explore(c,S.heroes[c].x,S.heroes[c].y,6);(P.rep=P.rep||[]).push(['За вас сходил помощник',`Вас не было больше суток, и день ${S.day} бригада прожила без вас.`]);if(S.over)return theEnd();return dayLoop()}
async function end(){const n=NET;busy=true;n.wait=true;clearTimeout(n.t);who('');document.title='Район на район';const o=S.over;if(!$('town').hidden&&$('t-out'))$('t-out').click();View.me=n.me;refresh();
 if(!o)await UI.ask('Бригады разошлись',`Продержались ${S.day} ${plur(S.day,'день','дня','дней')}. Партия окончена.`,['Ясно']);
 else{const w=S.players[o.w],G=GOALS[o.t]&&GOALS[o.t].foes?GOALS[o.t]:null,me=S.players[n.me],win=o.w===n.me||(!G&&me.alive&&w.alive&&S.st[n.me][o.w]==='ally'),N1=w.human?w.name+', ':'';Snd(win?'win':'lose');
  await UI.ask(win?(G?G.win[0]:o.t==='peace'?'Город помирился':'Весь город ваш'):`Победа за районом «${DISTRICTS[o.w].n}»`,`${G?(win?G.win[1]+' ':''):''}Побеждает ${esc(N1)}«${DISTRICTS[o.w].n}». День ${S.day}.`,['Ясно'],G?misPic():null)}
 leave()}
function leave(){const n=NET;if(n)clearTimeout(n.t);NET=null;S=null;busy=false;who('');$('b-end').textContent='Закончить день';document.title='Район на район';history.replaceState(null,'',location.pathname);showStart()}

// ---------- вход в партию ----------
async function open(code,tok){let st;try{[st]=await call('GET','g/'+code,{tok})}catch(e){if(e.s===404)forget(code);await UI.ask('Не получилось',esc(e.message)+'.',['Ясно']);return list()}
 if(tok&&st.me===null){forget(code);tok=null}history.replaceState(null,'','#'+code);if(st.phase==='lobby')await toCity(st.cfg.city);if(!tok)return st.phase==='lobby'?join(st):(await UI.ask('Партия уже идёт','Войти в неё может только тот, кто сел за руль до старта. Если вы играли с другого устройства, откройте там меню и возьмите личную ссылку.',['Ясно']),history.replaceState(null,'',location.pathname));
 remember(code,tok);if(st.phase==='lobby')return lobby(st,tok);
 const n={code,tok,me:st.me,ver:-1,wait:true,st};UI.open('<h2>Открываем партию</h2><p>Рисуем карту…</p>');$('dlg').oncancel=e=>e.preventDefault();await sleep(60);
 try{const s=await fetchS(n);await swCity(gcity(s));NET=n;adopt(n,s)}catch(e){NET=null;$('dlg').close();await UI.ask('Не получилось',esc(e.message)+'.',['Ясно']);return list()}
 $('dlg').oncancel=null;$('dlg').close();$('start').hidden=true;View.me=n.me;View.demo=false;const h=S.heroes[n.me];View.focus(h.x,h.y);View.fogDirty=true;
 if(S.over||S.fin)return end();if(S.cur===n.me&&S.players[n.me].alive&&S.players[n.me].human)return begin(n);waiting(n)}
const seatBtns=(st,sel)=>`<div class="seats">${DISTRICTS.map((d,i)=>{const s=st&&st.seats[i];return`<button data-s="${i}" class="${sel===i?'go':''}" ${s?'disabled':''} aria-pressed="${sel===i}"><img src="${faceURL(d.hero,i)}" alt=""><span>${d.n}<small>${s?esc(s.name):'свободен'}</small></span></button>`}).join('')}</div>`;
const cfgText=c=>`${CITIES[c.city||'msk'].n}. ${GOALS[c.mis]?GOALS[c.mis].n:''}. Карта ${c.sz}, ${{win:'зима',spr:'весна',sum:'лето',aut:'осень'}[c.sea]}.`;
// имя и район: общий бланк для создателя и гостей
function form(title,note,st,btn,send){return new Promise(done=>{let sel=DISTRICTS.findIndex((d,i)=>!(st&&st.seats[i])),nm='',msg='';try{nm=localStorage.getItem(NAME)||''}catch(e){}const d=$('dlg');
 const paint=()=>{UI.open(`<h2>${title}</h2><p>${note}</p><label class="nm">Ваше имя<input id="nn" maxlength="16" value="${esc(nm)}" autocomplete="nickname"></label><h3>Ваш район</h3>${seatBtns(st,sel)}<p class="err" role="alert">${esc(msg)}</p><div class="acts"><button class="go" data-ok>${btn}</button><button data-x>Назад</button></div>`,1);d.oninput=e=>{nm=e.target.value}};paint();
 const end=v=>{d.onclick=d.oncancel=d.oninput=null;d.close();done(v)};d.oncancel=e=>{e.preventDefault();end(null)};
 d.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x!==undefined)return end(null);if(b.dataset.s!==undefined){sel=+b.dataset.s;const y=d.firstChild.scrollTop;paint();d.firstChild.scrollTop=y;return}
  if(!nm.trim()){msg='Впишите имя.';paint();return $('nn').focus()}b.disabled=true;try{localStorage.setItem(NAME,nm.trim())}catch(e){}try{end(await send(nm.trim(),sel))}catch(e){msg=e.message+'.';if(st&&e.s===409)try{[st]=await call('GET','g/'+st.code);if(st.seats[sel])sel=DISTRICTS.findIndex((d,i)=>!st.seats[i])}catch(q){}paint()}}})}
async function create(){const r=await form('Партия по сети',`${esc(cfgText({city:CT,sz:SZ,sea:SE,mis:GO}))} Поменять можно в меню за этим окном.`,null,'Создать партию',async(name,i)=>(await call('POST','new',{json:{city:CT,sz:SZ,sea:SE,mis:GO,name,i}}))[0]);if(!r)return;remember(r.code,r.tok);history.replaceState(null,'','#'+r.code);lobby(r,r.tok)}
async function join(st){const host=st.seats[st.host];const r=await form('Вас зовут в игру',`${esc(host?host.name:'Друг')} собирает партию. ${esc(cfgText(st.cfg))}`,st,'Сесть за руль',async(name,i)=>(await call('POST',`g/${st.code}/join`,{json:{name,i}}))[0]);if(!r)return history.replaceState(null,'',location.pathname);remember(r.code,r.tok);lobby(r,r.tok)}
// сбор игроков
function lobby(st,tok){const d=$('dlg'),code=st.code;let msg='',live=true,last='';
 const paint=()=>{const n=Object.keys(st.seats).length,host=st.me===st.host;UI.open(`<h2>Сбор игроков</h2><p>${esc(cfgText(st.cfg))} Отправьте друзьям ссылку: они впишут имя и выберут район. Остальные районы возьмут боты.</p><div class="lnk"><input id="nl" readonly value="${esc(link(code))}" aria-label="Ссылка-приглашение"><button class="go" data-l>Позвать друзей</button></div><p class="err" role="status">${esc(msg)}</p><ul class="who">${Object.keys(st.seats).map(i=>`<li><img src="${faceURL(DISTRICTS[i].hero,+i)}" alt=""><span><b>${esc(st.seats[i].name)}</b>${+i===st.me?', это вы':''}<br>${DISTRICTS[i].n}${+i===st.host?', собирает партию':''}</span><em class="${st.seats[i].on?'on':''}">${st.seats[i].on?'на связи':'вышел'}</em></li>`).join('')}</ul><div class="acts">${host?`<button class="go" data-go ${n<2?'disabled':''}>${n<2?'Ждём друзей':'Начать партию'}</button>`:'<p>Партию начнёт тот, кто её собрал.</p>'}<button data-x>В меню</button><button data-q>${host?'Отменить партию':'Выйти из партии'}</button></div>`,1)};
 const stop=()=>{live=false;d.onclick=d.oncancel=null;d.close()};paint();last=JSON.stringify(st.seats);
 d.oncancel=e=>{e.preventDefault();stop();list();history.replaceState(null,'',location.pathname)};
 d.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.l!==undefined){msg=await share(link(code),'Заводи автобус, играем район на район');if(live)paint();return}if(b.dataset.x!==undefined)return d.oncancel(e);
  if(b.dataset.q!==undefined){if(!b.dataset.sure){b.dataset.sure=1;b.textContent=st.me===st.host?'Точно отменить?':'Точно выйти?';return}b.disabled=true;try{await call('POST',`g/${code}/leave`,{tok,json:{}});forget(code);d.oncancel(e)}catch(q){msg=q.message+'.';paint()}return}
  if(b.dataset.go!==undefined){live=false;b.disabled=true;b.textContent='Рисуем карту…';await sleep(60);try{[st]=await call('GET','g/'+code,{tok});const c=st.cfg;await swCity(c.city||'msk');CT=c.city||'msk';setSize(c.sz,CT);newGame(CFG.map((q,i)=>({human:!!st.seats[i],name:seatN(st,i),col:PAINT[PDEF[i]][0]})),c.sea,c.mis);S.cur=S.players.findIndex(p=>p.human);setSeason(c.sea);
    const n={code,tok,me:st.me,ver:st.ver,wait:false,st};await push(n,{pass:1});d.onclick=d.oncancel=null;d.close();NET=n;$('start').hidden=true;View.me=n.me;View.demo=false;const h=S.heroes[n.me];View.focus(h.x,h.y);View.fogDirty=true;S.cur===n.me?begin(n):waiting(n)}
   catch(q){S=null;live=true;msg=(q instanceof NetErr?q.message:'Не получилось начать')+'.';paint();tick()}}};
 const tick=async()=>{await sleep(2500);if(!live)return;if(!document.hidden)try{const[s]=await call('GET','g/'+code,{tok});if(!live)return;st=s;if(st.phase!=='lobby'){stop();return open(code,tok)}const k=JSON.stringify(st.seats);if(k!==last){last=k;paint()}}catch(e){if(!live)return;if(e.s===404){stop();forget(code);history.replaceState(null,'',location.pathname);await UI.ask('Партию отменили','Тот, кто её собирал, передумал.',['Ясно']);return list()}}tick()};tick()}

// ---------- список партий в главном меню ----------
let lt=0;async function list(){const box=$('nets');if(!box)return;const o=mine(),id=++lt,K=Object.keys(o).sort((a,b)=>o[b].t-o[a].t).slice(0,8);const R=(await Promise.all(K.map(async c=>{try{return(await call('GET','g/'+c,{tok:o[c].tok}))[0]}catch(e){if(e.s===404)forget(c);return e.s===404?null:{code:c,off:1}}}))).filter(Boolean);if(id!==lt)return;
 $('netl').innerHTML=R.map(s=>{const L=s.off?'Нет связи':Object.keys(s.seats).map(i=>s.seats[i].name).join(', '),m=s.off?'':s.phase==='lobby'?'Собираем игроков':s.phase==='over'?'Окончена':s.cur===s.me?`Ваш ход, день ${s.day}`:`Ходит ${seatN(s,s.cur)}, день ${s.day}`;return`<div class="ng"><p><b>${esc(L)}</b><br>${esc(m)}</p><button data-c="${s.code}" class="${s.cur===s.me&&s.phase==='play'?'go':''}">${s.phase==='over'?'Итог':'Войти'}</button>${s.phase==='over'?`<button data-f="${s.code}">Убрать</button>`:''}</div>`}).join('')}
const show0=showStart;showStart=function(){show0();if(!$('nets')){const c=document.querySelector('#start .card'),b=document.createElement('div');b.id='nets';b.innerHTML='<h3>Игра с друзьями по сети</h3><p>Каждый ходит со своего телефона, по очереди. Одновременно сидеть в игре не нужно. Сначала выберите ниже город, цель, размер карты и время года, потом собирайте партию.</p><div id="netl"></div><button class="go" id="n-new">Собрать партию</button>';c.insertBefore(b,c.querySelector('h3'));$('n-new').onclick=create;$('netl').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.f){forget(b.dataset.f);return list()}b.disabled=true;open(b.dataset.c,mine()[b.dataset.c].tok)}}list()};

// ---------- пока ходит сосед: двор можно посмотреть, новости и меню работают ----------
document.querySelector('#side nav').addEventListener('click',e=>{const n=NET,b=e.target.closest('button');if(!n||!n.wait||!b||n.passing)return;e.stopPropagation();e.preventDefault();if(b.id==='b-log')UI.news().then(()=>banner(n));if(b.id==='b-menu')UI.menu().then(()=>banner(n));if(b.id==='b-town'){const t=townsOf(n.me)[0];if(t)UI.town(t).then(()=>banner(n))}},true);
$('town').addEventListener('click',e=>{if(!NET||!NET.wait)return;const b=e.target.closest('button');if(!b||b.id==='t-out')return;e.stopPropagation();e.preventDefault();let q=$('t-ro');if(!q){q=document.createElement('p');q.id='t-ro';q.textContent='Строить и нанимать можно в свой ход.';$('town').querySelector('header').after(q)}},true);
const menu0=UI.menu;UI.menu=()=>{const p=menu0();if(!NET)return p;const n=NET,d=$('dlg'),on=d.onclick;let msg='';
 const extra=()=>{if(!NET||!d.open)return;const x=d.querySelector('[data-n]');if(!x)return;x.textContent='Выйти в главное меню';if(n.wait)d.querySelector('.seg')?.remove();const b=document.createElement('div');b.className='nm2';b.innerHTML=`<h3>Партия по сети</h3><p>${Object.keys(n.st.seats).map(i=>`${esc(n.st.seats[i].name)} (${DISTRICTS[i].n})`).join(', ')}</p><div class="acts"><button data-dev>Личная ссылка для другого устройства</button>${n.wait?'':'<button data-bot>Отдать мой район боту</button>'}</div><p role="status">${esc(msg)}</p>`;d.firstChild.insertBefore(b,d.firstChild.children[1])};
 extra();d.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.dev!==undefined){try{await navigator.clipboard.writeText(link(n.code,n.tok));msg='Скопировано. Это ваш личный вход: откройте ссылку на своём устройстве и никому не отдавайте.'}catch(q){msg='Скопируйте вручную: '+link(n.code,n.tok)}d.querySelector('.nm2').remove();return extra()}
  if(b.dataset.bot!==undefined){d.onclick=d.oncancel=null;d.close();const k=await UI.ask('Отдать район боту?','Дальше за вас будет играть бот. Вернуться за руль уже не получится.',['Остаться','Отдать']);if(k===1){S.players[n.me].human=false;n.quit=1;forget(n.code);endDay()}return}
  if(b.dataset.n!==undefined){d.onclick=d.oncancel=null;d.close();if(!n.wait)save();await tail;return leave()}
  await on(e);extra()};return p};

// связи с игрой
window.Net={save,pass:()=>{const q=NET.quit;return pass(q?{quit:1}:undefined).then(()=>{if(q&&NET)leave()})},end};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&NET&&NET.wait&&!NET.passing)poll(NET)});
const hash=()=>{const m=/^#([0-9A-Z]{7})(?:\.([\w-]{20,40}))?$/.exec(location.hash);if(!m||NET)return;const t=m[2]||(mine()[m[1]]||{}).tok;open(m[1],t)};
addEventListener('hashchange',hash);const w=setInterval(()=>{if(window.ready&&!$('start').hidden){clearInterval(w);hash()}},120);
})();
