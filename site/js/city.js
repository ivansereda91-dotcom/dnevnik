// ГОРОДА. Москва живёт в data.js и world.js, здесь Петербург: названия, карта, мосты, достопримечательности.
// setCity(k) подменяет тексты и карту на лету. Город партии хранится в S.city.
const CITIES={
 msk:{n:'Москва',ad:'Чертаново, Выхино, Бутово и ещё пять районов. Одна река, деревни и леса за ней.',in:'Москва, 1994 год. Восемь районов, восемь бригадиров и восемь автобусов ЛиАЗ. Помирите город или соберите его под собой.'},
 spb:{n:'Петербург',ad:'Купчино, Сенная, Васильевский и ещё пять районов. Острова, каналы и разводные мосты через Неву.',in:'Санкт-Петербург, 1994 год. Восемь районов, острова, каналы и мосты, которые по ночам разводят. Помирите город или соберите его под собой.'}
};
const cyt=s=>CITY==='spb'?s.replace(/Рижский/g,'Кузнечный').replace(/Рижск/g,'Кузнечн'):s;
// ---------- тексты ----------
const PACK=[]; // [объект, ключ, московское значение, питерское]
const pk=(o,q)=>{for(const k in q)PACK.push([o,k,o[k],q[k]])};
[
 {n:'Купчино',sub:'Спальный район на юге, дома-корабли и универсамы',about:'Коммунальщики. Сантехник мочит, электрик бьёт током: по мокрым вдвое сильнее.',h:'Семёныч'},
 {n:'Автово',sub:'Кировский завод, проходная, три смены',about:'Работяги. Медленные, но крепкие. Сварщик поджигает, сталевара больно трогать.',h:'Кузьмич'},
 {n:'Сенная',sub:'Ларьки, баулы и шаверма у метро',about:'Торговцы. Быстрые и хитрые: отвлекают, перекупают, обсчитывают.',h:'Аркадий'},
 {n:'Озерки',sub:'Суздальские озёра, дачи и лес',about:'Дачники. Рыбак достаёт удочкой издалека, травница лечит, тракторист таранит.',h:'Дед Архип'},
 {n:'Весёлый Посёлок',sub:'Правый берег, гаражи и новостройки',about:'Автомобилисты. Сами себя чинят, кидают покрышки, таксист проедет где угодно.',h:'Лёха'},
 {n:'Васильевский',sub:'Гавань, Морской вокзал и линии вместо улиц',about:'Моряки. Матрос окатит из ведра, боцман рявкнет так, что враг забудет, куда шёл.',h:'Гаврилыч'},
 {n:'Петроградка',sub:'Кофейни в парадных, дома с башнями. Будто из будущего приехали',about:'Модники. Самокатчик самый быстрый в городе, айтишник сбивает врага с толку, тиктокер бьёт целую толпу.',h:'Всеволод'},
 {n:'Гражданка',sub:'Политех, общаги и вечная сессия',about:'Учёные люди. Студентов много и дёшево, преподаватель вызывает врага к доске, ректор отчисляет.',h:'Борис Львович'}
].forEach((q,i)=>{pk(DISTRICTS[i],{n:q.n,sub:q.sub,about:q.about});pk(DISTRICTS[i].hero,{n:q.h})});
for(const[u,a,b]of[['dvor','Дворник','Дворник-поэт'],['chel','Челнок из Финляндии','Оптовик'],['ryba','Корюшатник','Потомственный корюшатник'],['hips','Рокер','Легенда рок-клуба'],['stud','Студент-политехник','Студент 5 курса']]){pk(UNITS[u],{n:a});pk(UNITS[u+'2'],{n:b})}
pk(UNITS.hips,{an:'Квартирник'});pk(UNITS.hips2,{an:'Квартирник'});pk(UNITS.bari,{an:'Осторожно, горячо',ad:'Плещет раф издалека: обжигает ещё два хода.'});
pk(BUILD.mayak,{n:'Ростральная колонна',ad:'Огонь на колонне освещает город далеко вокруг базы: туман рассеивается на 20 клеток во все стороны.'});
pk(UPG.mayak,{n:'Ростральная колонна с газом',ad:'Факел виден на 34 клетки вместо 20.'});
pk(KINDS.bulka,{n:'Пышечная',ad:'Пышки в пудре и кофе с молоком: +1 к настроению до следующего боя.'});
pk(KINDS.pivo,{n:'Рюмочная'});pk(KINDS.univer,{n:'Гостиный двор'});pk(KINDS.riga,{n:'Кузнечный рынок'});pk(KINDS.hut,{n:'Сторожка в парке',ad:'Показывает парк вокруг.'});
pk(KINDS.fish,{ad:'Раз в неделю мешок бутылок и улов на продажу. Весной идёт корюшка.'});
pk(FILMS.lubo,{n:'Любовь на Морском вокзале'});pk(VHS.kara,{n:'Кулак из Купчина'});pk(VHS.ring,{n:'Погоня по набережной'});
{const g={};for(const k in GOALS.mart)if(typeof GOALS.mart[k]==='string')g[k]=GOALS.mart[k];const f=s=>s.replace(/Рижский/g,'Кузнечный').replace(/Рижск/g,'Кузнечн');for(const k in g)g[k]=f(g[k]);pk(GOALS.mart,g);const a=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,f(v)]));pk(GOALS.mart,{ev:a(GOALS.mart.ev)})}
pk(SEASONS.win,{w:['Неделя снегопада: дворники нарасхват.','Неделя сосулек: ходим по проезжей части.','Неделя мандаринов: парадные пахнут Новым годом.']});
pk(SEASONS.spr,{w:['Неделя корюшки: весь город пахнет огурцом.','Неделя субботника: белят поребрики и деревья.','Неделя ладожского льда: опять похолодало.']});
pk(SEASONS.sum,{w:['Неделя белых ночей: никто не спит, мосты тоже.','Неделя тополиного пуха: чихает весь район.','Неделя дач: город пустой, электрички полные.']});
pk(SEASONS.aut,{w:['Неделя ветра с залива: зонты летят по Невскому.','Неделя корабликов: вода в Неве поднялась до ступеней.','Неделя дождей: то есть обычная неделя.']});
pk(QUARREL,{2:'поспорили, шаверма или шаурма',4:'сцепились из-за слова «поребрик»'});pk(FRIEND,{0:'вместе посмотрели футбол на Петровском',5:'съели на двоих десяток пышек'});
pk(RUMOR,{3:'«Мост развели? Езжай через другой, их через Неву шесть».',5:'«Чижику монетку кинь. Останется на камне, будет везение».'});
for(const[k,t]of[['win','Навигация закрыта: мосты не разводят, а через Неву можно по льду.'],['spr','Каждый день один мост через Неву разведён, ищите объезд.'],['sum','Белые ночи: видно на 2 клетки дальше, зато разводят сразу два моста.'],['aut','Каждый день один мост через Неву разведён, ищите объезд.']])pk(SFX[k],{road:SFX[k].road.replace('По льду реки','По льду рек')+' '+t});
// кто с кем не ладит с самого начала: в Петербурге свои счёты
for(const[i,j,v]of[[0,4,-10],[1,2,-10],[2,6,-10],[2,7,-10],[0,6,-36],[1,7,-36]]){pk(RELBASE[i],{[j]:v});pk(RELBASE[j],{[i]:v})}
SMOKE.spb=[iso(.35,.42,132),iso(.95,.42,112)];
pk(RIGAB.aut,{ad:'Тыквы, соленья, мёд с карельских пасек.'});
// ---------- достопримечательности ----------
const SPBK=['isaak','petrop','admir','hermit','spas','kazan','vsad','sphinx','avrora','chizh','smolny','dom'];
Object.assign(KINDS,{dom:{decor:1},
 isaak:{n:'Исаакиевский собор',ad:'С колоннады видно полгорода. Раз в неделю.'},petrop:{n:'Петропавловская крепость',ad:'Полуденный выстрел: +2 к атаке до следующего боя. Раз в неделю.'},
 admir:{n:'Адмиралтейство',ad:'Кораблик на шпиле, попутный ветер: +6 литров хода. Раз в неделю.'},hermit:{n:'Эрмитаж',ad:'Опыт за каждый зал. Раз в неделю.'},
 spas:{n:'Спас на Крови',ad:'Восстанавливает связи, а в первый раз дарит примету.'},kazan:{n:'Казанский собор',ad:'Под колоннадой не страшно: +2 к защите до следующего боя. Раз в неделю.'},
 vsad:{n:'Медный всадник',ad:'+1 к защите навсегда.'},sphinx:{n:'Сфинксы',ad:'Загадывают загадку о городе. Раз в неделю.'},avrora:{n:'Крейсер «Аврора»',ad:'+1 к атаке навсегда.'},
 chizh:{n:'Чижик-Пыжик',ad:'Монетка на счастье, раз в день.'},smolny:{n:'Смольный собор',ad:'+4 к отношениям со всеми районами. Раз в неделю.'}});
