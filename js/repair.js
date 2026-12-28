const header = document.querySelector(".site-header");
const nav = document.querySelector("#site-nav");
const menu = document.querySelector(".menu-toggle");
const links = [...nav.querySelectorAll("a[href^='#']")];
const sections = links.map(link => document.querySelector(link.hash));
const compact = matchMedia("(max-width: 859px)");

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.toggleAttribute("data-collapsed", compact.matches && !open);
}

menu.hidden = false;
setMenu(false);
compact.addEventListener("change", () => {
  const focusInMenu = nav.contains(document.activeElement);
  setMenu(false);
  if (compact.matches && focusInMenu) menu.focus();
});
menu.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") === "false";
  setMenu(open);
  if (open) links[0].focus();
});
header.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener("click", event => {
  if (menu.getAttribute("aria-expanded") === "true" && !header.contains(event.target)) setMenu(false);
});
header.addEventListener("focusout", event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
links.forEach((link, index) => {
  link.addEventListener("click", event => {
    if (!compact.matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    setMenu(false);
    sections[index].setAttribute("tabindex", "-1");
    sections[index].focus({ preventScroll: true });
  });
});

let scrollFrame = 0;
function updateNavigation() {
  scrollFrame = 0;
  const marker = header.offsetHeight + Math.min(innerHeight * 0.26, 160);
  let active = sections.findLastIndex(section => section.getBoundingClientRect().top <= marker);
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
    active = sections.length - 1;
  }
  header.classList.toggle("is-scrolled", scrollY > 24);
  links.forEach((link, index) => {
    if (index === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

function scheduleNavigation() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateNavigation);
}

addEventListener("scroll", scheduleNavigation, { passive: true });
addEventListener("resize", scheduleNavigation);
addEventListener("pageshow", scheduleNavigation);
scheduleNavigation();

// HTML remains complete without this enhancement. No 3D module is loaded for static preferences.
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const finePointer=matchMedia('(hover: hover) and (pointer: fine)');
const connection=navigator.connection;
const motionToggle=document.querySelector('#animation-toggle')||document.querySelector('.motion-toggle');
const motionKey='repair.decorativeMotion';
let paused=false,lastMotion=null,largeText=false;
try{paused=localStorage.getItem(motionKey)==='paused';}catch{}
const params=new URLSearchParams(location.search);
const motionAllowed=()=>!paused&&!largeText&&!reduced.matches&&!connection?.saveData&&params.get('static')!=='1'&&params.get('quality')!=='STATIC';
const motionRegions=[...document.querySelectorAll('[data-motion]')],motionVisible=new Set();
function syncMotion(){
 const enabled=motionAllowed();
 root.toggleAttribute('data-motion-paused',!enabled);
 if(motionToggle){motionToggle.hidden=largeText||reduced.matches||Boolean(connection?.saveData)||params.get('static')==='1'||params.get('quality')==='STATIC';motionToggle.setAttribute('aria-pressed',String(enabled));}
 for(const region of motionRegions){const running=enabled&&!document.hidden&&motionVisible.has(region);region.toggleAttribute('data-motion-running',running);if(running)region.setAttribute('data-motion-ready','');else for(const key of ['--tilt-x','--tilt-y','--shine-x','--shine-y'])region.style.removeProperty(key);}
 if(lastMotion!==enabled){lastMotion=enabled;dispatchEvent(new CustomEvent('repair-motion',{detail:{enabled}}));}
}
motionToggle?.addEventListener('click',()=>{paused=!paused;try{localStorage.setItem(motionKey,paused?'paused':'playing');}catch{}syncMotion();});
reduced.addEventListener('change',syncMotion);connection?.addEventListener?.('change',syncMotion);document.addEventListener('visibilitychange',syncMotion);finePointer.addEventListener('change',syncMotion);
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)motionVisible.add(entry.target);else motionVisible.delete(entry.target);}syncMotion();});motionRegions.forEach(n=>observer.observe(n));
 const reveal=new IntersectionObserver(entries=>{for(const entry of entries){if(motionAllowed())entry.target.toggleAttribute('data-entered',entry.isIntersecting);else entry.target.removeAttribute('data-entered');}},{threshold:.08});document.querySelectorAll('[data-reveal]').forEach(n=>reveal.observe(n));
}
for(const card of document.querySelectorAll('.service-card')){
 let rect=null;
 card.addEventListener('pointerenter',()=>{rect=card.getBoundingClientRect();});
 card.addEventListener('pointermove',e=>{if(!rect||e.pointerType!=='mouse'||!finePointer.matches||!motionAllowed())return;const x=Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width)),y=Math.max(0,Math.min(1,(e.clientY-rect.top)/rect.height));card.style.setProperty('--tilt-x',((.5-y)*4).toFixed(2)+'deg');card.style.setProperty('--tilt-y',((x-.5)*4).toFixed(2)+'deg');card.style.setProperty('--shine-x',(x*100).toFixed(1)+'%');card.style.setProperty('--shine-y',(y*100).toFixed(1)+'%');},{passive:true});
 card.addEventListener('pointerleave',()=>{rect=null;for(const key of ['--tilt-x','--tilt-y','--shine-x','--shine-y'])card.style.removeProperty(key);});
}
// Preserve all copy and native controls at enlarged text/zoom. Do not pin
// a screen whose copy physically exceeds the available viewport.
function refreshTextScale(){
 const style=getComputedStyle(root),scaled=Number.parseFloat(style.fontSize)>=24||Number.parseFloat(style.zoom)>1.5;
 if(scaled===largeText)return;
 largeText=scaled;root.toggleAttribute('data-large-text',scaled);syncMotion();
}
refreshTextScale();
let scaleFrame=0;
function scheduleTextScale(){if(!scaleFrame)scaleFrame=requestAnimationFrame(()=>{scaleFrame=0;refreshTextScale();});}
if('ResizeObserver'in window){const textObserver=new ResizeObserver(scheduleTextScale);textObserver.observe(root);textObserver.observe(document.querySelector('.hero__copy'));}
addEventListener('resize',scheduleTextScale,{passive:true});
syncMotion();
if(document.querySelector('#cinematic-story'))import('./site-cinematic.js').then(({initCinematic})=>initCinematic({motionAllowed})).catch(()=>root.setAttribute('data-cinematic-fallback','module'));
