import {createFocusImageLoader} from './focus-image-loader.js?v=images-17';
const dialog=document.querySelector('#lightbox');
if(dialog){
 const items=[...document.querySelectorAll('[data-lightbox]')],image=dialog.querySelector('figure img'),caption=dialog.querySelector('figcaption'),loader=createFocusImageLoader();let current=0,previousFocus,request=0;
 function show(index){current=(index+items.length)%items.length;const item=items[current],next=items[(current+1)%items.length],own=++request,preview=item.querySelector('img');image.removeAttribute('srcset');image.src=preview?.currentSrc||preview?.src||item.dataset.lightbox;image.alt=window.i18n?.sourceAttribute(item,'data-caption')||item.dataset.caption;image.width=Number(item.dataset.fullWidth||preview?.naturalWidth||1);image.height=Number(item.dataset.fullHeight||preview?.naturalHeight||1);image.classList.add('loading-full');caption.textContent=`${current+1} / ${items.length} · ${image.alt}`;
 loader.select(item.dataset.lightbox,next!==item?next.dataset.lightbox:null).then(full=>{if(own!==request||!dialog.open)return;image.src=full.src;image.classList.remove('loading-full')}).catch(error=>{if(own===request)image.classList.remove('loading-full');if(error.name!=='AbortError')console.warn('Keeping image preview',item.dataset.lightbox)});
 }
 items.forEach((button,index)=>button.addEventListener('click',()=>{previousFocus=button;show(index);dialog.showModal();document.body.classList.add('modal-open');dialog.querySelector('.lightbox-close').focus()}));
 dialog.querySelector('.lightbox-close').onclick=()=>dialog.close();dialog.querySelector('.lightbox-prev').onclick=()=>show(current-1);dialog.querySelector('.lightbox-next').onclick=()=>show(current+1);
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();show(current-1)}if(e.key==='ArrowRight'){e.preventDefault();show(current+1)}});dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>{request++;loader.clear();document.body.classList.remove('modal-open');previousFocus?.focus()});
}