for(const k of SPBK)if(!ART[k])ART[k]=(g,o)=>{shadow(g,.1,.1,o.w-.2,o.d-.2,30);box(g,.1,.1,o.w-.2,o.d-.2,k==='avrora'?12:34,'#d9c08a')}; // запасной вид, пока картинка грузится
const RIDDLE=[['Как в Петербурге называют шаурму?',['Шаверма','Шаурма','Донер']],['Что поставили на шпиль Адмиралтейства?',['Кораблик','Ангела','Петуха']],['Кто поставил Медного всадника?',['Екатерина Вторая','Николай Первый','Пётр Первый']],['Откуда привезли нас, сфинксов?',['Из Египта','Из Греции','Из Италии']],['Когда стреляет пушка Петропавловской крепости?',['В полдень','В полночь','На рассвете']],['Бордюр по-питерски это…',['Поребрик','Парапет','Плинтус']],['Где сидит Чижик-Пыжик?',['На Фонтанке','На Мойке','На Обводном']],['Какая рыбка весной пахнет огурцом?',['Корюшка','Килька','Плотва']],['Что летом делают по ночам с мостами?',['Разводят','Красят','Запирают']],['Как в городе называют подъезд?',['Парадная','Лестница','Крыльцо']]];
async function visitSpb(h,o){const p=h.i,P=S.players[p],H=P.human,k=o.k,K=KINDS[k],say=t=>H?UI.say(K.n,t,o):0,week=()=>{if(o.t[p]===wk())return false;o.t[p]=wk();return true},one=()=>{if(o.t[p])return false;o.t[p]=1;return true};
 if(k==='isaak'){if(!week())return say('Колоннада закрыта на обед до понедельника.');explore(p,o.x+1,o.y+1,22);return say('Двести с лишним ступеней пешком, зато сверху видно полгорода. Карта вокруг открыта.')}
 if(k==='petrop'){if(!week())return say('Пушка уже отстрелялась. Следующий выстрел для вас в понедельник.');h.kat=2;if(H)Snd('crash');return say('Ровно полдень, пушка бабахнула, голуби разлетелись. +2 к атаке до следующего боя.')}
 if(k==='admir'){if(!week())return say('Ветер стих. Подует в понедельник.');h.fuel+=6;return say('Кораблик на шпиле поймал попутный ветер. +6 литров хода сегодня.')}
 if(k==='hermit'){if(!week())return say('На этой неделе здесь уже всё посмотрели. Почти всё.');const f=!o.v0||!o.v0[p];(o.v0=o.v0||{})[p]=1;const x=f?400:200;await say(f?`Обошли сорок залов и погладили эрмитажного кота. +${x} опыта.`:`Нашли зал, где ещё не были. +${x} опыта.`);return gainXp(h,x)}
 if(k==='spas'){h.mana=maxMana(h);if(one()){const q=learnAny(h);if(q)return say(`Мозаики можно разглядывать часами. Связи восстановлены, а в книге новая примета: <b>${SPELLS[q].n}</b>.`)}return say('Леса наконец сняли, купола сияют. Связи восстановлены.')}
 if(k==='kazan'){if(!week())return say('Посидели на ступеньках, посмотрели на Невский.');h.kdf=2;return say('Под такой колоннадой чувствуешь себя за каменной стеной. +2 к защите до следующего боя.')}
 if(k==='vsad'){if(!one())return say('Пётр смотрит на Неву и вас уже запомнил.');h.df++;return say('Постояли под копытами, конь не наступил. +1 к защите навсегда.')}
 if(k==='avrora'){if(!one())return say('Экипаж драит палубу и машет вам бескозырками.');h.at++;return say('Пустили на бак к тому самому орудию. +1 к атаке навсегда.')}
 if(k==='smolny'){if(!week())return say('Тихо, бело-голубо, служба идёт.');for(const q of S.players)if(q.alive&&q.i!==p)chRel(p,q.i,4);return say('Постояли в тишине, вспомнили про соседей хорошее. +4 к отношениям со всеми районами.')}
 if(k==='chizh'){if(o.t[p]===S.day)return say('Сегодня монетку уже кидали. Приезжайте завтра.');if(P.res.rub<50)return say('Мелочи нет, а Чижик в долг не верит.');if(!H){o.t[p]=S.day;return}if(await UI.ask(K.n,'Бросить монетку на постамент? Останется лежать, значит, повезёт. Стоит 50 рублей.',['Бросить','Не сегодня'],objURL(o))!==0)return;o.t[p]=S.day;P.res.rub-=50;Snd('coin');if(Math.random()<.4){h.mo=(h.mo||0)+1;return say('Дзынь! Монетка легла Чижику под лапы. +1 к настроению до следующего боя.')}return say('Плюх. Монетка в Фонтанке, там таких много.')}
 if(k==='sphinx'){if(!week())return say('Сфинксы молчат до понедельника. Им три с лишним тысячи лет, они не спешат.');const win=()=>{P.res.rub+=800;return gainXp(h,150)};if(!H){if(Math.random()<.6)await win();return}
  const[q,a]=RIDDLE[Math.random()*RIDDLE.length|0],L=a.slice().sort(()=>Math.random()-.5),c=await UI.ask('Загадка сфинксов',q,L,objURL(o));if(L[c]===a[0]){Snd('win');UI.fly('+800 рублей, +150 опыта',h);await say('«Верно, путник. Местный, сразу видно». +800 рублей и +150 опыта.');return win()}return say(`«Неверно. Правильный ответ: ${a[0].toLowerCase()}. Приходи через неделю».`)}}
