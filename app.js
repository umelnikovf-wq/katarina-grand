// Прототип: все данные лежат здесь, прогресс хранится в браузере. База и оплата не подключены.
// Каждый текст записан на трёх языках: t(украинский, русский, английский)
const INSTA='https://www.instagram.com/katarinagrandbrows_/';
let store={}; try{store=JSON.parse(localStorage.getItem('kg-proto'))||{}}catch{}
const S={lang:'ua',done:[],hw:'none',checks:[],...store};
const LANGS={ua:['UA','Українська','uk'],ru:['RU','Русский','ru'],en:['EN','English','en']};
if(!LANGS[S.lang])S.lang='ua';
let photo=null, point=0, showRev=false;
const save=()=>{try{localStorage.setItem('kg-proto',JSON.stringify(S))}catch{}};
const t=(ua,ru,en)=>({ua,ru,en})[S.lang];
const T=p=>t(...p);
const hand=s=>s.split('<br>').map(l=>{const o=SCRIPT[l];return o?`<svg class="hand" viewBox="0 -780 ${o[0]} 1120" style="width:${(o[0]/1000).toFixed(3)}em" role="img" aria-label="${l}"><path d="${o[1]}"/></svg>`:l}).join('<br>');

const MODS=[
 {n:['Архітектура','Архитектура','Brow mapping'],l:[['Три точки брови','Три точки брови','Three points of the brow'],['Симетрія та ескіз','Симметрия и эскиз','Symmetry and sketch']]},
 {n:['Фарба','Краска','Tint'],l:[['Підбір відтінку','Подбор оттенка','Choosing the shade'],['Нанесення та витримка','Нанесение и выдержка','Application and timing']]},
 {n:['Хна','Хна','Henna'],l:[['Підготовка шкіри','Подготовка кожи','Preparing the skin'],['Фарбування хною','Окрашивание хной','Colouring with henna']]},
 {n:['Паста','Паста','Brow paste'],l:[['Розмітка пастою','Разметка пастой','Mapping with paste'],['Чистий контур','Чистый контур','A clean outline']]},
 {n:['Нитка','Нить','Threading'],l:[['Постановка рук','Постановка рук','Hand position'],['Форма ниткою','Форма нитью','Shaping with thread']]},
 {n:['Ламінування','Ламинирование','Lamination'],l:[['Склади та їхня дія','Составы и их действие','Solutions and what they do'],['Процедура крок за кроком','Процедура шаг за шагом','The treatment step by step']]}
];
const LES=MODS.flatMap((m,i)=>m.l.map(n=>({n,m:i}))).map((x,i)=>({...x,id:i+1}));
const POINTS=[
 {n:['Початок','Начало','Start'],x:174,y:172,d:['Прикладіть олівець до крила носа й ведіть угору через внутрішній куточок ока. Там, де він перетне брову, ставимо першу точку.','Приложите карандаш к крылу носа и ведите вверх через внутренний уголок глаза. Там, где он пересечёт бровь, ставим первую точку.','Hold a pencil at the side of the nose and run it up through the inner corner of the eye. Where it crosses the brow, mark the first point.']},
 {n:['Найвища точка','Высшая точка','Arch'],x:452,y:128,d:['Поверніть олівець від крила носа через зовнішній край райдужки. Клієнтка дивиться прямо перед собою, інакше точка зсунеться.','Поверните карандаш от крыла носа через внешний край радужки. Клиентка смотрит прямо перед собой, иначе точка сместится.','Turn the pencil from the side of the nose through the outer edge of the iris. The client looks straight ahead, otherwise the point will shift.']},
 {n:['Кінчик','Кончик','Tail'],x:558,y:188,d:['Та сама лінія від крила носа, тепер через зовнішній куточок ока. Кінчик не опускаємо помітно нижче за початок, щоб погляд не став сумним.','Та же линия от крыла носа, теперь через внешний уголок глаза. Кончик не опускаем заметно ниже начала, чтобы взгляд не стал грустным.','The same line from the side of the nose, now through the outer corner of the eye. Keep the tail close to the level of the start so the eyes don’t look sad.']}
];

/* бровь из волосков: по мере прохождения курса она заполняется */
const HAIRS=(()=>{let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 const q=(a,c,b,k)=>[0,1].map(i=>(1-k)**2*a[i]+2*k*(1-k)*c[i]+k*k*b[i]);
 const U=k=>k<.72?q([178,150],[310,116],[452,112],k/.72):q([452,112],[515,128],[558,188],(k-.72)/.28);
 const L=k=>k<.72?q([180,198],[320,160],[444,146],k/.72):q([444,146],[508,154],[558,188],(k-.72)/.28);
 const N=460,o=[];
 for(let i=0;i<N;i++){const k=Math.min(.96,Math.max(0,i/N+(r()-.5)*.03)),v=r()*(k<.15?.55:.92),a=L(k),b=U(k);
  const x=a[0]+(b[0]-a[0])*v,y=a[1]+(b[1]-a[1])*v;
  let ang=k<.72?-82+k/.72*66:-16+(k-.72)/.28*62; if(k>.2)ang+=(v-.35)*34; ang+=(r()-.5)*10;
  const len=(k<.1?26:35)*(1-.4*k)*(.8+r()*.4),A=ang*Math.PI/180,B=(ang+20)*Math.PI/180;
  const mx=x+Math.cos(A)*len*.55,my=y+Math.sin(A)*len*.55;
  o.push([`M${x.toFixed(1)} ${y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${(mx+Math.cos(B)*len*.5).toFixed(1)} ${(my+Math.sin(B)*len*.5).toFixed(1)}`,(.6+r()*.75).toFixed(2)])}
 return o})();
const LASHES=(()=>{let o='';for(let i=0;i<30;i++){const k=.1+i/29*.89,b=[165*(1-k)**2+570*k*(1-k)+420*k*k,270*(1-k)**2+372*k*(1-k)+268*k*k],a=(-112+k*82)*Math.PI/180,l=9+k*17;
 o+=`M${b[0].toFixed(1)} ${b[1].toFixed(1)}q${(Math.cos(a+.5)*l*.6).toFixed(1)} ${(Math.sin(a+.5)*l*.6).toFixed(1)} ${(Math.cos(a)*l).toFixed(1)} ${(Math.sin(a)*l).toFixed(1)}`}return o})();
