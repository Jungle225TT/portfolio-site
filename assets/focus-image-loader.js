// Full-resolution images are requested only for the current item and its successor.
// Moving away cancels obsolete requests; decoded images can be reused on return.
export function createFocusImageLoader(){
 const ready=new Map(),pending=new Map();let selection=0;
 const key=url=>new URL(url,document.baseURI).href;
 function load(url,priority='high'){
  url=key(url);if(ready.has(url))return Promise.resolve(ready.get(url));
  if(pending.has(url)){pending.get(url).image.fetchPriority=priority;return pending.get(url).promise}
  const image=new Image();image.decoding='async';image.fetchPriority=priority;let rejectJob;
  const promise=new Promise((resolve,reject)=>{rejectJob=reject;image.onload=async()=>{try{await image.decode();if(!pending.has(url))return;pending.delete(url);ready.set(url,image);resolve(image)}catch(e){pending.delete(url);reject(e)}};image.onerror=()=>{pending.delete(url);reject(new Error('Image could not be loaded: '+url))}});
  pending.set(url,{image,promise,cancel(){image.onload=image.onerror=null;image.removeAttribute('src');pending.delete(url);rejectJob(new DOMException('Image selection changed','AbortError'))}});image.src=url;return promise;
 }
 return {
  select(current,next){const own=++selection,wanted=new Set([current,next].filter(Boolean).map(key));for(const [url,job]of pending)if(!wanted.has(url))job.cancel();const result=load(current);result.then(()=>{if(selection===own&&next)load(next,'low').catch(()=>{})}).catch(()=>{});return result;},
  clear(){selection++;for(const job of [...pending.values()])job.cancel();},
  get ready(){return [...ready.keys()]}
 };
}