// ---------- география. Координаты карты L (96 на 96), север вверху справа ----------
const SPB={
 ch:[ // [полуширина, точки, каменные ли берега]
  [2,[[73,99],[73,88],[71,78],[69,70],[68,62],[71,54],[74,48],[72,42],[66,39],[58,39],[44,41]],1], // Нева
  [1.8,[[44,41],[40,45],[34,48],[27,52.5],[20,56.5],[12,60],[-2,62]],1], // Большая Нева
  [1.25,[[44,41],[40,39.2],[34,38],[28,36],[21,33],[14,31.5],[-2,31]],1], // Малая Нева
  [1.35,[[57,39],[56,32],[54,27],[46,23],[38,21.6],[28,20.6],[18,21],[8,23.5],[-2,26]],0], // Большая Невка
  [.72,[[56,40],[56,50],[55,56],[47,62],[36,64.5],[26,62.5],[20,57]],1], // Фонтанка
  [.62,[[56,49],[50,50],[45,53],[38,56],[30,56],[27,53]],1], // Мойка
  [.72,[[69,71],[56,72],[40,72],[26,71],[12,69],[4,68]],1], // Обводный канал
  [.7,[[98,29],[86,37],[77,47],[74,48]],0]], // Охта
 gulf:[[-4,27],[3,28],[7,31],[8,38],[7,46],[8,53],[10,57],[12,61],[11,66],[9,70],[8,76],[6,82],[3,88],[-4,91]],
 lakes:[[25,8,2.8,2],[27.5,14.6,2.1,1.3],[36,14.5,2,1.2],[14,8.5,2.6,1.7],[56,89,2.6,1.6],[40,81,2.4,1.5],[88,20,2.6,1.8],[68,20.5,2.2,1.4],[88,62,2.4,1.7],[15.5,26.4,2.2,.95],[24,88,2.2,1.5]],
 roads:[[2,4,94,4,0],[2,11,94,11,0],[2,17,94,17,0],[59,24,94,24,0],[60,31,92,31,0],[77,38,94,38,0],[80,46,94,46,0],[77,54,94,54,0],[52,62,94,62,0],[74,69,94,69,0],[9,76,94,76,0],[8,84,94,84,0],[8,92,94,92,0],
  [16,28,50,28,0],[30,34,50,34,0],[10,41,37,41,0],[10,47,29,47,0],[10,52,20,52,0],[41,47,62,47,0],[36,52,70,52,0],[28,58,66,58,0],[14,66,66,66,0],
  [10,4,10,17,0],[20,4,20,52,0],[32,4,32,17,0],[44,4,44,37,0],[54,4,54,24,0],[62,4,62,94,0],[76,4,76,44,0],[84,4,84,94,0],[92,4,92,94,0],[78,50,78,94,0],
  [36,24,36,94,0],[12,34,12,54,0],[28,39,28,47,0],[50,28,50,94,0],[44,47,44,94,0],[28,56,28,94,0],[20,61,20,94,0],[12,73,12,94,0]],
 br:[['Литейный мост',62,39],['Троицкий мост',50,40],['Мост Лейтенанта Шмидта',36,47],['Тучков мост',36,38],['Мост Александра Невского',68,62],['Володарский мост',70,76]],
 towns:[[53,86],[22,78],[45,54],[34,6],[79,71],[14,43],[38,30],[66,6]],
 marks:[['isaak',38,49,3,3],['petrop',45,35,5,3],['admir',45,44,4,2],['hermit',51,44,4,2],['spas',45,48,2,2],['kazan',51,53,3,2],['vsad',42,49,1,1],['sphinx',30,44,2,1],['chizh',54,51,1,1],['smolny',67,45,3,3],['univer',57,48,4,3],['riga',57,54,4,3],['terem',63,53,5,4]],
 ferry:[[31,49.5],[24,34.5],[32,21]]
};
let WAT=null,WCL=[],CHN=[],GLF=[],SBR=[];
const smooth=(p,n=2)=>{for(;n--;){const q=[p[0]];for(let i=0;i<p.length-1;i++){const[a,b]=[p[i],p[i+1]];q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}q.push(p[p.length-1]);p=q}return p};
const inPoly=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[d,e]=P[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const spbWild=(x,y)=>(x<42&&y<16.5)||(x<27&&y>21&&y<31)||(y>88&&x<66)||(x>85&&y<61&&y>25)||(x<9&&y>61);
const spbCen=(x,y)=>!spbWild(x,y)&&((y>42&&y<70&&x>26&&x<72)||(y>34&&y<56&&x>11&&x<42)||(y>23&&y<41&&x>27&&x<56)); // старый город: брусчатка и доходные дома
const nearWat=(x,y,R)=>{for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++)if(inb(x+i,y+j)&&WAT[idx(x+i,y+j)])return true;return false};
function spbMap(){const k=N/96,kw=Math.pow(k,.6),r=rngOf(1703+N),sc=p=>p.map(([x,y])=>[x*k,y*k]);
 CHN=SPB.ch.map(([w,p,s])=>({w:w*kw,p:smooth(sc(p)),s}));GLF=smooth(sc(SPB.gulf));LAKES=SPB.lakes.map(l=>[l[0]*k,l[1]*k,l[2]*kw,l[3]*kw]);BRIDGES=[];XP=[];
 WAT=new Uint8Array(N*N);const paint=(x,y)=>{if(inb(x,y))WAT[idx(x,y)]=1};
 for(const c of CHN)for(let i=1;i<c.p.length;i++){const[a,b]=[c.p[i-1],c.p[i]],R=c.w+.22,dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy||1;for(let y=Math.floor(Math.min(a[1],b[1])-R-1);y<=Math.max(a[1],b[1])+R+1;y++)for(let x=Math.floor(Math.min(a[0],b[0])-R-1);x<=Math.max(a[0],b[0])+R+1;x++){const u=Math.max(0,Math.min(1,((x+.5-a[0])*dx+(y+.5-a[1])*dy)/L));if(Math.hypot(x+.5-a[0]-u*dx,y+.5-a[1]-u*dy)<R)paint(x,y)}}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x+.5,Y=y+.5;if(inPoly(GLF,X,Y)||LAKES.some(l=>((X-l[0])/(l[2]+.2))**2+((Y-l[1])/(l[3]+.2))**2<1))paint(x,y)}
 const Wt=(x,y)=>inb(x,y)&&WAT[idx(x,y)];
 ROADS=SPB.roads.map(q=>[fx(q[0]),fy(q[1]),fx(q[2]),fy(q[3]),spbWild((q[0]+q[2])/2,(q[1]+q[3])/2)?1:0]).map(q=>{q=q.map((v,i)=>i<4?Math.max(1,Math.min(N-2,v)):v);const h=q[3]===q[1];while(Wt(q[0],q[1])&&(h?q[0]<q[2]:q[1]<q[3]))h?q[0]++:q[1]++;while(Wt(q[2],q[3])&&(h?q[0]<q[2]:q[1]<q[3]))h?q[2]--:q[3]--;return q});
 // мосты: где дорога идёт по воде. Именные через Неву умеют разводиться
 SBR=[];for(const q of ROADS){const h=q[3]===q[1],L=h?q[2]-q[0]:q[3]-q[1];let a=-1;for(let i=0;i<=L+1;i++){const x=h?q[0]+i:q[0],y=h?q[1]:q[1]+i,w=i<=L&&Wt(x,y);if(w&&a<0)a=i;if(!w&&a>=0){const at=h?q[0]:q[1];SBR.push({v:!h,x:h?q[0]+a:q[0],y:h?q[1]:q[1]+a,a:at+a,b:at+i,c:h?q[1]:q[0]});a=-1}}}
 for(const[n,x,y]of SPB.br){let best=null,d=99;for(const b of SBR){const m=(b.a+b.b)/2,X=b.v?b.c:m,Y=b.v?m:b.c,D=Math.hypot(X-x*k,Y-y*k);if(D<d&&b.b-b.a>1){d=D;best=b}}if(best&&d<6*k)best.n=n}
 // ---- дома и заведения ----
 const O=new Uint8Array(N*N);for(let i=0;i<N*N;i++)if(WAT[i])O[i]=3;for(const[a,b,c,d]of ROADS)for(let y=b;y<=d;y++)for(let x=a;x<=c;x++)O[idx(x,y)]=1;
 BLD=[];const mark=b=>{BLD.push(b);for(let y=b[2];y<b[2]+b[4];y++)for(let x=b[1];x<b[1]+b[3];x++)O[idx(x,y)]=2;const e=entry(b);if(e&&!O[idx(...e)])O[idx(...e)]=4};
 const ok=(x,y,w,d,f)=>{if(x<2||y<2||x+w>N-2||y+d>N-3)return false;for(let j=y-1;j<=y+d;j++)for(let i=x-1;i<=x+w;i++){const v=O[idx(i,j)],n=i>=x&&i<x+w&&j>=y&&j<y+d;if(n?v:v===2||v===4)return false}if(!f)return true;const e=f==='r'?[x+w,y+(d>>1)]:[x+(w>>1),y+d],v=O[idx(...e)];return v===0||v===1||v===4};
 const roadD=(x,y,w,d,R)=>{for(let j=y-R;j<y+d+R;j++)for(let i=x-R;i<x+w+R;i++)if(inb(i,j)&&O[idx(i,j)]===1)return true;return false};
 const reach=(x,y,w,d,f)=>{if(!f)return true;const e=f==='r'?[x+w,y+(d>>1)]:[x+(w>>1),y+d],Q=[[...e,0]],V=new Set([idx(...e)]);while(Q.length){const[a,b,n]=Q.shift();if(O[idx(a,b)]===1)return true;if(n>14)continue;for(const[i,j]of[[1,0],[0,1],[-1,0],[0,-1]]){const X=a+i,Y=b+j,k=idx(X,Y);if(!inb(X,Y)||V.has(k)||O[k]===2||O[k]===3||(X>=x&&X<x+w&&Y>=y&&Y<y+d))continue;V.add(k);Q.push([X,Y,n+1])}}return false};
 const near=(X,Y,w,d,f,R,q)=>{let b=null,m=R*R+1;for(let y=Math.max(2,Y-R|0);y<=Y+R;y++)for(let x=Math.max(2,X-R|0);x<=X+R;x++){const D=(x-X)**2+(y-Y)**2;if(D<m&&ok(x,y,w,d,f)&&(!q||q(x,y))&&reach(x,y,w,d,f)){m=D;b=[x,y]}}return b};
 const put=(k,X,Y,w,d,f,e,R=9,q)=>{const p=near(X,Y,w,d,f,R,q);if(!p){if(R>8)console.warn('spb: нет места',k,X,Y);return null}const b=[k,p[0],p[1],w,d,f,...(e?[e]:[])];mark(b);return b};
 SPB.towns.forEach(([x,y],i)=>{put('town',x*k,y*k,4,3,'f',{dd:i});const b=BLD[i];for(let j=b[2]-1;j<=b[2]+b[4]+1;j++)for(let q=b[1]-1;q<=b[1]+b[3];q++)if(!O[idx(q,j)])O[idx(q,j)]=4});
 for(const[q,x,y,w,d]of SPB.marks)put(q,Math.round(x*k),Math.round(y*k),w,d,'f');TEREM=BLD.findIndex(b=>b[0]==='terem');RIGA=BLD.findIndex(b=>b[0]==='riga');
 {let b=null;for(let y=fy(34);y<fy(45)&&!b;y++)for(let x=fx(52);x<fx(58);x++){let f=0;for(let i=0;i<4;i++)for(const j of[-1,0,1])if(O[idx(x+i,y+j)]===3)f++;if(f===12){let e=null;for(let j=y+1;j<y+9&&!e;j++)if(!O[idx(x+2,j)]||O[idx(x+2,j)]===1)e=[x+2,j];if(e){b=['avrora',x,y,4,1,'f',{en:e}];mark(b);break}}}} // «Аврора» стоит на воде, подъезд с набережной
 FERRY=[];for(const[x,y]of SPB.ferry){const ch=X=>{let a=Math.round(y*k);while(a>0&&!Wt(X,a))a--;const c=Math.round(y*k);let m=null;for(let j=0;j<7&&m===null;j++)for(const s of[1,-1])if(Wt(X,c+j*s)){m=c+j*s;break}if(m===null)return null;let n=m,s=m;while(Wt(X,n))n--;while(Wt(X,s))s++;return[n,s]};
  for(const o of[0,1,-1,2,-2,3,-3,4,-4,5]){const X=Math.round(x*k)+o,c=ch(X);if(!c||c[1]-c[0]<3||[c[0],c[1]].some(j=>O[idx(X,j)]||O[idx(X-1,j)]))continue;const dd=FERRY.length;FERRY.push({x:X,n:c[0],s:c[1],a:c[0]+1.1,b:c[1]-1.1});mark(['ferry',X-1,c[0],1,1,'r',{dd}]);mark(['ferry',X-1,c[1],1,1,'r',{dd}]);break}}
 // хозяйство вокруг каждой базы: всем поровну
 const H=BLD.slice(0,ND),D={saw:[3,2],brick:[3,2],scrap:[3,2],kiosk:[1,1],exch:[1,1],factory:[2,4],stekl:[2,2],hosp:[3,2],banya:[3,2],lib:[3,2],school:[3,3],auto:[3,2],kino:[4,3],bulka:[2,2],gastro:[3,2],apt:[2,2],video:[2,2],hoz:[3,2],rynok:[4,3],kvas:[1,1],milk:[1,1],stalls:[2,1],azs:[2,1],gad:[2,2],pivo:[3,2],fish:[2,2],hut:[2,2],spring:[1,1],dacha:[2,2]};
 const land=(b,x,y)=>{const n=Math.hypot(b[1]-x,b[2]-y)/.8|0;for(let i=1;i<n;i++){const X=b[1]+(x-b[1])*i/n|0,Y=b[2]+(y-b[2])*i/n|0;if(O[idx(X,Y)]===3)return false}return true}; // тот же берег
 H.forEach((b,i)=>{['kiosk','saw','brick','kiosk','scrap','bulka','stekl','kvas'].forEach((q,j)=>{if(q==='bulka'&&i%2)return;const[w,d]=D[q];for(let t=0;t<60;t++){const a=r()*6.283,R=(j<1?5:j<4?8:11)+r()*3+t*.12,x=b[1]+2+Math.cos(a)*R,y=b[2]+1+Math.sin(a)*R;if(x<3||y<3||x>N-6||y>N-6)continue;const p=near(x,y,w,d,'f',3,(X,Y)=>roadD(X,Y,w,d,5)&&(t>45||land(b,X,Y)));if(p){mark([q,...p,w,d,'f']);return}}})});
 const any=(q,n,zone,f='f')=>{const[w,d]=D[q];n=Math.round(n*(1+(KM()-1)*.8));for(let t=0;t<4000&&n>0;t++){const x=2+r()*(N-6)|0,y=2+r()*(N-7)|0;if(!zone(ux(x),uy(y),x,y)||!ok(x,y,w,d,f)||!roadD(x,y,w,d,6)||!reach(x,y,w,d,f))continue;if(BLD.some(b=>b[0]===q&&Math.hypot(b[1]-x,b[2]-y)<(q==='kiosk'?7:14)))continue;mark([q,x,y,w,d,f]);n--}};
 const cen=spbCen,wild=spbWild,city=(x,y)=>!wild(x,y),all=()=>true;
 {let n=Math.round(24*KM());for(let t=0,v=2;t<9000&&n>0;t++){const x=2+r()*(N-7)|0,y=2+r()*(N-6)|0;if(cen(ux(x),uy(y))&&ok(x,y,4,2)&&roadD(x,y,4,2,2)){mark(['dom',x,y,4,2,0,{v:v++%5}]);n--}}}
 any('factory',5,(x,y)=>city(x,y)&&!cen(x,y));any('pivo',3,cen);any('pivo',2,city);any('kino',4,city);any('hosp',5,city);any('rynok',3,city);any('school',3,city);any('lib',3,city);any('auto',3,city);any('gastro',4,city);any('banya',5,all);any('hoz',3,city);any('bulka',2,cen);any('apt',4,city);any('video',3,city);any('exch',5,city);
 any('fish',6,(x,y,X,Y)=>(wild(x,y)||x<16)&&nearWat(X,Y+2,3));any('dacha',6,wild);any('hut',4,wild);any('spring',4,wild);any('gad',5,all);any('azs',5,city);any('saw',3,all);any('brick',3,all);any('scrap',3,all);any('kiosk',7,city);any('kvas',4,city);any('milk',6,all);any('stalls',6,all);any('stekl',2,city);
 // посты ГАИ у мостов
 {let n=0;for(const b of SBR.filter(b=>b.n||b.b-b.a>1).concat(SBR)){if(n>=Math.round(12*Math.sqrt(KM())))break;for(const s of n%2?[-3,3]:[3,-3]){const c=s<0?b.a+s:b.b-1+s,x=b.v?b.c:c,y=b.v?c:b.c;if(!inb(x,y)||O[idx(x,y)]!==1)continue;const q=b.v?[x-1,y]:[x,y-1];if(!ok(...q,1,1)||BLD.some(z=>z[0]==='gai'&&Math.hypot(z[1]-q[0],z[2]-q[1])<8))continue;mark(['gai',...q,1,1,b.v?'r':'f']);n++;break}}}
 // жилые дома: центр в доходных домах, окраины в панельных, за городом дачи
 const cells=[];for(let y=2;y<N-4;y++)for(let x=2;x<N-5;x++)if(!O[idx(x,y)])cells.push([r(),x,y]);cells.sort((a,b)=>a[0]-b[0]);let v=0;
 for(const[,x,y]of cells){const X=ux(x),Y=uy(y);if(nearWat(x,y,0))continue;if(wild(X,Y)){if(r()<.16&&ok(x,y,2,2)&&roadD(x,y,2,2,3)){mark(['izba',x,y,2,2,0,{v:r()*8|0}]);if(r()<.7)XP.push([['garden','garden','hay','well','shed'][r()*5|0],x+2,y+(r()*2|0),r()*3|0])}continue}
  if(cen(X,Y)){if(r()<.75&&ok(x,y,4,2)&&roadD(x,y,4,2,4))mark(['dom',x,y,4,2,0,{v:v++%5}]);continue}
  if(r()<.42){const w=r()<.7?5:4;if(ok(x,y,w,2)&&roadD(x,y,w,2,4)){mark(['hr',x,y,w,2,0,{v:w===5?r()*5|0:1+(r()*3|0)}]);if(r()<.4)XP.push(['car',x+w,y+(r()*2|0),4*(r()*3|0),['#c9b98c','#6f8f9a','#7a3b30','#9fae86','#d8d2c0','#5b6f8f','#b5703a'][r()*7|0]])}}
  else if(r()<.05&&ok(x,y,5,1)&&roadD(x,y,5,1,3))mark(['garage',x,y,5,1,0,{v:r()*3|0}])}}