function brow({fill=1,from=0,guides=false,pins=null,label}){
 const n=Math.round(HAIRS.length*fill),n0=Math.round(HAIRS.length*from);
 const hairs=HAIRS.map(([d,w])=>`<path d="${d}" stroke-width="${w}" stroke="#bfb1a1"/>`).slice(fill<1||from?n0:HAIRS.length).join('')
  +HAIRS.slice(0,n).map(([d,w],i)=>`<path d="${d}" stroke-width="${w}" stroke="#2a1712" ${i>=n0?`class="h" pathLength="1" style="--i:${i-n0}"`:''}/>`).join('');
 const face=`<g fill="none" stroke="#7d6c62" stroke-width="1.3" stroke-linecap="round"><path d="M165 270Q285 186 420 268" stroke="#2a1712" stroke-width="2.4"/><path d="M165 270Q300 322 420 268"/><path d="M176 240Q290 160 418 236" opacity=".6"/><path d="${LASHES}" stroke="#2a1712" stroke-width="1.1"/><clipPath id="ey"><path d="M165 270Q285 186 420 268Q300 322 165 270"/></clipPath><g clip-path="url(#ey)"><circle cx="290" cy="258" r="30"/><circle cx="290" cy="258" r="12.5" fill="#2a1712" stroke="none"/><circle cx="296" cy="252" r="3.4" fill="#fff" stroke="none"/></g><path d="M108 446Q92 402 128 392Q158 396 150 430"/></g>`;
 const mark=(i,on,x,y,attr='')=>`<g class="pt" ${attr} transform="translate(${x} ${y})"><circle r="26" fill="transparent"/><circle class="ring" r="17" fill="${on?'#8c1220':'transparent'}" stroke="#8c1220" stroke-width="1.2"/><text fill="${on?'#f5f0e8':'#8c1220'}">${i+1}</text></g>`;
 const g=guides?POINTS.map((p,i)=>`<line x1="150" y1="430" x2="${p.x+(p.x-150)*.085}" y2="${p.y+(p.y-430)*.085}" stroke="#8c1220" ${i===point?'class="gl" pathLength="1"':''} stroke-width="${i===point?1.6:.9}" opacity="${i===point?1:.4}"/>`).join('')+POINTS.map((p,i)=>mark(i,i===point,p.x+(p.x-150)*.14,p.y+(p.y-430)*.14,`role="button" tabindex="0" data-pt="${i}" aria-label="${T(p.n)}"`)).join(''):'';
 const pn=pins?pins.map((p,i)=>mark(i,true,p[0],p[1])).join(''):'';
 const box=guides?'70 60 600 396':pins?'110 66 500 262':'140 84 440 232';
 return `<svg viewBox="${box}" role="${guides?'group':'img'}" aria-label="${label||''}">${face}<g fill="none" stroke-linecap="round">${hairs}</g>${g}${pn}</svg>`}
const anatomy=still=>`<div class="brow ${still?'still':''}">${brow({guides:true,label:t('Схема побудови брови','Схема построения брови','Brow mapping diagram')})}</div>
 <div class="tabs">${POINTS.map((p,i)=>`<button data-pt="${i}" aria-pressed="${i===point}">${T(p.n)}</button>`).join('')}</div><p class="tip" aria-live="polite">${T(POINTS[point].d)}</p>`;

const COURSES=[
 ['Pro Permanent','Перманентний макіяж: брови, губи, міжвійка. 5 днів, 10 моделей','Перманентный макияж: брови, губы, межресничка. 5 дней, 10 моделей','Permanent makeup: brows, lips, lash line. 5 days, 10 models'],
 ['LamiBoss','Ламінування вій. 2 дні','Ламинирование ресниц. 2 дня','Lash lamination. 2 days'],
 ['Complex','Брови та вії разом. 2 дні, 6 відпрацювань','Брови и ресницы вместе. 2 дня, 6 отработок','Brows and lashes together. 2 days, 6 practice sessions'],
 ['BrowsDo','Ламінування брів. 1 день, 3 моделі','Ламинирование бровей. 1 день, 3 модели','Brow lamination. 1 day, 3 models'],
 ['Delete Tattoo','Видалення перманенту й тату. 5 моделей','Удаление перманента и тату. 5 моделей','Permanent makeup and tattoo removal. 5 models'],
 ['Consulting','Індивідуальна консультація для майстрів. До 2 годин','Индивидуальная консультация для мастеров. До 2 часов','One-to-one consultation for beauty artists. Up to 2 hours']
];
const uah=n=>t(`${n} 000 грн`,`${n} 000 грн`,`UAH ${n},000`);
function course(){return `<div class="hero on-wine"><h1 aria-label="BrowsBaza">${[..."BrowsBaza"].map((c,i)=>`<span aria-hidden="true" style="--i:${i}">${c}</span>`).join("")}</h1>
 <div class="hero-p"><img src="katarina.webp" alt="${t('Катаріна Гранд','Катарина Гранд','Katarina Grand')}"></div>
 <div class="hero-l"><div class="swash"><p class="script">${hand(t('Для тих,<br>хто починає','Для тех,<br>кто начинает','For those<br>just starting'))}</p></div><p class="lead">${t('Базовий курс з брів Катаріни Гранд','Базовый курс по бровям Катарины Гранд','A foundation brow course by Katarina Grand')}</p></div>
 <div class="hero-r"><div class="acts"><a class="btn" href="#cabinet">${t('Почати навчання','Начать обучение','Start learning')}</a><a class="btn ghost" href="#lesson-1">${t('Перший урок','Первый урок','First lesson')}</a></div></div></div>
 <section class="s quote on-ivory"><div class="wrap"><blockquote>${t('Вміння працювати руками — це навичка, яка залишається з вами назавжди','Умение работать руками — это навык, который остаётся с вами навсегда','Working with your hands is a skill that stays with you forever')}</blockquote><p class="sign-w"><span class="script sign">Katarina Grand</span></p><p class="sub">${t("11 років досвіду, понад 1800 учнів","11 лет опыта, более 1800 учеников","11 years of experience, over 1,800 students")}</p></div></section>
 <section class="s taste on-ivory" style="background:var(--shell)"><div class="wrap"><div><h2>${t('Форма тримається на трьох точках','Форма держится на трёх точках','Three points hold the shape')}</h2><p>${t('З цього починається перший урок. Натисніть на цифри й подивіться, як будується брова.','С этого начинается первый урок. Нажмите на цифры и посмотрите, как строится бровь.','This is where the first lesson begins. Tap the numbers to see how a brow is built.')}</p><a class="btn" href="#lesson-1">${t('Відкрити урок','Открыть урок','Open the lesson')}</a></div><div data-anatomy>${anatomy()}</div></div></section>
 <section class="s prog on-ivory"><div class="wrap"><div><h2>${t('Програма курсу','Программа курса','Course programme')}</h2><p class="sub" style="margin-top:20px">${t('Шість тем. Після кожної ви надсилаєте фото роботи.','Шесть тем. После каждой вы присылаете фото работы.','Six topics. After each one you send a photo of your work.')}</p></div><div>${MODS.map((m,i)=>`<details ${i?'':'open'}><summary><h3>${T(m.n)}</h3><span>${t('2 уроки','2 урока','2 lessons')}</span></summary><ul class="sub">${m.l.map(l=>`<li>${T(l)}</li>`).join('')}</ul></details>`).join('')}</div></div></section>
 <section class="s way-s on-wine"><canvas id="pearls" aria-hidden="true"></canvas><div class="wrap"><h2>${t('Як проходить навчання','Как проходит обучение','How the course works')}</h2><ol class="way">
 <li><h3>${t('Дивитеся урок','Смотрите урок','Watch the lesson')}</h3><p class="sub">${t('Відео, схема та короткий список того, що перевірити в роботі.','Видео, схема и короткий список того, что проверить в работе.','A video, a diagram and a short list of what to check in your work.')}</p></li>
 <li><h3>${t('Надсилаєте фото','Присылаете фото','Send a photo')}</h3><p class="sub">${t('Катаріна ставить позначки прямо на знімку й пише, що виправити.','Катарина ставит отметки прямо на снимке и пишет, что исправить.','Katarina marks up the photo itself and writes what to correct.')}</p></li>
 <li><h3>${t('Відпрацьовуєте на моделях','Отрабатываете на моделях','Practise on models')}</h3><p class="sub">${t('Очна практика в студії в Одесі, в групі або індивідуально.','Очная практика в студии в Одессе, в группе или индивидуально.','In-person practice at the Odesa studio, in a group or one to one.')}</p></li></ol></div></section>
 <section class="s on-ivory"><div class="wrap"><h2>${t('Формат і ціна','Формат и цена','Format and price')}</h2><div class="price">
 <div><h3>${t('Онлайн','Онлайн','Online')}</h3><p class="sub">${t('Усі уроки, перевірка робіт і кабінет','Все уроки, проверка работ и кабинет','All lessons, work reviews and your own account')}</p><p class="sum tbd">${t('Ціну визначить Катаріна','Цену определит Катарина','Price to be set by Katarina')}</p></div>
 <div><h3>${t('Очно в групі','Очно в группе','In person, group')}</h3><p class="sub">${t('3 дні в студії з практикою на моделях','3 дня в студии с практикой на моделях','3 days at the studio with practice on models')}</p><p class="sum">${uah(16)}</p></div>
 <div><h3>${t('Очно індивідуально','Очно индивидуально','In person, one to one')}</h3><p class="sub">${t('3 дні з Катаріною, практика на моделях','3 дня с Катариной, практика на моделях','3 days with Katarina, practice on models')}</p><p class="sum">${uah(21)}</p></div></div>
 <div class="acts"><a class="btn" href="#cabinet">${t('Почати онлайн','Начать онлайн','Start online')}</a><a class="btn ghost" href="${INSTA}" target="_blank" rel="noopener">${t('Записатися на очний курс','Записаться на очный курс','Book the in-person course')}</a></div></div></section>
 <section class="s others-s on-ivory"><div class="wrap"><h2>${t('Інші курси','Другие курсы','Other courses')}</h2><ul class="others">${COURSES.map(c=>`<li><h3>${c[0]}</h3><p class="sub">${t(c[1],c[2],c[3])}</p></li>`).join('')}</ul></div></section>
 <footer class="on-wine"><div class="wrap sub"><span>${t('Одеса, вул. Генуезька, 3а','Одесса, ул. Генуэзская, 3а','3a Henuezka St, Odesa')}</span><a href="${INSTA}" target="_blank" rel="noopener">Instagram</a></div></footer>`}

