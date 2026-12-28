/** Progressive enhancement of the real page; native sticky scroll, one renderer/FrameLoop. */
const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
const scenes=[
 [0,'Диагностика начинается с деталей','Прокрутите страницу, чтобы заглянуть внутрь ноутбука.'],
 [.10,'Подготовка к диагностике','Сначала важно понять, когда и как возникла неисправность.'],
 [.20,'Внимание к деталям','Осмотр и диагностика устройства.'],
 [.30,'Ремонт и обслуживание','Объём работ и стоимость обсуждаются заранее.'],
 [.40,'Внутреннее устройство','Проверка узлов и поиск причины неисправности.'],
 [.50,'Аккумулятор и питание','При обращении укажите модель и симптомы.'],
 [.60,'Установка SSD и оперативной памяти','Замена SSD и RAM с учётом совместимости.'],
 [.70,'Обслуживание системы охлаждения','Чистка системы охлаждения и замена термопасты.'],
 [.80,'Поиск причины неисправности','Диагностика компьютера или ноутбука.'],
 [.90,'Ремонт начинается с понимания','Рассмотрите детали или сразу перейдите к услугам.']
];
const components={
 motherboard:['Материнская плата','Связывает основные узлы устройства. Услуги: диагностика, ремонт и обслуживание.'],
 cpu:['CPU · процессор','Выполняет вычисления. Услуги: диагностика, обслуживание системы охлаждения.'],
 ram:['RAM · оперативная память','Хранит данные во время работы. Услуга: замена оперативной памяти.'],
 ssd:['SSD · накопитель','Хранит систему и файлы. Услуги: замена SSD, перенос и резервное копирование данных.'],
 wifi:['Wi-Fi · беспроводной модуль','Подключает устройство к беспроводной сети. Услуги: диагностика, настройка домашнего Wi‑Fi.'],
 battery:['Аккумулятор','Питает ноутбук в автономном режиме. Услуги: диагностика и обслуживание.'],
 fan:['Вентилятор','Перемещает воздух для охлаждения. Услуга: чистка системы охлаждения.'],
 cooling:['Радиатор','Отводит тепло. Услуги: чистка системы охлаждения и замена термопасты.'],
 heatpipe:['Тепловые трубки','Передают тепло к радиатору. Услуга: обслуживание системы охлаждения.']
};
const labelsFor=p=>p>=.9?['motherboard','ram','ssd']:p>=.7?['fan','heatpipe','cpu']:p>=.6?['ram','ssd','wifi']:p>=.5?['battery']:p>=.4?['motherboard','ram','ssd']:[];
const valid=(value,options,fallback)=>options.includes(value)?value:fallback;
const outsideAnchors=new Set(['#services','#diagnostics','#router-focus','#area','#faq','#contacts','#coverage-experiment']);
const $=id=>document.getElementById(id);
export function initCinematic({motionAllowed=()=>true}={}){
 const root=document.documentElement,story=$('cinematic-story'),stage=$('cinematic-stage'),viewport=$('cinematic-viewport'),overlay=$('cinematic-callouts'),lineSvg=overlay?.querySelector('svg'),panel=$('cinematic-explorer'),select=$('component-select'),desc=$('component-description'),close=$('component-close');
 if(!story||!stage||!viewport)return;
 const params=new URLSearchParams(location.search),media=matchMedia('(max-width: 859px)'),navType=performance.getEntriesByType('navigation')[0]?.type,storageKey='repair.cinematicPosition';
 const coverage=$('coverage-experiment'),coverageDetails=$('coverage-details'),coverageSelect=$('coverage-placement');
 const coverageEnabled=Boolean(coverage&&coverageDetails&&coverageSelect);
 if(coverage&&coverageEnabled){coverageSelect.value=valid(params.get('placement'),['corner','center','ap'],'corner');coverageDetails.open=params.get('coverageOpen')==='1'||location.hash==='#coverage-experiment';}
 const secondary=[
  {name:'diagnostics',story:document.querySelector('[data-world-story="diagnostics"]'),viewport:$('diagnostics-viewport'),preset:valid(params.get('diagnostics'),['laser','circuit','thermal','hybrid'],'hybrid'),titles:['Идентификация','Сканирование платы','Анализ узла','Работа с компонентами','Проверка'],descriptions:['Вы сообщаете модель и симптомы.','Обсуждаем задачу и необходимые проверки.','Уточняем объём работ и стоимость.','Выполняю согласованные работы.','Смотрим, решена ли исходная проблема.']},
  {name:'router',story:document.querySelector('[data-world-story="router"]'),viewport:$('router-viewport'),variant:valid(params.get('router'),['graphite','titanium','midnight'],'titanium'),wifi:valid(params.get('wifi'),['waves','volume','streams','hybrid'],'hybrid'),titles:['Midnight Network','Раскрытие антенн','Подключение Ethernet','Индикаторы сети','Wi-Fi','Домашние устройства','Домашняя сеть'],descriptions:['Современный домашний маршрутизатор.','Антенны раскрываются вокруг независимых шарниров.','Кабель подключается к порту WAN.','Питание, WAN, LAN и Wi-Fi.','Сигнал распространяется в пространстве.','Ноутбук, смартфон, телевизор и другие устройства.','Домашняя сеть объединяет совместимые устройства.']},
  ...(coverageEnabled?[{name:'coverage',story:document.querySelector('[data-world-story="coverage"]'),viewport:$('coverage-viewport'),placement:coverageSelect.value,titles:['Home Coverage'],descriptions:['Сравнение расположения источника сигнала.']}]:[]),
  {name:'workbench',story:document.querySelector('[data-world-story="workbench"]'),viewport:$('workbench-viewport'),variant:valid(params.get('workbench'),['compact','top'],'compact'),titles:['Precision Workbench','Точность в деталях','Рабочее пространство'],descriptions:['Инструменты для точной работы.','Аккуратное соединение сменной биты.','Внимание к устройству и его деталям.']},
  {name:'finale',story:document.querySelector('[data-world-story="finale"]'),viewport:$('finale-viewport'),screen:valid(params.get('finaleScreen'),['working','ready','signature'],'signature'),titles:['Возвращение деталей','Материнская плата и охлаждение','Память и подключение','Крышка и крепления','Открытие ноутбука','Завершение истории'],descriptions:['Собираем устройство в обратном порядке.','Плата и охлаждение возвращаются в корпус.','RAM, SSD, Wi-Fi и аккумулятор возвращаются на место.','Крышка и винты в посадочных местах.','Ноутбук возвращается в рабочую позицию.','Расскажите, что случилось.']}
 ].filter(w=>w.story&&w.viewport);
 const secondaryByName=new Map(secondary.map(w=>[w.name,w]));
 let currentWorld='laptop',wantedWorld='laptop',pendingWorld=null,worldSwitch=0,worldFrame=0,directContact=location.hash==='#contacts'&&!params.has('finaleScreen')&&!params.has('finaleLength');
 const nameAt=(w,p)=>w.name==='diagnostics'?Math.min(4,Math.floor(p*5)):w.name==='workbench'?Math.min(2,Math.floor(p*3)):w.name==='coverage'?0:w.name==='finale'?p<.15?0:p<.35?1:p<.55?2:p<.70?3:p<.85?4:5:p<.15?0:p<.30?1:p<.45?2:p<.60?3:p<.75?4:p<.90?5:6;
 const optionsFor=w=>({mobile:media.matches,view:w.name==='router'?valid(params.get('routerView'),['story','home','openwrt','ports','leds','front','rear','top','threequarter','mobile'],'story'):'story',screen:w.screen,placement:coverageSelect?.value||w.placement,assembly:configuredAssembly(),director:configuredDirector()});
 function worldProgress(w){
  if(w.name==='coverage')return 1;
  const mobile=media.matches,track=mobile?w.story.querySelector('.world-visual-story'):w.story,sticky=mobile?(w.name==='finale'?w.story.querySelector('.finale-sticky'):w.viewport):w.story.querySelector('.world-stage'),r=track.getBoundingClientRect();
  const top=(Number.parseFloat(getComputedStyle(sticky).top)||stickyTop||76);
  const distance=track.offsetHeight-sticky.offsetHeight;
  return distance>20?clamp((top-r.top)/distance):clamp((innerHeight-r.top)/(innerHeight+r.height));
 }
 function worldCaption(w,p){
  const idx=nameAt(w,p),caption=w.viewport.querySelector('.world-caption');
  if(w.last!==idx){w.last=idx;caption.querySelector('.world-kicker').textContent=String(idx+1).padStart(2,'0')+' / '+String(w.titles.length).padStart(2,'0');caption.querySelector('.world-title').textContent=w.name==='router'&&p>.895&&p<.95?'OpenWrt · принцип работы':w.titles[idx];if(w.name==='diagnostics')w.story.querySelectorAll('.diagnostic-flow li').forEach((li,i)=>li.toggleAttribute('data-current',idx===i));}
  if(w.name==='router'){const title=p>.895&&p<.95?'OpenWrt · принцип работы':w.titles[idx];if(caption.querySelector('.world-title').textContent!==title)caption.querySelector('.world-title').textContent=title;}
  caption.querySelector('progress').value=p;const detail=caption.querySelector('.world-detail');if(detail){const t=w.name==='router'&&p>.895&&p<.95?'Возможности OpenWrt зависят от модели и совместимости роутера.':w.descriptions[idx];if(detail.textContent!==t)detail.textContent=t;}
 }
 function configureWorlds(on){
  for(const w of secondary){w.story.classList.toggle('world-story-enabled',on);w.story.classList.toggle('world-story-static',w.name==='coverage'||params.get('diagLayout')==='static'&&w.name==='diagnostics');if(!on){w.viewport.classList.remove('world-ready');w.story.querySelectorAll('[data-current]').forEach(n=>n.removeAttribute('data-current'));}}
 }
 function overlap(element){const r=element.getBoundingClientRect();return Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(stickyTop,r.top));}
 async function switchWorld(name){
  if(!app||!readyEnvironment||!permitted())return;
  const token=++worldSwitch;pendingWorld=name;
  if(name==='laptop'){
   if(anchorSkip){pendingWorld=null;return;}
   if(!active){setStory(true,{preserve:false});measure();update();}
   if(token!==worldSwitch)return;
   for(const w of secondary)w.viewport.classList.remove('world-ready');
   app.showWorld('laptop',viewport,progress);currentWorld='laptop';pendingWorld=null;root.classList.add('cinematic-ready');return;
  }
  const w=secondaryByName.get(name);if(!w)return;
  try{
   const prepared=await app.prepareWorld(name,w);
   if(!prepared||token!==worldSwitch||wantedWorld!==name||!app||!permitted()||overlap(w.viewport)<20)return;
   const p=worldProgress(w);root.classList.remove('cinematic-ready');hideCallouts();
   for(const other of secondary)other.viewport.classList.toggle('world-ready',false);
   if(app.showWorld(name,w.viewport.querySelector('.finale-render,.world-render')||w.viewport,p,optionsFor(w))){currentWorld=name;worldCaption(w,p);w.viewport.classList.add('world-ready');}
  }catch(e){w.viewport.setAttribute('data-world-fallback',String(e?.message||e));}finally{if(token===worldSwitch)pendingWorld=null;}
 }
 function chooseWorld(){
  if(!permitted())return;
  let next=null,best=0;
  if(!anchorSkip&&overlap(viewport)>20){next='laptop';best=overlap(viewport);}
  for(const w of secondary){if(w.name==='coverage'&&!coverageDetails?.open||w.name==='finale'&&directContact)continue;const score=overlap(w.viewport);if(score>best&&score>20){best=score;next=w.name;}}
  if(!next){if(pendingWorld){worldSwitch++;pendingWorld=null;}return;}
  if(next!==wantedWorld){wantedWorld=next;worldSwitch++;pendingWorld=null;}
  if(app&&readyEnvironment&&currentWorld!==next&&pendingWorld!==next)switchWorld(next);
  if(next==='laptop')return;
  if(!app&&!loading){boot({world:next});return;}
  const w=secondaryByName.get(next);
  if(currentWorld===next&&readyEnvironment){const p=worldProgress(w);worldCaption(w,p);app.setWorldProgress(p,optionsFor(w));}
 }
 function scheduleWorld(){if(!worldFrame)worldFrame=requestAnimationFrame(()=>{worldFrame=0;chooseWorld();});}
 const quality=valid(params.get('quality'),['AUTO','ULTRA','HIGH','MEDIUM','LOW','STATIC'],'AUTO'),labels=params.get('labels')!=='0';
 const configuredAssembly=()=>valid(params.get('assembly'),['stack','orbital','diagonal'],media.matches?'stack':'orbital');
 const configuredDirector=()=>valid(params.get('director'),['product','engineering','hybrid'],media.matches?'product':'hybrid');
 const length=()=>{const v=params.get('length');return v==='short'?250:v==='standard'?400:v==='cinematic'?600:valid(v,['250','300','400','600'],media.matches?'300':'400');};
 const settings=()=>({quality,variant:'titanium-midnight',pcb:'deepblue',mechanics:true,camera:'CINEMATIC',assembly:configuredAssembly(),director:configuredDirector(),progress,rotate:false,paused:false,explorer:progress>=.9,selected});
 let app=null,loading=false,generation=0,progress=0,selected='NONE',visible=false,disposed=false,failure=false,seen=false,readyEnvironment=false,active=false,timer=0,idle=0,restoreProgress=null,lastStage=-1,lastCallout=-10,calloutDirty=true,hovered='NONE',rect={width:1,height:1},stickyTop=0,anchorSkip=outsideAnchors.has(location.hash),anchorDeparted=false;
 if(params.get('mobileHero')==='a')root.classList.add('mobile-hero-a');else if(params.get('mobileHero')==='b')root.classList.add('mobile-hero-b');
 if(params.get('transition')==='calm')root.classList.add('cinematic-calm');
 try{if(['reload','back_forward'].includes(navType)&&!location.hash){const saved=JSON.parse(sessionStorage.getItem(storageKey)||'null');if(saved?.inside&&Number.isFinite(saved.progress))restoreProgress=clamp(saved.progress);}}catch{}
 function permitted(){return !disposed&&!failure&&motionAllowed()&&quality!=='STATIC';}
 function configure(){root.style.setProperty('--story-height',length()+'svh');root.style.setProperty('--finale-height',valid(params.get('finaleLength'),['130','180','220'],media.matches?'130':'180')+'svh');}
 function measure(){stickyTop=Number.parseFloat(getComputedStyle(stage).top)||0;rect={width:Math.max(1,viewport.clientWidth),height:Math.max(1,viewport.clientHeight)};calloutDirty=true;}
 function range(){return Math.max(0,story.offsetHeight-stage.offsetHeight);}
 function scrollProgress(){if(!active)return 0;const top=story.getBoundingClientRect().top;const r=range();return r>0?clamp((stickyTop-top)/r):0;}
 function setStory(on,{preserve=true}={}){
  if(on===active)return;const before=story.getBoundingClientRect(),oldBottom=before.bottom,oldY=scrollY,inside=before.top<=0&&before.bottom>0;
  active=on;root.classList.toggle('cinematic-active',on);
  if(!on){root.classList.remove('cinematic-progressing','cinematic-final','cinematic-ready');panel.hidden=true;progress=0;selected='NONE';}
  if(preserve&&!on){const after=story.getBoundingClientRect();if(oldBottom<=0)window.scrollTo({top:Math.max(0,oldY+(after.bottom-oldBottom)),behavior:'instant'});else if(inside)window.scrollTo({top:Math.max(0,oldY+before.top),behavior:'instant'});}
 }
 function updateCaption(p){const i=Math.min(9,Math.floor(p*10));if(lastStage!==i){lastStage=i;$('cinematic-step').textContent=String(i+1).padStart(2,'0')+' / 10';$('cinematic-step-title').textContent=scenes[i][1];$('cinematic-step-description').textContent=scenes[i][2];}$('cinematic-progress').value=p;root.style.setProperty('--assembly-progress',String(p));root.style.setProperty('--caption-opacity',String(.76+.24*Math.sin(Math.PI*(p===1?1:(p*10)%1))));root.classList.toggle('cinematic-progressing',active&&p>.035);root.classList.toggle('cinematic-final',active&&p>=.9);panel.hidden=!active||p<.9;}
 const nodes=new Map();
 function hideCallouts(){for(const n of nodes.values()){n.label.hidden=true;n.line.style.display='none';}}
 function renderCallouts(time){if(currentWorld!=='laptop'||!labels||!app||!active||progress<.40||selected!=='NONE'||!visible){hideCallouts();return;}if(!calloutDirty)return;if(time-lastCallout<50)return;lastCallout=time;calloutDirty=false;const ids=hovered!=='NONE'?[hovered]:labelsFor(progress).slice(0,media.matches?1:3),points=app.projectComponents(ids);hideCallouts();lineSvg.setAttribute('viewBox','0 0 '+rect.width+' '+rect.height);const used=[];
  for(const p of points){const x=p.x*rect.width,y=p.y*rect.height;let n=nodes.get(p.id);if(!n){const label=document.createElement('span');label.className='cinematic-callout-label';label.textContent=components[p.id][0];overlay.appendChild(label);const line=document.createElementNS('http://www.w3.org/2000/svg','path');line.setAttribute('fill','none');lineSvg.appendChild(line);n={label,line};nodes.set(p.id,n);}
   const w=Math.min(media.matches?130:170,rect.width*.40),h=28,side=x<rect.width*.5?-1:1;let lx=Math.max(10,Math.min(rect.width-w-10,x+(side<0?-w-44:44))),ly=Math.max(12,Math.min(rect.height-h-12,y-35));
   for(const u of used)if(lx<u.x+w&&lx+w>u.x&&Math.abs(ly-u.y)<h+8)ly=u.y+h+10;if(ly+h>rect.height-8)continue;used.push({x:lx,y:ly});n.label.hidden=false;n.label.style.width=w+'px';n.label.style.transform='translate3d('+lx+'px,'+ly+'px,0)';n.line.style.display='';n.line.setAttribute('d','M'+x+' '+y+' L'+(side<0?lx+w:lx)+' '+(ly+h/2));}
 }
 function choose(id,{focus=false}={}){if(!app||progress<.9)return;selected=components[id]?id:'NONE';select.value=selected;desc.textContent=selected==='NONE'?'Выберите деталь из списка или нажмите на модель.':components[selected][1];app.applyChange(settings(),{deferRender:true});calloutDirty=true;if(focus)select.focus();}
 select.addEventListener('change',()=>choose(select.value));close.addEventListener('click',()=>choose('NONE',{focus:true}));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected!=='NONE')choose('NONE',{focus:true});});
 function update(){if(!active)return;const next=scrollProgress();if(next===progress)return;progress=next;if(progress<.9&&selected!=='NONE'){selected='NONE';select.value='NONE';desc.textContent='Выберите деталь из списка или нажмите на модель.';}updateCaption(progress);calloutDirty=true;app?.applyChange(settings(),{deferRender:true});}
 function onState(s){if(s.status==='error'||s.internalError){failure=true;root.setAttribute('data-cinematic-fallback',s.error||s.internalError||'render');queueMicrotask(()=>drop());return;}if(s.status==='context-lost'){root.classList.remove('cinematic-ready');for(const w of secondary)w.viewport.classList.remove('world-ready');hideCallouts();}else if(s.status==='ready'&&readyEnvironment&&currentWorld==='laptop'&&active)root.classList.add('cinematic-ready');}
 function cancelSchedule(){clearTimeout(timer);timer=0;if(idle&&window.cancelIdleCallback)cancelIdleCallback(idle);idle=0;}
 function drop({collapse=true}={}){generation++;worldSwitch++;pendingWorld=null;for(const w of secondary)w.viewport.classList.remove('world-ready');currentWorld='laptop';cancelSchedule();loading=false;app?.dispose();app=null;readyEnvironment=false;hideCallouts();if(collapse){const local=secondary.find(w=>overlap(w.viewport)>20);setStory(false);configureWorlds(false);if(local)local.story.closest('section')?.scrollIntoView({block:'start',behavior:'instant'});}else root.classList.remove('cinematic-ready');}
 function yieldMain(){return globalThis.scheduler?.yield?globalThis.scheduler.yield():new Promise(r=>setTimeout(r,0));}
 async function boot({restore=false,world='laptop'}={}){
  const secondaryBoot=world!=='laptop';
  if(!permitted()||(!secondaryBoot&&(anchorSkip||!visible&&restoreProgress===null&&!restore))||app||loading)return;
  cancelSchedule();loading=true;const token=++generation;
  try{
   const {createApp}=await import('./scene/app.js');await yieldMain();if(token!==generation||!permitted()||(!secondaryBoot&&(anchorSkip||!visible&&restoreProgress===null&&!restore)))return;
   configure();
   // Only activate the long story after the renderer is actually constructible.
   const initial=restore?progress:restoreProgress??0;progress=initial;updateCaption(progress);
   app=createApp(secondaryBoot?(secondaryByName.get(world).viewport.querySelector('.finale-render,.world-render')||secondaryByName.get(world).viewport):viewport,settings(),onState,()=>{const saved=progress,was=currentWorld;drop({collapse:false});progress=saved;boot({restore:true,world:was});},{site:true,intro:!seen&&initial===0,onPick:id=>choose(id),onHover:id=>{hovered=id||'NONE';calloutDirty=true;},onFrame:f=>renderCallouts(f.timestamp)});
   seen=true;if(!secondaryBoot)setStory(true,{preserve:false});measure();updateCaption(progress);
   if(restoreProgress!==null){const top=scrollY+story.getBoundingClientRect().top;window.scrollTo({top:top-stickyTop+range()*restoreProgress,behavior:'instant'});restoreProgress=null;}
   else if(!secondaryBoot)update();
   await yieldMain();if(token!==generation||!app)return;
   // Direct lights render immediately, the environment map is prepared as a separate task.
   const prepared=await app.prepare();if(token!==generation||!app||!prepared)return;readyEnvironment=true;if(!secondaryBoot&&wantedWorld==='laptop'){root.classList.add('cinematic-ready');app.renderOnce();}else await switchWorld(wantedWorld==='laptop'?world:wantedWorld);scheduleWorld();
   // Interior geometry and its shaders are loaded at the first preparation scroll, not on the initial hero.
  }catch(e){if(token===generation){failure=true;root.setAttribute('data-cinematic-fallback',String(e?.message||e));drop();}}
  finally{if(token===generation)loading=false;}
 }
 function schedule({immediate=false}={}){if(!permitted()||anchorSkip||app||loading||(!visible&&restoreProgress===null))return;if(immediate){boot();return;}if(timer||idle)return;const delay=Math.max(0,1800-performance.now());timer=setTimeout(()=>{timer=0;if(!permitted()||anchorSkip||!visible&&restoreProgress===null)return;if(window.requestIdleCallback)idle=requestIdleCallback(()=>{idle=0;boot();},{timeout:1200});else boot();},delay);}
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible){if(anchorSkip)anchorDeparted=true;if(!app)cancelSchedule();}else{if(anchorSkip&&anchorDeparted&&story.getBoundingClientRect().top>=stickyTop-32){anchorSkip=false;anchorDeparted=false;}schedule({immediate:restoreProgress!==null});}});observer.observe(story);
 const resize=new ResizeObserver(()=>{measure();if(active)update();});resize.observe(viewport);
 document.addEventListener('click',e=>{const link=e.target.closest?.('a[href^="#"]');if(link?.hash==='#contacts'){directContact=true;}if(link&&outsideAnchors.has(link.hash)&&!app){anchorSkip=true;anchorDeparted=false;generation++;loading=false;cancelSchedule();}scheduleWorld();});
 window.addEventListener('hashchange',()=>{if(!app&&outsideAnchors.has(location.hash)){anchorSkip=true;anchorDeparted=anchorDeparted||!visible||story.getBoundingClientRect().top<-50;cancelSchedule();}});
 const unlockContact=()=>{if(directContact){directContact=false;scheduleWorld();}};window.addEventListener('wheel',unlockContact,{passive:true});window.addEventListener('touchstart',unlockContact,{passive:true});window.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key))unlockContact();});
 window.addEventListener('scroll',()=>{if(anchorSkip&&!active){const top=story.getBoundingClientRect().top;if(top<-50)anchorDeparted=true;else if(anchorDeparted&&top>=stickyTop-32){anchorSkip=false;anchorDeparted=false;}}if(active)update();else if(visible&&!anchorSkip){if(Math.abs(story.getBoundingClientRect().top)>12)schedule({immediate:true});else schedule();}scheduleWorld();},{passive:true});
 window.addEventListener('resize',()=>{if(active){configure();measure();const p=scrollProgress();progress=p;updateCaption(p);app?.applyChange(settings(),{deferRender:true});}else schedule();scheduleWorld();},{passive:true});
 media.addEventListener('change',()=>{configure();if(app){progress=scrollProgress();updateCaption(progress);app.applyChange(settings(),{deferRender:true});}});
 window.addEventListener('repair-motion',()=>{if(permitted()){failure=false;configureWorlds(true);schedule({immediate:true});scheduleWorld();}else drop();});
 window.addEventListener('pagehide',e=>{try{sessionStorage.setItem(storageKey,JSON.stringify({inside:active&&story.getBoundingClientRect().top<=0&&story.getBoundingClientRect().bottom>=stage.offsetHeight*.8,progress}));}catch{}if(e.persisted){app?.setSuspended(true);}else{disposed=true;drop({collapse:false});observer.disconnect();resize.disconnect();}});
 window.addEventListener('pageshow',e=>{if(e.persisted){app?.setSuspended(false);if(permitted())schedule({immediate:true});update();scheduleWorld();}});
 desc.textContent='Выберите деталь из списка или нажмите на модель.';
 configure();measure();configureWorlds(permitted());
 const worldVisibility=new IntersectionObserver(scheduleWorld,{threshold:[0,.25,.5,.75,1]});for(const w of secondary)worldVisibility.observe(w.viewport);worldVisibility.observe(viewport);
 if(outsideAnchors.has(location.hash))requestAnimationFrame(()=>{document.querySelector(location.hash)?.scrollIntoView({block:'start',behavior:'instant'});scheduleWorld();});
 const coverageClose=$('coverage-close'),coverageSummary=$('coverage-title');
 if(coverageClose)coverageClose.hidden=false;
 function closeCoverage(){if(!coverageDetails?.open)return;coverageDetails.open=false;coverageSummary?.focus({preventScroll:true});coverageSummary?.scrollIntoView({block:'nearest',behavior:'instant'});}
 coverageClose?.addEventListener('click',closeCoverage);
 coverageDetails?.addEventListener('keydown',e=>{if(e.key==='Escape'&&coverageDetails.open){e.preventDefault();e.stopPropagation();closeCoverage();}});
 coverageDetails?.addEventListener('toggle',()=>{if(!coverageEnabled)return;if(!coverageDetails.open&&pendingWorld==='coverage'){worldSwitch++;pendingWorld=null;}scheduleWorld();});
 window.addEventListener('hashchange',()=>{if(location.hash==='#coverage-experiment'&&coverageDetails){coverageDetails.open=true;scheduleWorld();}});
 coverageSelect?.addEventListener('change',()=>{if(currentWorld==='coverage'&&app)app.setWorldProgress(1,optionsFor(secondaryByName.get('coverage')));scheduleWorld();});
 scheduleWorld();
 // Diagnostic readout for local QA only; no HUD, external dependencies or user-agent gating.
 window.__repairCinematic={getState:()=>({progress,active,visible,loading,failure,selected,currentWorld,wantedWorld,worldProgress:secondaryByName.has(currentWorld)?worldProgress(secondaryByName.get(currentWorld)):progress,length:length(),assembly:configuredAssembly(),director:configuredDirector(),app:app?.getState()||null}),getApp:()=>app,setProgress:p=>{if(active){const top=scrollY+story.getBoundingClientRect().top;window.scrollTo({top:top-stickyTop+range()*clamp(p),behavior:'instant'});update();}},boot,setWorldProgress:(name,p)=>{const w=secondaryByName.get(name);if(!w)return;if(name==='finale')directContact=false;if(name==='coverage'&&coverageDetails)coverageDetails.open=true;const track=media.matches?w.story.querySelector('.world-visual-story'):w.story,sticky=media.matches?(w.name==='finale'?w.story.querySelector('.finale-sticky'):w.viewport):w.story.querySelector('.world-stage');const top=Number.parseFloat(getComputedStyle(sticky).top)||stickyTop||76;scrollTo({top:scrollY+track.getBoundingClientRect().top-top+Math.max(0,track.offsetHeight-sticky.offsetHeight)*clamp(p),behavior:'instant'});scheduleWorld();}};
 if(restoreProgress!==null)schedule({immediate:true});
}
