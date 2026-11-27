export async function prepareAssetCache(base,onAsset){
 if(!('serviceWorker' in navigator))return false;
 navigator.serviceWorker.addEventListener('message',event=>{if(event.data?.type==='lab5-asset')onAsset(event.data);});
 try{
  await navigator.serviceWorker.register(`${base}asset-cache-sw.js`,{scope:base});
  if(navigator.serviceWorker.controller)return true;
  await Promise.race([new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true})),new Promise(resolve=>setTimeout(resolve,2000))]);
  return !!navigator.serviceWorker.controller;
 }catch{return false;}
}
export async function clearSceneCache(){
 if('caches' in globalThis)await caches.delete('lab5-scene-v1');
}
export async function pruneSceneCache(base,paths){
 try{
  const allowed=new Set(paths.map(path=>new URL(base+path,document.baseURI).href));
  const cache=await caches.open('lab5-scene-v1');
  await Promise.all((await cache.keys()).filter(request=>!allowed.has(request.url)).map(request=>cache.delete(request)));
 }catch{}
}