// ---------- разводка мостов ----------
let BRB=[]; // клетки, закрытые разведёнными мостами
const brTiles=b=>{const T=[];for(let i=b.a;i<b.b;i++)T.push(b.v?[b.c,i]:[i,b.c]);return T};
const brUp=()=>CITY==='spb'&&S&&S.brg?S.brg.map(i=>SBR[i]).filter(Boolean):[],brAt=(x,y)=>brUp().find(b=>brTiles(b).some(t=>t[0]===x&&t[1]===y));
function applyBr(){for(const i of BRB)if(W.surf[i]!==3)W.blk[i]=0;BRB=[];for(const b of brUp())for(const[x,y]of brTiles(b)){W.blk[idx(x,y)]=1;BRB.push(idx(x,y))}}
function raiseBr(){if(CITY!=='spb')return;S.brg=[];applyBr();const n={sum:2,spr:1,aut:1}[S.sea]||0,busy=new Set(S.heroes.map(h=>idx(h.x,h.y)));for(const o of S.objs)if(!o.gone&&o.e)busy.add(idx(...o.e));
 const L=SBR.map((b,i)=>i).filter(i=>SBR[i].n&&!(S.brl||[]).includes(i)&&!brTiles(SBR[i]).some(t=>busy.has(idx(...t)))).sort(()=>Math.random()-.5),need=S.objs.filter(o=>!o.gone&&o.e);
 for(const i of L){if(S.brg.length>=n)break;S.brg.push(i);applyBr();const F=flood(...S.objs[0].e);if(need.some(o=>!F[idx(...o.e)])||S.heroes.some(h=>!F[idx(h.x,h.y)])){S.brg.pop();applyBr()}}
 S.brl=S.brg.slice()}