const next=()=>LES.find(l=>!S.done.includes(l.id));
function nowPanel(){const n=next(),d=S.done.length,was=Math.min(S.seen||0,d);S.seen=d;save();return `<div class="now"><div>${n?`<p class="script">${hand(d?t('Далі за програмою','Дальше по программе','Next in the programme'):t('Почніть звідси','Начните отсюда','Start here'))}</p><h2>${T(n.n)}</h2><p>BrowsBaza, ${T(MODS[n.m].n)}</p><a class="btn" href="#lesson-${n.id}">${d?t('Продовжити','Продолжить','Continue'):t('Почати урок','Начать урок','Start the lesson')}</a>`:`<h2>${t('Курс пройдено','Курс пройден','Course complete')}</h2><p>${t('Усі уроки позаду. Залишилась практика на моделях.','Все уроки позади. Осталась практика на моделях.','All lessons are done. What remains is practice on models.')}</p>`}</div>
 <div class="brow">${brow({fill:d/12,from:was/12,label:t(`Пройдено ${d} з 12`,`Пройдено ${d} из 12`,`${d} of 12 complete`)})}<p class="count">${t(`${d} з 12 уроків`,`${d} из 12 уроков`,`${d} of 12 lessons`)}</p><p class="sub">${t('Брова заповнюється з кожним уроком','Бровь заполняется с каждым уроком','The brow fills in with every lesson')}</p></div></div>`}
const back=`<a class="navlink" href="#cabinet">`;
const backAll=()=>back+t('Усі мої курси','Все мои курсы','All my courses')+'</a>';
function cabinet(){const d=S.done.length;return `<div class="wrap cab">${backAll()}<h1 class="big">BrowsBaza</h1>
 ${nowPanel()}
 <div class="cols"><ul class="mods">${MODS.map((m,i)=>`<li><h3>${T(m.n)}</h3><div class="les">${LES.filter(l=>l.m===i).map(l=>`<a href="#lesson-${l.id}"><span>${T(l.n)}</span>${S.done.includes(l.id)?`<span class="st">${t('Пройдено','Пройден','Done')}</span>`:''}</a>`).join('')}</div></li>`).join('')}</ul>
 <aside><div><h3>${t('Домашня робота','Домашняя работа','Homework')}</h3><p>${T(LES[0].n)}</p><p class="sub">${S.hw==='sent'?t('Надіслано, чекає на перевірку','Отправлено, ждёт проверки','Sent, awaiting review'):t('Ще не надіслано','Ещё не отправлено','Not sent yet')}</p><a class="btn ghost" href="#lesson-1-hw">${S.hw==='none'?t('Надіслати фото','Отправить фото','Send a photo'):t('Відкрити роботу','Открыть работу','Open your work')}</a></div>
 <div><h3>${t('Сертифікат','Сертификат','Certificate')}</h3><p class="sub">${d<12?t('Відкриється, коли пройдете всі уроки й Катаріна прийме роботи.','Откроется, когда пройдёте все уроки и Катарина примет работы.','Available once you finish all lessons and Katarina approves your work.'):t('Уроки пройдено. Чекаємо, поки Катаріна прийме роботи.','Уроки пройдены. Ждём, пока Катарина примет работы.','Lessons complete. Waiting for Katarina to approve your work.')}</p></div></aside></div></div>`}


