(()=>{
const root=document.querySelector('.profile-flow');if(!root)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const sections=[...root.querySelectorAll(':scope > .profile-section')],links=[...document.querySelectorAll('[data-profile-nav]')];
let raf=0,current='';
function updateNav(){raf=0;const threshold=Math.min(innerHeight*.3,250);let selected=sections[0];for(const section of sections)if(section.getBoundingClientRect().top<=threshold)selected=section;const id=selected.id;if(current===id)return;current=id;for(const a of links){if(a.dataset.profileNav===id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}const names={about:'关于',experience:'经历',skills:'技能',contact:'联系'};document.title=names[id]+' — 姜亭汀 Tingting JIANG';}
function onScroll(){if(!raf)raf=requestAnimationFrame(updateNav)}
window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll,{passive:true});window.addEventListener('hashchange',()=>requestAnimationFrame(updateNav));updateNav();
// Native anchor navigation keeps scrolling continuous and respects reduced motion.
for(const link of links)link.addEventListener('click',()=>{document.querySelector('.site-header').classList.remove('menu-open');const button=document.querySelector('.menu-button');button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','打开菜单')});
const jobCard=document.querySelector('.job-card'),pause=document.querySelector('.job-pause');pause.addEventListener('click',()=>{const stopped=jobCard.dataset.paused!=='true';jobCard.dataset.paused=String(stopped);pause.setAttribute('aria-pressed',String(stopped));pause.textContent=stopped?'继续滚动':'暂停滚动'});
// Only visible decorative motion runs. Work descriptions remain static and fully readable.
const motionObserver=new IntersectionObserver(entries=>{for(const e of entries){if(e.target===jobCard){jobCard.style.setProperty('--jobs-visible',e.isIntersecting?'running':'paused');jobCard.querySelector('.job-track').style.animationPlayState=e.isIntersecting?'':'paused'}else e.target.querySelectorAll('.map-marker circle').forEach(el=>el.style.animationPlayState=e.isIntersecting?'running':'paused')}},{rootMargin:'40px'});motionObserver.observe(jobCard);document.querySelectorAll('.city-card,.contact-city-card').forEach(el=>motionObserver.observe(el));
document.addEventListener('visibilitychange',()=>{root.classList.toggle('profile-suspended',document.hidden)});
if(!reduced.matches&&'IntersectionObserver' in window){const reveal=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('is-visible');reveal.unobserve(e.target)}},{rootMargin:'0px 0px 35px 0px',threshold:0.04});for(const el of root.querySelectorAll('.bento-card,.profile-skills .skill-block')){el.classList.add('reveal-ready');reveal.observe(el)}reduced.addEventListener('change',()=>{if(reduced.matches){root.querySelectorAll('.reveal-ready').forEach(el=>el.classList.add('is-visible'));reveal.disconnect()}})}
})();