const brText=()=>{const L=brUp().map(b=>b.n);return L.length?`Сегодня ${L.length>1?'разведены':'разведён'}: ${L.join(' и ')}.`:''};
// разведённый мост: вода на месте пролёта и две поднятые створки
function drawBr(g,b,t){const L=b.b-b.a,Q=PAL[SEA],P=(u,w,z)=>b.v?iso(b.c+w,u,z):iso(u,b.c+w,z),q=(u1,z1,u2,z2,f,s)=>poly(g,[P(u1,-.1,z1),P(u1,1.1,z1),P(u2,1.1,z2),P(u2,-.1,z2)],f,s,1),a=b.a+.25,e=b.b-.25,l=L/2-.15,A=.92+.02*Math.sin(t*.7),c=Math.cos(A)*l,h=Math.sin(A)*l*39;
 poly(g,[P(a,-.3,0),P(a,1.35,0),P(e,1.35,0),P(e,-.3,0)],Q.wt[1]);poly(g,[P(a+.2,.1,0),P(a+.2,1,0),P(e-.2,1,0),P(e-.2,.1,0)],Q.wt[2]);
 for(const u of[a,e])q(u-.25,0,u+.25,0,'#a39a90','#7d766e');
 const leaf=(u,s)=>{const top=s<0;q(u,2,u+s*c,2+h,top?Q.rd:'#46525c','#2b3238');if(top){for(let i=.12;i<.95;i+=.2){const k=i+.1;poly(g,[P(u+s*c*i,.46,2+h*i),P(u+s*c*i,.54,2+h*i),P(u+s*c*k,.54,2+h*k),P(u+s*c*k,.46,2+h*k)],'rgba(240,236,220,.85)')}}else{g.strokeStyle='#7f8d98';g.lineWidth=1.3;for(let i=.08;i<1;i+=.18){g.beginPath();g.moveTo(...P(u+s*c*i,-.08,2+h*i));g.lineTo(...P(u+s*c*(i+.09),1.08,2+h*(i+.09)));g.lineTo(...P(u+s*c*(i+.18>1?1:i+.18),-.08,2+h*Math.min(1,i+.18)));g.stroke()}}
  g.strokeStyle='#d9d4c6';g.lineWidth=1.6;for(const w of[-.1,1.1]){g.beginPath();g.moveTo(...P(u,w,6));g.lineTo(...P(u+s*c-s*.06,w,6+h));g.stroke()}const k=P(u+s*c,.5,4+h);g.fillStyle=Math.sin(t*4+u)>0?'#ff4030':'#7a1a14';g.beginPath();g.arc(k[0],k[1],2.2,0,7);g.fill()};leaf(a,1);leaf(e,-1)}