/* ---------- кабинет, где куплены все курсы. Темы уроков черновые ---------- */
const OWN=[
 {id:'propermanent',i:0,done:4,m:[
  [['Шкіра та колір','Кожа и цвет','Skin and colour'],['Типи шкіри','Типы кожи','Skin types'],['Теорія кольору','Теория цвета','Colour theory']],
  [['Брови','Брови','Brows'],['Ескіз','Эскиз','Sketch'],['Пудрове напилення','Пудровое напыление','Powder shading']],
  [['Губи','Губы','Lips'],['Контур','Контур','Outline'],['Заповнення кольором','Заполнение цветом','Filling with colour']],
  [['Міжвійка','Межресничка','Lash line'],['Підготовка повіки','Подготовка века','Preparing the eyelid'],['Прокрашування','Прокрашивание','Shading the line']],
  [['Робота з клієнткою','Работа с клиенткой','Working with clients'],['Консультація перед процедурою','Консультация перед процедурой','Consultation before treatment'],['Догляд після процедури','Уход после процедуры','Aftercare']]]},
 {id:'lamiboss',i:1,done:4,m:[
  [['Підготовка','Подготовка','Preparation'],['Підготовка вій','Подготовка ресниц','Preparing the lashes'],['Вибір валика','Выбор валика','Choosing the shield']],
  [['Процедура','Процедура','Treatment'],['Викладка','Выкладка','Placing the lashes'],['Склади та час','Составы и время','Solutions and timing']]]},
 {id:'complex',i:2,done:2,m:[
  [['Брови','Брови','Brows'],['Форма','Форма','Shape'],['Фарбування','Окрашивание','Tinting']],
  [['Вії','Ресницы','Lashes'],['Ламінування','Ламинирование','Lamination'],['Фарбування вій','Окрашивание ресниц','Lash tinting']],
  [['Разом','Вместе','Together'],['Порядок процедур','Порядок процедур','Order of treatments'],['Час на клієнтку','Время на клиентку','Time per client']]]},
 {id:'browsdo',i:3,done:0,m:[
  [['Підготовка','Подготовка','Preparation'],['Діагностика волосків','Диагностика волосков','Checking the hairs'],['Вибір складу','Выбор состава','Choosing the solution']],
  [['Процедура','Процедура','Treatment'],['Укладання','Укладка','Styling'],['Фіксація та догляд','Фиксация и уход','Setting and care']]]},
 {id:'deletetattoo',i:4,done:1,m:[
  [['Основи','Основы','Basics'],['Як працює видалення','Как работает удаление','How removal works'],['Протипоказання','Противопоказания','Contraindications']],
  [['Процедура','Процедура','Treatment'],['Робота з перманентом','Работа с перманентом','Working with permanent makeup'],['Робота з тату','Работа с тату','Working with tattoos']]]},
 {id:'consulting',i:5,meet:true,m:[]}
];
OWN.forEach(c=>{c.name=COURSES[c.i][0];c.about=COURSES[c.i].slice(1);let k=0;c.les=c.m.flatMap(([mn,...l],m)=>l.map(n=>({n,m,id:++k})))});
const doneOf=c=>(S.own||{})[c.id]||c.les.slice(0,c.done||0).map(l=>l.id);
const lessonsN=n=>{const f=(a,b,c)=>n%10===1&&n%100!==11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c;return t(`${n} ${f('урок','уроки','уроків')}`,`${n} ${f('урок','урока','уроков')}`,`${n} ${n===1?'lesson':'lessons'}`)};
const state=(d,n)=>d===n?t('Пройдено','Пройден','Completed'):d?t(`${d} з ${n} уроків`,`${d} из ${n} уроков`,`${d} of ${n} lessons`):t(`Ще не розпочато, ${lessonsN(n)}`,`Ещё не начат, ${lessonsN(n)}`,`Not started, ${lessonsN(n)}`);
/* только волоски, без глаза: каждый второй, чтобы страница оставалась лёгкой */
function miniBrow(k){const H=HAIRS.filter((_,i)=>i%2),n=Math.round(H.length*k);
 return `<svg class="mini" viewBox="160 84 420 124" aria-hidden="true" fill="none" stroke-linecap="round">${H.slice(n).map(([d,w])=>`<path d="${d}" stroke-width="${w*1.5}" stroke="#cbbdad"/>`).join('')}${H.slice(0,n).map(([d,w],i)=>`<path d="${d}" stroke-width="${w*1.5}" stroke="#2a1712" class="h" pathLength="1" style="--i:${i*2}"/>`).join('')}</svg>`}
function account(){
 const row=(href,name,about,st,k)=>`<li><a href="${href}"><h3>${name}</h3><p><b>${st}</b><span class="sub">${about}</span></p>${k==null?'<i></i>':`<div class="brow">${miniBrow(k)}</div>`}</a></li>`;
 const ready=OWN.filter(c=>!c.meet&&doneOf(c).length===c.les.length);if(S.done.length===12)ready.unshift({name:'BrowsBaza'});
 return `<div class="wrap cab"><h1 class="big">${t('Мої курси','Мои курсы','My courses')}</h1>
 ${nowPanel()}
 <section><h2>${t('Усі курси','Все курсы','All courses')}</h2><ul class="own">${row('#browsbaza','BrowsBaza',t('Базовий курс з брів. 6 тем','Базовый курс по бровям. 6 тем','Foundation brow course. 6 topics'),state(S.done.length,12),S.done.length/12)}
 ${OWN.map(c=>{const d=doneOf(c).length;return row('#'+c.id,c.name,T(c.about),c.meet?t('Оберіть час зустрічі','Выберите время встречи','Choose a time to meet'):state(d,c.les.length),c.meet?null:d/c.les.length)}).join('')}</ul></section>
 <div class="duo"><div><h3>${t('Домашня робота','Домашняя работа','Homework')}</h3><p>BrowsBaza, ${T(LES[0].n)}</p><p class="sub">${S.hw==='sent'?t('Надіслано, чекає на перевірку','Отправлено, ждёт проверки','Sent, awaiting review'):t('Ще не надіслано','Ещё не отправлено','Not sent yet')}</p><a class="btn ghost" href="#lesson-1-hw">${S.hw==='none'?t('Надіслати фото','Отправить фото','Send a photo'):t('Відкрити роботу','Открыть работу','Open your work')}</a></div>
 <div><h3>${t('Сертифікати','Сертификаты','Certificates')}</h3>${ready.map(c=>`<p>${c.name}</p><p class="sub">${t('Уроки пройдено, чекає на підпис Катаріни','Уроки пройдены, ждёт подписи Катарины','Lessons complete, waiting for Katarina’s signature')}</p>`).join('')}<p class="sub gap">${t('Решта відкриються, коли пройдете уроки й Катаріна прийме роботи.','Остальные откроются, когда пройдёте уроки и Катарина примет работы.','The rest open once you finish the lessons and Katarina approves your work.')}</p></div></div></div>`}
function ownCourse(c){
 if(c.meet)return `<div class="wrap cab">${backAll()}<h1 class="big">${c.name}</h1><div class="now one"><div><h2>${t('Зустріч із Катаріною','Встреча с Катариной','A meeting with Katarina')}</h2><p>${T(c.about)}</p><p class="sub">${t('Час зустрічі домовляються в Instagram. На платформі тут може бути календар.','О времени встречи договариваются в Instagram. На платформе здесь может быть календарь.','The time is agreed on Instagram. On the platform, a calendar could go here.')}</p><a class="btn" href="${INSTA}" target="_blank" rel="noopener">${t('Написати Катаріні','Написать Катарине','Message Katarina')}</a></div></div></div>`;
 const D=doneOf(c),n=c.les.find(l=>!D.includes(l.id));
 return `<div class="wrap cab">${backAll()}<h1 class="big">${c.name}</h1>
 <div class="now"><div>${n?`<p class="script">${hand(D.length?t('Далі за програмою','Дальше по программе','Next in the programme'):t('Почніть звідси','Начните отсюда','Start here'))}</p><h2>${T(n.n)}</h2><p>${T(c.m[n.m][0])}</p><a class="btn" href="#${c.id}-${n.id}">${D.length?t('Продовжити','Продолжить','Continue'):t('Почати урок','Начать урок','Start the lesson')}</a>`:`<h2>${t('Курс пройдено','Курс пройден','Course complete')}</h2><p>${t('Уроки залишаються у вас, їх можна переглядати знову.','Уроки остаются у вас, их можно пересматривать.','The lessons stay with you and you can watch them again.')}</p>`}</div>
 <div class="brow">${brow({fill:D.length/c.les.length,label:state(D.length,c.les.length)})}<p class="count">${state(D.length,c.les.length)}</p><p class="sub">${T(c.about)}</p></div></div>
 <ul class="mods">${c.m.map((m,i)=>`<li><h3>${T(m[0])}</h3><div class="les">${c.les.filter(l=>l.m===i).map(l=>`<a href="#${c.id}-${l.id}"><span>${T(l.n)}</span>${D.includes(l.id)?`<span class="st">${t('Пройдено','Пройден','Done')}</span>`:''}</a>`).join('')}</div></li>`).join('')}</ul></div>`}
