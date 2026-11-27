export const RADIUS=.29, HEIGHT=1.75, EYE=1.65;
export function floorAt(x,z,boxes){
 let best=-Infinity;
 for(const b of boxes){if(b.kind!=='floor')continue;
 const [cx,cy,cz]=b.center,[w,h,d]=b.size,a=b.rotationX||0;
 if(Math.abs(x-cx)>w/2 || Math.abs(z-cz)>d/2*Math.cos(a))continue;
 best=Math.max(best,cy-Math.tan(a)*(z-cz)+h/2/Math.cos(a));
 }return best;
}
export function blocked(x,y,z,boxes,r=RADIUS){return boxes.some(b=>{
 if(b.kind==='floor')return false;
 const [cx,cy,cz]=b.center,[w,h,d]=b.size;
 if(y+HEIGHT<=cy-h/2 || y>=cy+h/2)return false;
 const dx=x-Math.max(cx-w/2,Math.min(x,cx+w/2));
 const dz=z-Math.max(cz-d/2,Math.min(z,cz+d/2));
 return dx*dx+dz*dz<r*r;
});}
export function move(p,dx,dz,boxes){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08));
 for(let i=0;i<n;i++){
  const x=p[0]+dx/n,z=p[2]+dz/n;
  const supported=(xx,zz)=>{const f=floorAt(xx,zz,boxes);return Number.isFinite(f)&&f<=p[1]+.28&&f>=p[1]-.4;};
  if(!blocked(x,p[1],p[2],boxes)&&supported(x,p[2]))p[0]=x;
  if(!blocked(p[0],p[1],z,boxes)&&supported(p[0],z))p[2]=z;
 }return p;
}
export function rayBox(origin,dir,b,max=Infinity){
 let lo=0,hi=max;
 for(let i=0;i<3;i++){
  const min=b.center[i]-b.size[i]/2,maxi=b.center[i]+b.size[i]/2;
  if(Math.abs(dir[i])<1e-8){if(origin[i]<min||origin[i]>maxi)return null;continue;}
  let a=(min-origin[i])/dir[i],c=(maxi-origin[i])/dir[i];if(a>c)[a,c]=[c,a];lo=Math.max(lo,a);hi=Math.min(hi,c);if(lo>hi)return null;
 }return lo;
}
export function targetAt(origin,dir,targets,boxes){
 const hits=targets.map(t=>({t,d:rayBox(origin,dir,t,2.5)})).filter(h=>h.d!==null).sort((a,b)=>a.d-b.d);
 for(const {t,d} of hits){if(!boxes.some(b=>b.kind!=='floor'&&b.id!==t.collider&&rayBox(origin,dir,b,d-.04)!==null))return t;}
 return null;
}