// ---------- рисование земли ----------
function spbPave(g,Q){const r=rngOf(1712),w=SEA==='win',C=w?['#d5dbe2','#dde3e9','#ccd3db']:['#b1a894','#b9b09c','#a79e8b'];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const q=r();if(!spbCen(ux(x),uy(y))||(Math.sin(x*.9+y*.5)+Math.cos(y*.8-x*.4)+(q-.5)*.5)>1.15)continue;g.fillStyle=C[q*3|0];g.fillRect(x-.02,y-.02,1.04,1.04);g.fillStyle=w?'rgba(120,130,145,.12)':'rgba(70,60,50,.14)';for(let i=1;i<4;i++){g.fillRect(x,y+i*.25,1,.02);g.fillRect(x+((i*37+x*3+y)%4)*.25,y+(i-1)*.25,.02,.25)}}}
function spbWater(g,Q){const G=(e,c)=>{g.beginPath();GLF.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fillStyle=c;g.strokeStyle=c;g.lineWidth=Math.max(.01,e*2);if(e>0)g.stroke();g.fill()},ln=(p,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()},st=SEA==='win'?['#9a8f90','#e9eef3']:['#85706a','#b3a199'];
 for(const[j,e]of[[0,.42],[1,.26],[2,.08],[3,-.1],[4,-.55]]){if(j<3)G(e,j<2?Q.bk[j]:Q.wt[0]);else{g.save();g.beginPath();GLF.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.clip();G(0,Q.wt[1]);if(j===4){g.translate(-.9,0);G(0,Q.wt[2])}g.restore()}
  for(const l of LAKES){g.fillStyle=j<2?Q.bk[j]:Q.wt[j-2];g.beginPath();g.ellipse(l[0],l[1],l[2]+e,l[3]+e,0,0,7);g.fill()}
  for(const c of CHN)if(j<4||c.w>1)ln(c.p,c.w*2+(j===4?-c.w*.9:e*2),j<2?(c.s?st:Q.bk)[j]:Q.wt[j-2])}
 if(SEA==='win'){const r=rngOf(11);for(let i=0;i<WCL.length*.7;i++){const c=WCL[r()*WCL.length|0],x=c[0]+r(),y=c[1]+r();g.fillStyle='rgba(248,251,253,.7)';g.beginPath();g.ellipse(x,y,.15+r()*.4,.07+r()*.16,r()*3,0,7);g.fill();if(i%3===0){g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=.035;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*.7,y+(r()-.5)*.7);g.stroke()}}
  for(const F of FERRY){ln([[F.x+.5,F.a+.5],[F.x+.5,F.b+.5]],1.75,'#dce8f0');ln([[F.x+.5,F.a+.5],[F.x+.5,F.b+.5]],1.45,'#4b7f92')}}}