function ownLesson(c,id){const l=c.les[id-1];if(!l)return ownCourse(c);const D=doneOf(c),dn=D.includes(id),nx=c.les[id];
 return `<div class="wrap lesson"><article><a class="navlink" href="#${c.id}">${c.name}</a><h1>${T(l.n)}</h1>
 <button class="video" data-toast="video"><i></i><span>${t('Тут буде відео Катаріни','Здесь будет видео Катарины','Katarina’s video will be here')}</span></button>
 <div class="empty"><h2>${t('Урок ще не наповнений','Урок ещё не наполнен','This lesson is not filled in yet')}</h2><p>${t('Повністю зібраний перший урок BrowsBaza. Цей матиме таку саму будову.','Полностью собран первый урок BrowsBaza. Этот будет устроен так же.','The first BrowsBaza lesson is complete. This one will follow the same structure.')}</p><a class="btn ghost" href="#lesson-1">${t('Подивитися готовий урок','Посмотреть готовый урок','See the complete lesson')}</a></div>
 <div class="end"><button class="btn ${dn?'ghost':''}" data-act="own" data-c="${c.id}" data-id="${id}">${dn?t('Позначити як непройдений','Отметить как непройденный','Mark as not done'):t('Урок пройдено','Урок пройден','Lesson complete')}</button>${nx?`<a class="btn ghost" href="#${c.id}-${id+1}">${t('Далі','Дальше','Next')}: ${T(nx.n)}</a>`:''}</div></article>
 <nav class="side" aria-label="${t('Уроки курсу','Уроки курса','Course lessons')}">${c.m.map((m,i)=>`<h3>${T(m[0])}</h3>${c.les.filter(x=>x.m===i).map(x=>`<a href="#${c.id}-${x.id}" class="${D.includes(x.id)?'ok':''}" ${x.id===id?'aria-current="page"':''}>${T(x.n)}</a>`).join('')}`).join('')}</nav></div>`}

const CH=[['Клієнтка дивиться прямо, обличчя розслаблене','Клиентка смотрит прямо, лицо расслаблено','The client looks straight ahead with a relaxed face'],['Три точки позначені на обох бровах','Три точки отмечены на обеих бровях','All three points are marked on both brows'],['Фото зроблене на рівні очей, без нахилу','Фото сделано на уровне глаз, без наклона','The photo is taken at eye level, without tilt']];
function homework(){
 return S.hw==='sent'?`<div class="sent">${photo?`<img src="${photo}" alt="${t('Ваше фото','Ваше фото','Your photo')}">`:''}<div><p><b>${t('Роботу надіслано','Работа отправлена','Your work is sent')}</b></p><p class="sub">${t('Коли Катаріна перевірить, позначки з’являться тут.','Когда Катарина проверит, отметки появятся здесь.','Once Katarina reviews it, her notes will appear here.')}</p><button class="link" data-act="rev" aria-expanded="${showRev}">${showRev?t('Сховати приклад перевірки','Скрыть пример проверки','Hide the sample review'):t('Показати приклад перевірки','Показать пример проверки','Show a sample review')}</button><br><button class="link" data-act="reset">${t('Замінити фото','Заменить фото','Replace the photo')}</button></div></div>
 ${showRev?`<div class="panel rev"><p class="sub">${t('Приклад: так учениця побачить зауваження','Пример: так ученица увидит замечания','Sample: this is how a student will see the notes')}</p><div class="brow">${brow({pins:[[196,206],[440,90]],label:t('Приклад роботи з двома позначками','Пример работы с двумя отметками','Sample work with two notes')})}</div><ol><li><b>1</b><p>${t('Початок занадто щільний. Залиште кілька волосків відкритими, перехід буде м’якшим.','Начало слишком плотное. Оставьте несколько волосков открытыми, переход будет мягче.','The start is too dense. Leave a few hairs open for a softer transition.')}</p></li><li><b>2</b><p>${t('Найвища точка на місці. Другу брову робіть за цією.','Высшая точка на месте. Вторую бровь делайте по этой.','The arch is in the right place. Match the other brow to this one.')}</p></li></ol></div>`:''}`
 :`<label class="drop"><input type="file" accept="image/*" id="file"><b>${t('Додати фото роботи','Добавить фото работы','Add a photo of your work')}</b><br><span class="sub">${t('У прототипі фото нікуди не надсилається','В прототипе фото никуда не отправляется','In this prototype the photo is not sent anywhere')}</span></label>`}
function lesson(id){const l=LES[id-1];if(!l)return cabinet();const dn=S.done.includes(id),nx=LES[id];
 const body=id===1?`<button class="video" data-toast="video"><i></i><span>${t('Тут буде відео Катаріни','Здесь будет видео Катарины','Katarina’s video will be here')}</span></button>
 <section><h2>${t('Як знайти точки','Как найти точки','How to find the points')}</h2><p>${t('Усі три лінії виходять з одного місця, від крила носа. Достатньо олівця або нитки.','Все три линии выходят из одного места, от крыла носа. Достаточно карандаша или нити.','All three lines start from one place, the side of the nose. A pencil or a thread is enough.')}</p><div class="panel" data-anatomy>${anatomy()}</div></section>
 <section id="hw"><h2>${t('Домашня робота','Домашняя работа','Homework')}</h2><p>${t('Розмітьте брови на моделі або на собі й сфотографуйте. Перед надсиланням перевірте:','Разметьте брови на модели или на себе и сфотографируйте. Перед отправкой проверьте:','Map the brows on a model or on yourself and take a photo. Before sending, check that:')}</p><div class="checks">${CH.map((c,i)=>`<label><input type="checkbox" data-ch="${i}" ${S.checks.includes(i)?'checked':''}><span>${T(c)}</span></label>`).join('')}</div><div id="hwbox">${homework()}</div></section>`
 :`<div class="empty"><h2>${t('Урок ще не наповнений','Урок ещё не наполнен','This lesson is not filled in yet')}</h2><p>${t('У прототипі повністю зібраний перший урок. Решта матимуть таку саму будову.','В прототипе полностью собран первый урок. Остальные будут устроены так же.','The prototype has one complete lesson, the first. The others will follow the same structure.')}</p><a class="btn ghost" href="#lesson-1">${t('Відкрити перший урок','Открыть первый урок','Open the first lesson')}</a></div>`;
 return `<div class="wrap lesson"><article><a class="navlink" href="#browsbaza">${t('До мого курсу','К моему курсу','Back to my course')}</a><h1>${T(l.n)}</h1>${body}
 <div class="end"><button class="btn ${dn?'ghost':''}" data-act="done" data-id="${id}">${dn?t('Позначити як непройдений','Отметить как непройденный','Mark as not done'):t('Урок пройдено','Урок пройден','Lesson complete')}</button>${nx?`<a class="btn ghost" href="#lesson-${id+1}">${t('Далі','Дальше','Next')}: ${T(nx.n)}</a>`:''}</div></article>
 <nav class="side" aria-label="${t('Уроки курсу','Уроки курса','Course lessons')}">${MODS.map((m,i)=>`<h3>${T(m.n)}</h3>${LES.filter(x=>x.m===i).map(x=>`<a href="#lesson-${x.id}" class="${S.done.includes(x.id)?'ok':''}" ${x.id===id?'aria-current="page"':''}>${T(x.n)}</a>`).join('')}`).join('')}</nav></div>`}

