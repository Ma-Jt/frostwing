const horizon=texture(media.horizon);horizon.wrapS=T.MirroredRepeatWrapping;horizon.wrapT=T.ClampToEdgeWrapping;
const sky=mesh(scene,new T.SphereGeometry(9000,48,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{sky:{value:horizon}},
 vertexShader:'varying vec3 ray; void main(){ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D sky; varying vec3 ray;
 void main(){
 vec3 n=normalize(ray);float a=asin(n.y);
 float v=a*.84+.50;vec3 k=texture2D(sky,vec2(atan(n.x,-n.z)/3.14159265+.54,v)).rgb;
 k=mix(k,vec3(.037,.176,.48),smoothstep(.89,1.36,v));
 k=mix(k,vec3(.39,.55,.775),1.-smoothstep(-.03,.33,v));
 k=mix(k,vec3(.534,.68,.86),.54*exp(-abs(a)*6.1));
 gl_FragColor=vec4(k,1.);
 #include <colorspace_fragment>
 }`}));
sky.renderOrder=-100;
const rock=texture(media.stone);
const cliffMat=new T.MeshLambertMaterial({map:rock,side:T.DoubleSide,vertexColors:true});
const groundMap=paint(512,(c,n)=>{
 let d=c.createImageData(n,n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 let a=fb(x/42,y/42)*70+fb(x*.14,y*.14)*78+random()*40+70;
 d.data.set([a,a+3,a+7,255],4*(y*n+x))}
 c.putImageData(d,0,0)
});
groundMap.wrapS=groundMap.wrapT=T.MirroredRepeatWrapping;groundMap.anisotropy=4;
const soilMat=new T.MeshLambertMaterial({map:groundMap,vertexColors:true,side:T.DoubleSide});
const Boulder=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:rock});
function outcrops(){
 if(!rocks.p.length)return;
 const m=rocks.finish(world,Boulder),g=m.geometry;
 let p=g.attributes.position,n=g.attributes.normal,uv=[],c=g.attributes.color;
 for(let i=0;i<p.count;i++){
 let x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=abs(n.getX(i)),b=abs(n.getY(i)),d=abs(n.getZ(i));
 uv.push((a>d?z:x)/76,(b>.68?(a>d?x:z):y)/78);
 let shade=b>.7?.84:1.09,bright=c.getX(i)>.54?1.37:2.44;
 c.setXYZ(i,c.getX(i)*bright*shade,c.getY(i)*bright*shade,c.getZ(i)*bright*shade);
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
}
const leafMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const contact=new T.MeshBasicMaterial({map:shadeMap,transparent:true,opacity:.74,color:0x182a4b,side:T.DoubleSide,depthWrite:false});
const summits=[],obstacles=[];
const landing=V(252,20,-1660),spire=V(455,43,-2040),west=V(-1180,100,-935),east=V(1230,28,-620);
function rim(m,a){return m.r*(1+.098*sin(a*3+m.s)+.074*sin(a*7+m.s*2)+.05*cos(13*a-m.s)+.041*sin(a*23+m.s*4))}
function hill(m,x,z,r){
 let h=(fb((x+23)*.011,z*.011)-.51)*min(105,m.r*.4)-smooth(.7,1,r)*min(45,m.r*.19);
 if(m.hub)h*=smooth(.25,.76,r);
 return m.h+h
}
function surface(x,z,props=true){
 let y=-295;
 for(const m of summits){
 let dx=x-m.x,dz=z-m.z;
 if(abs(dx)>1.23*m.r||abs(dz)>1.23*m.r)continue;
 const r=Math.hypot(dx,dz)/rim(m,atan2(dz,dx));
 if(r<=1.04)y=max(y,hill(m,x,z,r)+1)
 }
 if(props){
 for(const o of obstacles){
 let dx=abs(x-o.x),dz=abs(z-o.z);
 if(o.r?dx*dx+dz*dz<o.r*o.r:dx<o.w&&dz<o.d)y=max(y,o.h)}
 }
 return y
}
const fir=texture(media.fir);fir.wrapS=fir.wrapT=T.ClampToEdgeWrapping;
const firMat=new T.MeshLambertMaterial({map:fir,side:T.DoubleSide,vertexColors:true,alphaTest:.42,alphaToCoverage:true});
const trees=new Batch(true),rocks=new Batch(),soil=new Batch(true),walls=new Batch(true),treeShadows=new Batch(true);
function pine(x,y,z,h,snow,detail){
 const w=h*range(.235,.35),rot=random()*PI,b=y-.5;
 const c=tone(snow?0x9fdbff:pick([0xc0eaea,0xe6ffef,0xd3ffff,0xb6dcca]),range(1.35,2.1));
 for(let j=0;j<2;j++){
 const a=rot+j*PI*.5,dx=cos(a)*w,dz=sin(a)*w;
 trees.quad(V(x-dx,b,z-dz),V(x+dx,b,z+dz),V(x+dx,b+h,z+dz),V(x-dx,b+h,z-dz),c)
 }
 if(detail){let r=w*2;treeShadows.quad(V(x-r,y+.32,z-r),V(x-r,y+.32,z+r),V(x+r,y+.32,z+r),V(x+r,y+.32,z-r),white)}
}
function summit(x,z,r,h,snow=false,hub=false,far=false){
 const m={x,z,r,h,snow,hub,s:range(0,6)};summits.push(m);
 const N=far?26:r>165?84:r>72?54:32, K=far?4:r>165?22:8,O=[];
 const palette=snow?[0xf1f7ff,0xcddffb]:[0xaacf56,0x436533];
 const capColor=(x,z,u)=>{
 let k=sat((fb(.019*x,.019*z)-.37)*3.1);
 let c=color(palette[0]).lerp(rgb(palette[1]),k).multiplyScalar(snow?1.62:2.18);
 if(u>.75&&!snow)c.lerp(rgb(0xd1c6a4),smooth(.78,1,u)*.74);
 return c};
 let last;
 for(let j=0;j<=K;j++){
 let row=[],u=j/K;
 for(let i=0;i<N;i++){
 const a=i*TAU/N,l=rim(m,a)*u,xx=x+cos(a)*l,zz=z+sin(a)*l;
 let p=V(xx,hill(m,xx,zz,u),zz);
 row.push(p);if(j===K)O.push(p)
 }
 if(j)for(let i=0;i<N;i++){
 let k=(i+1)%N,a=row[i],b=row[k],c=last[k],d=last[i],uv=p=>[p.x/90,p.z/90];
 let col=capColor(a.x,a.z,u);
 soil.tri(d,b,a,col,uv(d),uv(b),uv(a));if(j>1)soil.tri(d,c,b,col,uv(d),uv(c),uv(b))
 }
 last=row
 }
 const layers=far?[0,.12,.57,1]:[0,.02,.075,.19,.42,.7,1];
 let U=[0];for(let i=1;i<=N;i++)U.push(U[i-1]+O[i%N].distanceTo(O[i-1])/112);
 for(let j=1;j<layers.length;j++){
 let u=layers[j],row=O.map((p,i)=>{
 let k=1+sin(PI*u)*.155+u*.34+range(-.028,.028)*min(1,u*12)+min(1,u*10)*.033*sin(i*27);
 return V(x+(p.x-x)*k,mix(p.y,-760,u)+range(-1,1)*min(6,u*49),z+(p.z-z)*k)});
 for(let i=0;i<N;i++){
 let k=(i+1)%N,a=last[i],b=last[k],c=row[k],d=row[i],uv=(p,f)=>[U[f],p.y/124];
 let dir=i*TAU/N;
 let col=tone(snow?0xedefff:0xfff4df,(1.1+.27*sin(i*27)+range(-.13,.22)+.21*max(0,cos(dir+.6)))*(1-u*.88));
 if(!far&&j<=3&&r>95&&hash(i,j)*.7+.3*sin(i*44)> .41){
 const c1=V().lerpVectors(a,b,.5),ww=a.distanceTo(b);
 const hh=ww*1.48;
 rocks.shape(unit('rock',()=>new T.DodecahedronGeometry(1)),tone(snow?0xdadfea:0x998c79,.87+hash(i+6,j)*.32),c1.x,c1.y-hh*.77,c1.z,ww*.53,hh,ww*.55,.08,dir,.1)
 }
 
 if(j===1&&snow)col=tone(white,1.38);
 if(j===1&&!snow&&random()<.55)col.lerp(rgb(0x78933b),.6);
 walls.quad(a,b,c,d,col,uv(a,i),uv(b,i+1),uv(c,i+1),uv(d,i))
 }
 last=row
 }
 const count=far?0:min(800,round(r*r/(snow?199:74)));
 for(let i=0;i<count;i++){
 let a=random()*TAU,k=sqrt(random())*.96,l=k*rim(m,a),xx=x+cos(a)*l,zz=z+sin(a)*l;
 if(hub&&k<.41||abs(xx)<70&&zz<100&&zz>-505||Math.hypot(xx-252,zz+1660)<36)continue;
 let yy=hill(m,xx,zz,k)-1.3;
 const bridge=zz<-1664&&zz>-1980&&abs(xx-(279+(-1688-zz)*.473))<18;
 const blocked=bridge||abs(xx-455)<121&&abs(zz+2040)<116||abs(xx-1230)<70&&abs(zz+620)<129||abs(xx+1180)<72&&abs(zz+935)<118;
 if(blocked)yy-=83;
 if(random()<.13){
 let s=range(3,12);rocks.shape(unit('rock',()=>new T.DodecahedronGeometry(1)),snow?0xd0e1ff:pick([0x918a75,0x848774,0x747566]),xx,yy-1,zz,s,.74*s,s*.85,.35,a)
 }else if(fb(xx*.012,zz*.012)>.385)pine(xx,yy,zz,range(10,28),snow,(r>168||hub)&&!touch)
 }
 if(walls.p.length>230000||trees.p.length>310000)flushHills()
}
function flushHills(){
 walls.finish(world,cliffMat,false);
 const turf=soil.finish(world,soilMat,false);
 if(turf){
 let geom=turf.geometry,n=geom.attributes.normal,ps=geom.attributes.position,dict=new Map(),key=i=>ps.getX(i)*34117+ps.getZ(i);
 for(let i=0;i<n.count;i++){
 const k=key(i);if(!dict.has(k))dict.set(k,V());
 v0.fromBufferAttribute(n,i);if(v0.y<0)v0.negate();dict.get(k).add(v0)
 }
 for(let i=0;i<n.count;i++){const v=dict.get(key(i)).normalize();n.setXYZ(i,v.x,v.y,v.z)}
 }trees.finish(world,firMat,true);treeShadows.finish(world,contact,false);outcrops()
}
function mountains(){
 summit(0,132,205,26,true,true);
 summit(-178,-102,121,38,true);summit(168,-110,101,30,true);summit(-46,-314,96,5,true);
 summit(-300,-570,150,99,true);summit(290,-660,130,67,true);
 summit(-162,-924,89,13,true);summit(-412,-1095,156,77,true);summit(535,-1008,167,110,true);
 summit(351,-1280,118,32,false);summit(-50,-1380,145,51,false);
 summit(252,-1660,204,14,false,true);summit(455,-2040,236,31,false,true);
 summit(602,-1690,165,65,false);summit(-155,-1830,151,30,false);
 summit(-1180,-935,208,90,true,true);summit(1230,-620,215,18,false,true);
 for(let i=0;i<250;i++){
 let x=range(-2650,2650),z=range(-3370,1650),r=range(32,183);
 if(z>-2350&&z<500&&x>-500&&x<850||summits.some(m=>(m.x-x)**2+(m.z-z)**2<(m.r+r*.95+40)**2))continue;
 summit(x,z,r,range(-120,220),z>-1050&&x<770,false,abs(x)>1740||z>820||z<-2580)
 }
 for(let i=0;i<110;i++){
 let a=i*2.4,d=range(2850,4600);
 summit(sin(a)*d,cos(a)*d-800,range(44,191),range(-157,270),true,false,true)
 }
 flushHills()
}
function clouds(){
 const mistMap=paint(256,(c,n)=>{
 let d=c.createImageData(n,n);
 for(let i=0;i<n*n;i++){
 let x=(i%n)/n,y=floor(i/n)/n,edge=Math.hypot(x-.5,y-.5)*2,
 k=fb(x*6,y*6)*.75+fb(x*20,y*20)*.25,
 a=smooth(.37,.83,k+.4-edge*.5)*smooth(1,.51,edge),br=169+80*(1-y)+32*k;
 d.data.set([br*.94,br*.975,br+7,255*a],4*i)}
 c.putImageData(d,0,0)
 });
 const mat=new T.ShaderMaterial({uniforms:{mist:{value:mistMap}},transparent:true,depthWrite:false,vertexShader:`
 attribute vec2 size;attribute vec3 shift;varying vec2 tc;varying float alpha;
 void main(){tc=uv;vec4 v=viewMatrix*vec4(shift,1.);
 alpha=smoothstep(0.,290.,-v.z)*(1.-smoothstep(1700.,3600.,-v.z));
 v.xy+=position.xy*size;gl_Position=projectionMatrix*v;}`,
 fragmentShader:`uniform sampler2D mist;varying vec2 tc;varying float alpha;
 void main(){vec4 a=texture2D(mist,tc);gl_FragColor=vec4(a.rgb,a.a*alpha*.68);
 #include <colorspace_fragment>
 }`});
 let g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1)),p=[],s=[];
 for(let i=0;i<(touch?300:555);i++){
 let x=range(-2670,2670),z=range(-3460,1270),w=range(490,1350);
 p.push(x,range(-448,-165)+(i%9?0:134),z);s.push(w,w*range(.34,.6))
 }
 g.setAttribute('shift',new T.InstancedBufferAttribute(new Float32Array(p),3));
 g.setAttribute('size',new T.InstancedBufferAttribute(new Float32Array(s),2));
 g.instanceCount=s.length/2;const c=mesh(world,g,mat);c.frustumCulled=false;c.renderOrder=1;
 const bank=mesh(world,new T.PlaneGeometry(14000,14000),new T.MeshBasicMaterial({color:0xb2c6e4,map:groundMap.clone()}),0,-620,0);bank.material.map.repeat.setScalar(10);bank.rotation.x=-PI/2
}
