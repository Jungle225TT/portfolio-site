/* Directional home entrances. Gallery retains its own wheel/drag controls. */
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const home=document.querySelector('#home');
 let busy=false,total=0,last=0,startY=null;
 const isHome=()=>home&&!home.hidden&&!document.querySelector('.menu-open')&&!busy;
 function go(direction){
  if(!isHome())return;
  busy=true;total=0;
  const gallery=direction<0;
  document.documentElement.classList.add('flow-leaving',gallery?'flow-to-gallery':'flow-to-about');
  const finish=()=>{
   if(gallery){location.hash='gallery';requestAnimationFrame(()=>{document.documentElement.classList.remove('flow-leaving','flow-to-gallery');document.documentElement.classList.add('flow-arrived-gallery');setTimeout(()=>document.documentElement.classList.remove('flow-arrived-gallery'),650);busy=false;});}
   else{
    sessionStorage.setItem('tingting-page-entry','about');
    const link=document.querySelector('[data-nav="about"]');
    location.assign(link?.href||'about.html#about');
   }
  };
  setTimeout(finish,reduced.matches?0:460);
 }
 if(home){
  window.addEventListener('wheel',e=>{
   if(!isHome()||e.ctrlKey||e.target.closest('input,textarea,select,[role="dialog"]'))return;
   const now=performance.now(),delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
   if(Math.abs(delta)<2)return;
   e.preventDefault();
   if(now-last>180||Math.sign(total)!==Math.sign(delta))total=0;
   last=now;total+=delta;
   if(Math.abs(total)>100)go(Math.sign(total));
  },{passive:false});
  window.addEventListener('touchstart',e=>{startY=isHome()&&!e.target.closest('a,button,input,textarea')&&e.touches.length===1?e.touches[0].clientY:null;},{passive:true});
  window.addEventListener('touchmove',e=>{if(startY!==null&&isHome())e.preventDefault();},{passive:false});
  window.addEventListener('touchend',e=>{if(startY===null)return;const delta=startY-e.changedTouches[0].clientY;startY=null;if(Math.abs(delta)>70)go(Math.sign(delta));},{passive:true});
  window.addEventListener('touchcancel',()=>{startY=null;},{passive:true});
  window.addEventListener('pageshow',()=>{busy=false;total=0;document.documentElement.classList.remove('flow-leaving','flow-to-gallery','flow-to-about');});
 }
 const profile=document.querySelector('.profile-flow');
 if(profile){
  const atTop=()=>scrollY<=2&&!busy&&!document.querySelector('.menu-open');
  const excluded=e=>e.target.closest('a,button,input,textarea,select,[role="dialog"],.messages');
  function returnHome(){
   if(!atTop())return;
   busy=true;total=0;
   document.documentElement.classList.add('flow-leaving','flow-to-home');
   sessionStorage.setItem('tingting-page-entry','home');
   setTimeout(()=>location.assign(document.querySelector('.wordmark').href),reduced.matches?0:460);
  }
  window.addEventListener('wheel',e=>{
   const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
   if(!atTop()||delta>=0||e.ctrlKey||excluded(e)){total=0;return;}
   if(Math.abs(delta)<2)return;
   e.preventDefault();
   const now=performance.now();if(now-last>180)total=0;
   last=now;total+=delta;if(total < -100)returnHome();
  },{passive:false});
  window.addEventListener('touchstart',e=>{startY=atTop()&&!excluded(e)&&e.touches.length===1?e.touches[0].clientY:null;},{passive:true});
  window.addEventListener('touchmove',e=>{if(startY!==null&&atTop()&&e.touches.length===1&&e.touches[0].clientY>startY)e.preventDefault();},{passive:false});
  window.addEventListener('touchend',e=>{if(startY===null)return;const distance=e.changedTouches[0].clientY-startY;startY=null;if(distance>70)returnHome();},{passive:true});
  window.addEventListener('touchcancel',()=>{startY=null;},{passive:true});
  window.addEventListener('pageshow',()=>{busy=false;total=0;document.documentElement.classList.remove('flow-leaving','flow-to-home');});
 }
 if(home&&sessionStorage.getItem('tingting-page-entry')==='home'){
  sessionStorage.removeItem('tingting-page-entry');
  document.documentElement.classList.add('flow-arrived-home');
  setTimeout(()=>document.documentElement.classList.remove('flow-arrived-home'),750);
 }
 if(document.querySelector('.profile-flow')&&sessionStorage.getItem('tingting-page-entry')==='about'){
  sessionStorage.removeItem('tingting-page-entry');
  document.documentElement.classList.add('flow-arrived-about');
  setTimeout(()=>document.documentElement.classList.remove('flow-arrived-about'),750);
 }
})();