const $=q=>document.querySelector(q);
function render(keep){
 const h=location.hash.slice(1),[p,id,sec]=h.split('-'),y=scrollY,own=OWN.find(c=>c.id===p),pub=!(p==='cabinet'||p==='browsbaza'||p==='lesson'||own);
 document.body.className=pub?'dark':'';document.documentElement.lang=LANGS[S.lang][2];
 document.title=t('Katarina Grand: онлайн-навчання','Katarina Grand: онлайн-обучение','Katarina Grand: online courses');
 $('#proto').textContent=t('Прототип. Список уроків і тексти чернеткові, очні ціни взято з Instagram.','Прототип. Список уроков и тексты черновые, очные цены взяты из Instagram.','Prototype. The lesson list and texts are drafts; in-person prices are from Instagram.');
 if(!pub)$('#proto').textContent=t('Прототип. Куплені курси, уроки й прогрес показані для прикладу.','Прототип. Купленные курсы, уроки и прогресс показаны для примера.','Prototype. Purchased courses, lessons and progress are shown as an example.');
 $('#top').className=pub?'on-wine':'';
 $('#top').innerHTML=`<div class="wrap"><div class="lang">${Object.entries(LANGS).map(([k,v])=>`<button data-lang="${k}" aria-pressed="${S.lang===k}" aria-label="${v[1]}">${v[0]}</button>`).join('')}</div><a class="logo" href="#start">Katarina Grand</a><a class="navlink" href="${pub?'#cabinet':'#start'}">${pub?t('Мій кабінет','Мой кабинет','My account'):t('Про курс','О курсе','About')}</a></div>`;
 $('#app').innerHTML=p==='cabinet'?account():p==='browsbaza'?cabinet():p==='lesson'?lesson(+id):own?(id?ownLesson(own,+id):ownCourse(own)):course();
 $('#app').classList.toggle('quiet',!!keep);scrollTo(0,keep?y:0);motion(keep);
 if(!keep&&sec==='hw')$('#hw')?.scrollIntoView()}
let tm;function toast(s){const e=$('#toast');e.textContent=s;e.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>e.classList.remove('on'),2600)}
function setPt(i,focus){point=i;document.querySelectorAll('[data-anatomy]').forEach(e=>e.innerHTML=anatomy(true));if(focus)$(focus+`[data-pt="${i}"]`)?.focus({preventScroll:true})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-lang],[data-pt],[data-act],[data-toast]');if(!b)return;const d=b.dataset;
 if(d.lang){S.lang=d.lang;save();render(true);$(`[data-lang="${d.lang}"]`).focus({preventScroll:true})}
 else if(d.pt!==undefined)setPt(+d.pt,b.tagName==='BUTTON'?'button':'g');
 else if(d.toast)toast(t('Відео додамо, коли Катаріна його запише','Видео добавим, когда Катарина его запишет','The video will be added once Katarina records it'));
 else if(d.act==='done'){const id=+d.id;S.done=S.done.includes(id)?S.done.filter(x=>x!==id):[...S.done,id];save();if(S.done.includes(id))location.hash='#browsbaza';else render(true)}
 else if(d.act==='own'){const c=OWN.find(x=>x.id===d.c),id=+d.id,D=doneOf(c);S.own={...S.own,[c.id]:D.includes(id)?D.filter(x=>x!==id):[...D,id]};save();if(S.own[c.id].includes(id))location.hash='#'+c.id;else render(true)}
 else if(d.act==='rev'){showRev=!showRev;$('#hwbox').innerHTML=homework()}
 else if(d.act==='reset'){S.hw='none';photo=null;showRev=false;save();$('#hwbox').innerHTML=homework()}});
document.addEventListener('keydown',e=>{const g=e.target.closest?.('g[data-pt]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();setPt(+g.dataset.pt,'g')}});
document.addEventListener('change',e=>{if(e.target.dataset.ch!==undefined){const i=+e.target.dataset.ch;S.checks=e.target.checked?[...S.checks,i]:S.checks.filter(x=>x!==i);save()}
 if(e.target.id==='file'&&e.target.files[0]){if(photo)URL.revokeObjectURL(photo);photo=URL.createObjectURL(e.target.files[0]);S.hw='sent';save();$('#hwbox').innerHTML=homework()}});

/* ---------- движение ---------- */
const calm=matchMedia('(prefers-reduced-motion:reduce)');
let io,stopPearls,stopLiquid;
function motion(keep){
 io?.disconnect();stopPearls?.();stopPearls=null;
 const els=[...document.querySelectorAll('#app section h2,blockquote,.sign-w,.way li,.price>div,.others li,.own li,.brow')];
 if(keep||calm.matches){els.forEach(e=>e.classList.add(e.matches('.brow')?'still':'in'))}
 else{document.querySelectorAll('.way,.price,.others,.own').forEach(l=>[...l.children].forEach((c,i)=>c.style.setProperty('--d',i*.12+'s')));
  els.forEach(e=>e.classList.add('rv'));
  io=new IntersectionObserver(x=>x.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.18});
  els.forEach(e=>io.observe(e))}
 const c=$('#pearls');if(c)stopPearls=pearls(c);
 stopLiquid?.();stopLiquid=liquid();
 heroMove()}
/* обложка: свет идёт за курсором, название и портрет расходятся при прокрутке */
let hx=0,hy=0,tx=0,ty=0,hr=0;
function heroMove(){const h=$('.hero');if(!h||calm.matches)return;
 hx+=(tx-hx)*.06;hy+=(ty-hy)*.06;const s=Math.min(scrollY,innerHeight*1.2);
 h.style.setProperty('--mx',hx.toFixed(4));h.style.setProperty('--my',hy.toFixed(4));h.style.setProperty('--s',s.toFixed(1));
 hr=Math.abs(tx-hx)+Math.abs(ty-hy)>.002?requestAnimationFrame(heroMove):0}
const wake=()=>{if(!hr)hr=requestAnimationFrame(heroMove)};
addEventListener('scroll',wake,{passive:true});
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!$('.hero'))return;tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;wake()},{passive:true});