function spbBridges(g,Q){const R=(b,u,w,l,d)=>b.v?g.fillRect(b.c+w,u,d,l):g.fillRect(u,b.c+w,l,d);for(const b of SBR){const a=b.a-.45,l=b.b-b.a+.9;g.fillStyle='rgba(20,30,40,.35)';b.v?g.fillRect(b.c+1,a+.3,.35,l-.3):g.fillRect(a+.3,b.c+1,l-.3,.35);g.fillStyle=b.n?'#a39a90':'#8f8a82';R(b,a,-.14,l,1.28);g.fillStyle=Q.rd;R(b,a,0,l,1);g.fillStyle='rgba(240,236,220,.75)';for(let u=a+.3;u<a+l;u+=1)R(b,u,.475,.5,.05)}}
function spbRails(g){for(const b of SBR){const P=(u,w,z)=>b.v?iso(b.c+w,u,z):iso(u,b.c+w,z),a=b.a-.45,e=b.b+.45;for(const s of[-.1,1.1]){g.strokeStyle=b.n?'#4f7468':'#33363b';g.lineWidth=1.5;g.beginPath();g.moveTo(...P(a,s,9));g.lineTo(...P(e,s,9));g.stroke();g.lineWidth=1.1;for(let u=a;u<=e;u+=.3){g.beginPath();g.moveTo(...P(u,s,0));g.lineTo(...P(u,s,9));g.stroke()}if(b.n)for(const u of[a+.3,(a+e)/2,e-.3]){const p=P(u,s,0);g.strokeStyle='#2f3438';g.lineWidth=1.6;g.beginPath();g.moveTo(...p);g.lineTo(p[0],p[1]-24);g.stroke();g.fillStyle='#ffe6a0';g.beginPath();g.arc(p[0],p[1]-25,2.4,0,7);g.fill()}}}}
// ---------- переключение ----------
function setCity(c){c=CITIES[c]?c:'msk';if(c===CITY)return;CITY=c;for(const q of PACK)q[0][q[1]]=q[c==='spb'?3:2];for(const k in SPR)if('ofPVyZG'.includes(k[0]))delete SPR[k];if(typeof YB!=='undefined')for(const k in YB)delete YB[k];if(c==='msk'){TEREM=BASE.TEREM;RIGA=BASE.RIGA;SBR=[];BRB=[]}}
const gcity=s=>s&&CITIES[s.city]?s.city:'msk';
const DNC={msk:DISTRICTS.map(d=>d.n),spb:DISTRICTS.map(d=>PACK.find(q=>q[0]===d&&q[1]==='n')[3])};
