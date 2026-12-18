'use strict';
const $=id=>document.getElementById(id), {sin,cos,sqrt,atan2,abs,min,max,exp,PI,pow,floor,round}=Math,TAU=PI*2;
const sat=n=>min(1,max(n,0)), clamp=(n,a,b)=>min(b,max(a,n)),mix=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{let t=sat((x-a)/(b-a));return t*t*(3-2*t)}, damp=(a,b,d,dt)=>mix(a,b,1-exp(-d*dt)), wrap=a=>atan2(sin(a),cos(a));
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), color=h=>new T.Color(h);
let rng=46756;
const random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296),range=(a,b)=>mix(a,b,random()),pick=a=>a[floor(random()*a.length)];
const hash=(x,z)=>{let n=Math.imul(x,1103515245)^Math.imul(z,1640531527);n=Math.imul(n^n>>>16,0x45d9f3b);return ((n^n>>>16)>>>0)/4294967295};
function noise(x,z){let i=floor(x),j=floor(z),a=smooth(0,1,x-i),b=smooth(0,1,z-j);return mix(mix(hash(i,j),hash(i+1,j),a),mix(hash(i,j+1),hash(i+1,j+1),a),b)}
function fb(x,z){return noise(x,z)*.49+noise(x*2.14+16,z*2.14)*.27+noise(x*4.52,z*4.52+4)*.15+noise(x*9.6,z*9.6)*.09}
const canvas=$('scene'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.18,12500);
scene.background=color(0xbad3ed);scene.fog=new T.FogExp2(0xb5cce8,.000531);
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1;
const world=new T.Group();scene.add(world);
const sun=new T.DirectionalLight(0xffefd3,3.14);sun.position.set(740,740,-380);scene.add(sun,sun.target,new T.HemisphereLight(0xe0eeff,0x94a3c8,1.62));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;sun.castShadow=true;
sun.shadow.mapSize.setScalar(touch?1536:3072);sun.shadow.bias=-.00018;sun.shadow.normalBias=.18;
Object.assign(sun.shadow.camera,{near:10,far:2300,left:-385,right:385,top:385,bottom:-385});sun.shadow.camera.updateProjectionMatrix();
let shadowZone=-1;
function updateLight(p){
 const zone=p.z<-1150?1:p.z<-510?2:0;
 if(zone===shadowZone)return;
 shadowZone=zone;let t=zone===0?V(0,32,-95):zone===1?V(345,60,-1900):V(-50,-50,-870);
 sun.target.position.copy(t);sun.position.copy(t).add(V(740,740,-380));renderer.shadowMap.needsUpdate=true;
}
const loader=new T.TextureLoader();
function texture(url){let tex=loader.load(url);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=Math.min(6,renderer.capabilities.getMaxAnisotropy());return tex}
function paint(size,draw){
 const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex
}
function plumeMap(power){
 return paint(128,(c,n)=>{const d=c.createImageData(n,n);for(let j=0;j<n*n;j++){
 let r=Math.hypot(j%n-63.5,floor(j/n)-63.5)/64;
 d.data.set([255,255,255,255*pow(sat(1-r),power)],j*4)}c.putImageData(d,0,0)})
}
const glowMap=plumeMap(2.8),shadeMap=plumeMap(1.45);
const opaque=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:19,specular:0x16191d});
const armor=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:42,specular:0x787e8a});
const unlit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const colors=new Map();
function rgb(t){if(typeof t!=='number')return t;if(!colors.has(t))colors.set(t,color(t));return colors.get(t)}
const tone=(t,v)=>rgb(t).clone().multiplyScalar(v);
const white=0xeef5ff,ice=0xc6e3f7,slate=0x44546e,navy=0x192337,ink=0x0e1526,gold=0xd99139,gilt=0xffd889,red=0xd52030,azure=0x46eaff;
function group(parent,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
function mesh(parent,geo,mat,x=0,y=0,z=0){
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m
}
const v0=V(),v1=V(),v2=V(),axisY=V(0,1,0),tmpQ=new T.Quaternion(),tmpE=new T.Euler();
const shapes=new Map();
function unit(name,factory){
 if(!shapes.has(name)){let g=factory();if(g.index)g=g.toNonIndexed();shapes.set(name,g.attributes.position.array)}
 return shapes.get(name)
}
const cube=unit('cube',()=>new T.BoxGeometry());
const uvA=[0,0],uvB=[1,0],uvC=[1,1],uvD=[0,1];
// Assemble static details into one mesh per material and district.
class Batch {
 constructor(uv=false){this.p=[];this.c=[];if(uv)this.u=[]}
 point(p,c,uv){this.p.push(p.x,p.y,p.z);this.c.push(c.r,c.g,c.b);if(this.u)this.u.push(uv[0],uv[1])}
 tri(a,b,c,t,ua=uvA,ub=uvB,uc=uvC){let q=rgb(t);this.point(a,q,ua);this.point(b,q,ub);this.point(c,q,uc)}
 quad(a,b,c,d,t,ua=uvA,ub=uvB,uc=uvC,ud=uvD){this.tri(a,b,c,t,ua,ub,uc);this.tri(a,c,d,t,ua,uc,ud)}
 shape(ps,t,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 let col=rgb(t),rot=rx||ry||rz;
 if(rot)tmpQ.setFromEuler(tmpE.set(rx,ry,rz,'YXZ'));
 for(let i=0;i<ps.length;i+=3){
 v0.set(ps[i]*w,ps[i+1]*h,ps[i+2]*d);if(rot)v0.applyQuaternion(tmpQ);
 this.p.push(v0.x+x,v0.y+y,v0.z+z);this.c.push(col.r,col.g,col.b)}
 }
 box(t,x,y,z,w,h,d,rx,ry,rz){this.shape(cube,t,x,y,z,w,h,d,rx,ry,rz)}
 cyl(t,x,y,z,rt,rb,h,n=12,rx=0,ry=0,rz=0){
 let taper=rt/rb,id=n+':'+taper.toFixed(3);
 this.shape(unit(id,()=>new T.CylinderGeometry(taper,1,1,n)),t,x,y,z,rb,h,rb,rx,ry,rz)
 }
 line(t,a,b,w,d=w){
 const v=v1.subVectors(b,a),l=v.length();if(l<.0001)return;
 tmpQ.setFromUnitVectors(axisY,v.divideScalar(l));const q=rgb(t);
 for(let i=0;i<cube.length;i+=3){v0.set(cube[i]*w,cube[i+1]*l,cube[i+2]*d).applyQuaternion(tmpQ);
 this.p.push(v0.x+(a.x+b.x)*.5,v0.y+(a.y+b.y)*.5,v0.z+(a.z+b.z)*.5);this.c.push(q.r,q.g,q.b)}
 }
 hoop(t,x,y,z,r,w,h,n=64,phase=0,sweep=TAU){
 for(let i=0;i<n;i++){
 const a=phase+sweep*i/n,b=a+sweep/n;
 let mid=(a+b)*.5,r2=r*cos((b-a)/2);this.box(t,x+cos(mid)*r2,y,z+sin(mid)*r2,w,h,2*(r+w*.47)*sin((b-a)*.5),0,-mid)
 }}
 finish(parent=world,mat=opaque,shadow=true){
 if(!this.p.length)return;
 let g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
 if(this.u)g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));
 g.computeVertexNormals();g.computeBoundingSphere();
 const m=mesh(parent,g,mat);m.castShadow=shadow&&mat!==unlit;m.receiveShadow=mat!==unlit;
 this.p.length=this.c.length=0;if(this.u)this.u.length=0;return m
 }}
function halo(parent,x,y,z,size,col,opacity=1){
 let s=new T.Sprite(new T.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:col,opacity,fog:false}));
 s.scale.setScalar(size);s.position.set(x,y,z);parent.add(s);return s
}