/* фон тёмных блоков: жидкий цвет. Настоящий расчёт жидкости на видеокарте: четыре цветных источника и два тёмных плавают сами, курсор её разгоняет.
   Если видеокарта не умеет, остаётся обычный винный фон */
const FS={
 adv:'uniform sampler2D v,s;uniform float dt,k,asp;void main(){o=texture(s,uv-dt*texture(v,uv).xy/vec2(asp,1.))/(1.+k*dt);}',
 splat:'uniform sampler2D s;uniform vec2 p;uniform vec4 c;uniform float r,asp;void main(){vec2 d=uv-p;d.x*=asp;o=texture(s,uv)+c*exp(-dot(d,d)/r);}',
 curl:'uniform sampler2D v;uniform vec2 t;void main(){float l=texture(v,uv-vec2(t.x,0)).y,r=texture(v,uv+vec2(t.x,0)).y,b=texture(v,uv-vec2(0,t.y)).x,u=texture(v,uv+vec2(0,t.y)).x;o=vec4(.5*(r-l-u+b),0,0,1);}',
 vort:'uniform sampler2D v,c;uniform vec2 t;uniform float dt;void main(){float l=texture(c,uv-vec2(t.x,0)).x,r=texture(c,uv+vec2(t.x,0)).x,b=texture(c,uv-vec2(0,t.y)).x,u=texture(c,uv+vec2(0,t.y)).x,m=texture(c,uv).x;vec2 f=.5*vec2(abs(u)-abs(b),abs(r)-abs(l));f/=length(f)+1e-5;f*=11.*m*vec2(1,-1);o=vec4(texture(v,uv).xy+f*dt,0,1);}',
 div:'uniform sampler2D v;uniform vec2 t;void main(){float l=texture(v,uv-vec2(t.x,0)).x,r=texture(v,uv+vec2(t.x,0)).x,b=texture(v,uv-vec2(0,t.y)).y,u=texture(v,uv+vec2(0,t.y)).y;vec2 c=texture(v,uv).xy;if(uv.x<t.x)l=-c.x;if(uv.x>1.-t.x)r=-c.x;if(uv.y<t.y)b=-c.y;if(uv.y>1.-t.y)u=-c.y;o=vec4(.5*(r-l+u-b),0,0,1);}',
 prs:'uniform sampler2D p,d;uniform vec2 t;void main(){o=vec4((texture(p,uv-vec2(t.x,0)).x+texture(p,uv+vec2(t.x,0)).x+texture(p,uv-vec2(0,t.y)).x+texture(p,uv+vec2(0,t.y)).x-texture(d,uv).x)*.25,0,0,1);}',
 grad:'uniform sampler2D p,v;uniform vec2 t;void main(){o=vec4(texture(v,uv).xy-.5*vec2(texture(p,uv+vec2(t.x,0)).x-texture(p,uv-vec2(t.x,0)).x,texture(p,uv+vec2(0,t.y)).x-texture(p,uv-vec2(0,t.y)).x),0,1);}',
 show:'uniform sampler2D s;uniform float g;void main(){vec4 q=texture(s,uv);vec3 c=q.rgb;float k=1.-exp(-q.a*1.5);c=c/(1.+max(c.r,max(c.g,c.b)))*g;float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;c=c*(1.-k*.88)+vec3(.045,.004,.014)*k;c=max(c+n/160.,0.);o=vec4(c,max(k*.9,max(c.r,max(c.g,c.b))*.75));}'};
const INK=[[.6,.04,.12],[.82,.25,.36],[.36,.03,.2],[.56,.24,.19]].map(c=>[...c,0]).concat([[0,0,0,1.15],[0,0,0,.95]]);
function liquid(){
 const all=[...document.querySelectorAll('#app .hero,#app .way-s')].map(pool);
 return()=>all.forEach(f=>f());
}
function pool(host){
 const cv=document.createElement('canvas');cv.className='liquid';cv.setAttribute('aria-hidden','true');host.prepend(cv);
 const g=cv.getContext('webgl2',{alpha:true,antialias:false,depth:false,powerPreference:'low-power'});
 if(!g||!(g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float'))){cv.remove();return()=>{}}
 const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x};
 const vs=sh(g.VERTEX_SHADER,'#version 300 es\nin vec2 a;out vec2 uv;void main(){uv=a*.5+.5;gl_Position=vec4(a,0,1);}'),P={};
 for(const k in FS){const p=g.createProgram();g.attachShader(p,vs);g.attachShader(p,sh(g.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 uv;out vec4 o;'+FS[k]));g.bindAttribLocation(p,0,'a');g.linkProgram(p);const u={};for(let i=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i--;){const n=g.getActiveUniform(p,i).name;u[n]=g.getUniformLocation(p,n)}P[k]={p,u}}
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 const tex=(w,h)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,w,h,0,g.RGBA,g.HALF_FLOAT,null);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);return{t,f,w,h}};
 const pair=(w,h)=>({a:tex(w,h),b:tex(w,h),flip(){[this.a,this.b]=[this.b,this.a]}});
 const run=(k,out,o)=>{const{p,u}=P[k];g.useProgram(p);let n=0;for(const q in o){const v=o[q];if(v.t){g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,v.t);g.uniform1i(u[q],n++)}else if(v.length===2)g.uniform2f(u[q],...v);else if(v.length===4)g.uniform4f(u[q],...v);else g.uniform1f(u[q],v)}
  g.bindFramebuffer(g.FRAMEBUFFER,out?out.f:null);g.viewport(0,0,out?out.w:cv.width,out?out.h:cv.height);g.drawArrays(g.TRIANGLES,0,3)};
 let V,D,Q,C,X,asp,W=0,H=0,T=Math.random()*40+20,raf=0,last=0,see=false,dead=false,ptr=null;
 const splat=(p,f,c,r)=>{run('splat',V.b,{s:V.a,p,c:[f[0],f[1],0,0],r,asp});V.flip();if(c){run('splat',D.b,{s:D.a,p,c,r:r*1.5,asp});D.flip()}};
 const at=(i,t)=>{const s=.16+i*.027,f=i*1.9;return[.5+.46*Math.sin(t*s+f)*Math.cos(t*.07+i),.5+.42*Math.sin(t*s*1.31+f*1.7)]};
 const step=dt=>{T+=dt;const t=[1/V.a.w,1/V.a.h];
  INK.forEach((c,i)=>{const p=at(i,T),q=at(i,T-.05),k=dt*9;splat(p,[(p[0]-q[0])*asp/.05*k,(p[1]-q[1])/.05*k],c.map(x=>x*dt*1.05),.014)});
  if(ptr&&(ptr.dx||ptr.dy)){const m=Math.min(1,Math.hypot(ptr.dx,ptr.dy)*14),c=INK[(T*.4|0)%4];splat([ptr.x,ptr.y],[ptr.dx*7,ptr.dy*7],c.map(x=>x*m*.2),.006);ptr.dx=ptr.dy=0}
  run('curl',C,{v:V.a,t});run('vort',V.b,{v:V.a,c:C,t,dt});V.flip();run('div',X,{v:V.a,t});
  for(let i=0;i<14;i++){run('prs',Q.b,{p:Q.a,d:X,t});Q.flip()}
  run('grad',V.b,{p:Q.a,v:V.a,t});V.flip();
  run('adv',V.b,{v:V.a,s:V.a,dt,k:.55,asp});V.flip();run('adv',D.b,{v:V.a,s:D.a,dt,k:.3,asp});D.flip()};
 const show=()=>run('show',null,{s:D.a,g:host.matches('.hero')?.66:.5});
 const size=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||(w===W&&Math.abs(h-H)<90))return;const first=!V;W=w;H=h;asp=w/h;cv.width=Math.ceil(w/2);cv.height=Math.ceil(h/2);
  if(!first)[V,D,Q].forEach(z=>[z.a,z.b].forEach(drop)),[C,X].forEach(drop);
  const n=(b)=>asp>1?[Math.round(b*asp),b]:[b,Math.round(b/asp)],s=n(96),d=n(256);V=pair(...s);Q=pair(...s);C=tex(...s);X=tex(...s);D=pair(...d);for(let i=0;i<130;i++)step(1/30);show()};
 const drop=x=>{g.deleteTexture(x.t);g.deleteFramebuffer(x.f)};
 const loop=n=>{raf=0;if(dead)return;const dt=Math.min(.033,(n-last)/1000);if(dt>.007){last=n;step(dt*.65);show()}go()};
 const go=()=>{if(!raf&&see&&!dead&&!calm.matches)raf=requestAnimationFrame(loop)};
 const o=new IntersectionObserver(([e])=>{see=e.isIntersecting;if(see){size();cv.classList.add('on');last=performance.now();go()}},{rootMargin:'60px'});o.observe(cv);
 const mv=e=>{const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=1-(e.clientY-b.top)/b.height;if(ptr){ptr.dx+=(x-ptr.x)*asp;ptr.dy+=y-ptr.y;ptr.x=x;ptr.y=y}else ptr={x,y,dx:0,dy:0}},lv=()=>{ptr=null},rs=()=>{if(see)size()};
 const lost=e=>{e.preventDefault();dead=true;cv.classList.remove('on')};
 host.addEventListener('pointermove',mv,{passive:true});host.addEventListener('pointerleave',lv);addEventListener('resize',rs);cv.addEventListener('webglcontextlost',lost);
 return()=>{dead=true;o.disconnect();cancelAnimationFrame(raf);removeEventListener('resize',rs);cv.removeEventListener('webglcontextlost',lost);g.getExtension('WEBGL_lose_context')?.loseContext()}}

/* нить жемчуга: каждая жемчужина связана с соседней, нить провисает и качается */
function pearls(cv){
 const g=cv.getContext('2d'),dpr=Math.min(devicePixelRatio||1,2);let W,H,R,pts=[],raf=0,seen=false,started=false,quiet=0,last=0,px=-999,py=-999,vx=0,vy=0,sprite;
 function mk(){const s=document.createElement('canvas'),k=R*dpr;s.width=s.height=Math.ceil(k*2+2);const q=s.getContext('2d'),c=k+1;
  let r=q.createRadialGradient(c-k*.32,c-k*.38,k*.05,c,c,k);r.addColorStop(0,'#fffdf8');r.addColorStop(.28,'#f3e9dc');r.addColorStop(.62,'#d9c5b6');r.addColorStop(.86,'#9d7f76');r.addColorStop(1,'#6d4a47');
  q.fillStyle=r;q.beginPath();q.arc(c,c,k,0,7);q.fill();
  r=q.createRadialGradient(c+k*.35,c+k*.45,0,c+k*.35,c+k*.45,k*.6);r.addColorStop(0,'rgba(255,226,214,.5)');r.addColorStop(1,'rgba(255,226,214,0)');q.fillStyle=r;q.beginPath();q.arc(c,c,k*.96,0,7);q.fill();
  q.fillStyle='rgba(255,255,255,.9)';q.beginPath();q.ellipse(c-k*.34,c-k*.42,k*.17,k*.11,-.7,0,7);q.fill();return s}
 function build(){W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;R=W<700?4.6:6.6;sprite=mk();pts=[];
  const n=W<700?2:3,span=(W+40)/n,m=Math.round(span*(W<700?1.16:1.13)/(R*2));
  for(let s=0;s<n;s++)for(let i=0;i<m;i++)pts.push({x:-20+span*(s+i/m),y:10,pin:i===0});
  pts.push({x:W+20,y:10,pin:true});pts.forEach(p=>{p.ox=p.x;p.oy=p.y})}
 function step(){for(const p of pts){if(p.pin)continue;let ax=(p.x-p.ox)*.985,ay=(p.y-p.oy)*.985;p.ox=p.x;p.oy=p.y;
   const dx=p.x-px,dy=p.y-py,d=Math.hypot(dx,dy);if(d<46){const f=(1-d/46);ax+=vx*f*.12+dx/(d||1)*f*.7;ay+=vy*f*.12+dy/(d||1)*f*.7}
   p.x+=ax;p.y+=ay+.32}
  vx*=.8;vy*=.8;
  for(let k=0;k<26;k++)for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,f=(d-R*2)/d/(a.pin||b.pin?1:2);
   if(!a.pin){a.x+=dx*f;a.y+=dy*f}if(!b.pin){b.x-=dx*f;b.y-=dy*f}}}
 function draw(){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);for(const p of pts)g.drawImage(sprite,p.x*dpr-sprite.width/2,p.y*dpr-sprite.height/2)}
 function loop(now){raf=0;if(!seen)return;let n=Math.min(3,Math.max(1,Math.round((now-last)/16.7)));last=now;while(n--)step();draw();
  let e=0;for(const p of pts)e=Math.max(e,Math.abs(p.x-p.ox)+Math.abs(p.y-p.oy));quiet=e<.03?quiet+1:0;if(quiet<30)go()}
 const go=()=>{if(!raf&&seen&&!calm.matches){raf=requestAnimationFrame(loop)}};
 const settle=()=>{for(let i=0;i<500;i++)step();pts.forEach(p=>{p.ox=p.x;p.oy=p.y});draw()};
 const mv=e=>{const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;if(px>-900){vx=Math.max(-30,Math.min(30,x-px));vy=Math.max(-30,Math.min(30,y-py))}px=x;py=y;if(y>-60&&y<H+60){quiet=0;last=performance.now();go()}};
 let sy=scrollY;const sc=()=>{const d=Math.max(-24,Math.min(24,scrollY-sy));sy=scrollY;if(seen&&!calm.matches){for(const p of pts)if(!p.pin)p.oy+=d*.05;quiet=0;go()}};
 const rs=()=>{if(cv.clientWidth!==W){build();started?settle():draw()}};
 build();if(calm.matches)settle();else draw();
 const o=new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen){started=true;last=performance.now();quiet=0;go()}},{threshold:.35});o.observe(cv);
 const par=cv.parentNode,lv=()=>{px=py=-999};par.addEventListener('pointermove',mv,{passive:true});par.addEventListener('pointerleave',lv);addEventListener('scroll',sc,{passive:true});addEventListener('resize',rs);
 return()=>{o.disconnect();cancelAnimationFrame(raf);seen=false;removeEventListener('scroll',sc);removeEventListener('resize',rs)}}

addEventListener('hashchange',()=>render());
render();
