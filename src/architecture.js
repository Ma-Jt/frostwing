const rotor=[],B=new Batch(),L=new Batch(),tile=new Batch(true);
const tileMat=new T.MeshPhongMaterial({map:groundMap,vertexColors:true,side:T.DoubleSide,shininess:28,specular:0x333844});
function block(x,z,h,w,d){obstacles.push({x,z,h,w,d})}
function col(x,z,h,r){obstacles.push({x,z,h,r})}
function floorTile(t,x,y,z,w,d){
 let a=w*.5,b=d*.5;tile.quad(V(x-a,y,z-b),V(x-a,y,z+b),V(x+a,y,z+b),V(x+a,y,z-b),t,[0,0],[0,d/47],[w/47,d/47],[w/47,0])
}
function pagoda(x,y,z,r,levels=1,snow=true){
 const scale=r/30;
 B.box(slate,x,y-17.5,z,r*1.82,36,r*1.82);
 B.box(ice,x,y-5,z,r*1.87,8,r*1.87);
 B.box(gold,x,y-.6,z,r*1.93,1.6,r*1.93);
 for(let i=0;i<7;i++)for(let sign of [-1,1]){
 let q=(i-3)*.265*r;
 B.box(navy,x+q,y-13,z+sign*r*.83,.037*r,22,.21*r);
 B.box(navy,x+sign*r*.83,y-13,z+q,.21*r,22,.037*r)
 }
 for(let f=0;f<levels;f++){
 const span=r*(1-f*.18),h=span*.54,b=y+h;
 B.box(navy,x,y+h*.55,z,span*1.42,h*1.1,span*1.42);
 for(let s of [-1,1]){
 for(let j=-3;j<4;j++){
 const u=j*span*.2;
 for(let d=0;d<2;d++){
 let xx=x+(d?span*.72*s:u),zz=z+(d?u:span*.72*s);
 B.box(j%2?0xffd99a:0x9cc4dd,xx,y+h*.59,zz,d?.65:span*.13,h*.64,d?span*.13:.65);
 B.box(gold,xx+(d?0:span*.093),y+h*.52,zz+(d?span*.093:0),1.05,h,1.05)
 }}}
 B.box(gilt,x,b,z,span*1.6,1.6,span*1.6);
 for(let side=0;side<4;side++){
 const pt=(u,v,o=0)=>{
 let a=side*PI/2,p=span*(1-.89*v),yy=b+span*(.07+.44*v*v+.2*pow(abs(u),3)*(1-v)**2)+o;
 return V(x+p*(cos(a)+u*sin(a)),yy,z+p*(sin(a)-u*cos(a)))};
 const n=r>50?44:16;
 for(let i=0;i<n;i++){
 let u=i*2/n-1,v=u+2/n;
 for(let j=0;j<5;j++){
 let p=j/5,q=(j+1)/5;
 B.quad(pt(u,p),pt(u,q),pt(v,q),pt(v,p),tone(snow?0xd0e5f7:0x376177,range(.8,1.19)));
 B.line(i===0?gold:snow?0x90aabd:0x1a3549,pt(u,p,.12),pt(u,q,.12),i===0?1.35:.28)
 }
 B.line(navy,pt(u,0,-.65),pt(v,0,-.65),1.95,1.95);B.line(gilt,pt(u,0,.58),pt(v,0,.58),.7)
 }
 let e=pt(1,0);B.cyl(gold,e.x,e.y+1.9,e.z,.01,1.26,5.5,8)
 }
 y=b+span*.42;
 }
 B.cyl(gold,x,y+4,z,.12,2.2*scale,13*scale,8);
 block(x,z,y-r*.21,r*.98,r*.98);block(x,z,y+3,r*.5,r*.5);col(x,z,y+max(10,10.6*scale),max(2,2.4*scale))
}
function beacon(x,y,z,h,r){
 B.cyl(navy,x,y+h*.38,z,.53*r,r,h*.85,8);
 B.cyl(white,x,y+h*.43,z,.56*r,r*1.04,h*.83,8);
 for(let i=0;i<8;i++){
 let a=i*TAU/8;
 B.line(slate,V(x+r*cos(a),y,z+r*sin(a)),V(x+r*.53*cos(a),y+h*.82,z+r*.53*sin(a)),r*.114);
 }
 B.cyl(gold,x,y+h*.8,z,r*.68,r*.72,h*.045,8);
 L.cyl(0xffeca0,x,y+h*.86,z,r*.51,r*.56,h*.08,8);
 B.cyl(0x506584,x,y+h*.98,z,.01,r*.67,.18*h,8);
 B.cyl(white,x,y+h*.992,z,.015,r*.675,.177*h,8);
 B.cyl(gilt,x,y+h*1.08,z,.03,.64,.11*h,6);
 col(x,z,y+1.09*h,r)
}
function launch(){
 const y=62;
 B.cyl(0x2d3a51,0,44,0,145,107,31,64);
 B.cyl(ink,0,60,0,146,146,3.4,64);
 B.cyl(0x101829,0,60.5,0,63,63,3,64);
 for(let i=0;i<64;i++){
 let a=i*TAU/64,A=a+TAU/64-.002;
 const p=(r,ang,h=0)=>V(cos(ang)*r,y+h,sin(ang)*r);
 let q=69;
 for(let r of [79,116,145]){
 tile.quad(p(q,a),p(q,A),p(r,A),p(r,a),tone(white,range(1.33,1.83)),[0,0],[0,.285],[1,.29],[1,0]);q=r+.23
 }
 let mid=(a+A)/2,cs=cos(mid),sn=sin(mid);
 function panel(r,h,w,d,v,t,b=B){b.box(t,r*cs,y+h,r*sn,w,v,d,0,-mid)}
 panel(65.5,0,6.6,6.24,1,slate);
 panel(68,.72,4.5,4.6,1.4,i%4?ice:navy);
 panel(75,.24,12.5,.64,.4,i%4?slate:red);panel(66,1.57,1,3,.35,i%4?white:red,L);
 panel(64,.86,1.25,3.8,.21,azure,L);
 if(!(i%2)){panel(131,.12,16,.48,.26,slate);panel(144,1.3,3,5,3,navy);panel(144,2.99,2,3.2,.5,white,L)}
 }
 B.hoop(red,0,y+.14,0,77,1,.3,96);B.hoop(ice,0,61.5,0,143,3,.95,96);
 for(let r of [26,40,56,61]){B.hoop(slate,0,62,0,r,2,1,64);L.hoop(r===56?azure:0x569dc8,0,62.56,0,r,.39,.25,64)}
 for(let i=0;i<16;i++){
 let a=i*TAU/16,pt=(r,o,h)=>V(cos(a+o)*r,62.8+h,sin(a+o)*r);
 B.line(slate,pt(17,0,-.45),pt(54,0,-.45),.45);
 for(let r of [46,49,52])for(let s of [-1,1])L.line(0x67f6ff,pt(r,0,0),pt(r-2.2,s*.125,0),.65)
 }
 B.cyl(slate,0,62,0,13,13,1,12);L.cyl(azure,0,62.7,0,7,7,.36,8);
 col(0,0,63,145);
 B.box(slate,0,55,-272,126,12,342);B.box(ink,0,59,-272,131,5,341);block(0,-271,62,67,173);
 for(let j=0;j<17;j++){
 let z=-131-j*18.7;
 for(let s of [-1,1]){
 for(let i=0;i<3;i++)floorTile(tone(white,range(1.45,1.82)),s*(16.85+18.5*i),62,z,18.38,18.59);
 B.box(0x153250,0,61.95,z,15.4,.26,18.7);
 B.box(ice,s*7.22,62.15,z,.8,.15,18.55);L.box(azure,s*6.13,62.24,z,.3,.18,18.6);
 B.box(gold,s*8.22,62.25,z,.38,.1,18.6);L.line(0xb3ffff,V(0,62.35,z-2),V(s*2.4,62.35,z+.6),.81);
 if(j%2===0){
 let x=s*54;B.box(0x37455a,x,66,z,17,9,21);B.box(white,x,70.5,z,17.8,1,22);
 B.box(red,x,68,z+10.6,15,1,1);B.box(slate,x,65.5,z+10.8,13,4,.75);
 for(let a=-4;a<=4;a++)B.box(ice,x+a*1.35,65.5,z+11.1,.36,3.6,.4);
 block(x,z,71,9,12);
 }else{
 B.box(0x314a66,s*62,64,z,3,5,6);L.box(azure,s*62,67,z,2,.35,5)
 }}
 }
 for(let s of [-1,1]){
 for(let i=0;i<3;i++){let x=s*(133+i*23),z=-117+i*83;pagoda(x,59-i*3,z,30+i*2,i===1?2:1)}
 beacon(85*s,65,199,125,13);beacon(116*s,32,-192,75,11);
 for(let j=0;j<4;j++){
 let x=s*(79+j*10);B.cyl(white,x,49,-152,4.8,5.5,44);B.cyl(red,x,67,-152,5.14,5.14,3);B.cyl(ice,x,72,-152,4.5,4.95,2)
 }}
 pagoda(0,61,206,76);for(let s of [-1,1])pagoda(s*309,107,-574,29,2);
 B.finish();L.finish(world,unlit,false);tile.finish(world,tileMat)
}
function platform(x,y,z,r){
 B.cyl(0x3a3a4d,x,y-5,z,r,r*.8,8,48);B.cyl(gold,x,y-1,z,r*1.01,r*1.01,1.5,64);
 B.cyl(white,x,y-.24,z,r,r,.48,64);B.hoop(gold,x,y+.1,z,r-.64,1.2,.38);
 B.hoop(0xbe7528,x,y+.065,z,r*.38,.55,.2,48);
 for(let i=0;i<12;i++){
 let a=TAU*i/12,p=(k,v)=>V(x+cos(a+v)*r*k,y+.12,z+sin(a+v)*r*k);
 for(let s of [-1,1])B.line(gold,p(.37,0),p(.96,s*.23),.4);
 if(i%2===0){
 let xx=x+.94*r*cos(a),zz=z+.94*r*sin(a);
 B.cyl(navy,xx,y+1.5,zz,.47,1.1,3,6);L.cyl(0xffebaa,xx,y+3.5,zz,.64,.46,1.6,6);
 B.cyl(gold,xx,y+4.6,zz,.04,1,.78,6)
 }}
 col(x,z,y+.35,r)
}
function starTower(x,y,z,scale=1){
 let base=group(world,x,y,z);base.scale.setScalar(scale);
 B.cyl(0x3b3d52,0,0,0,106,87,27,32);
 B.cyl(white,0,12,0,103,106,6,32);B.cyl(gold,0,18,0,85,95,7,32);B.cyl(ink,0,35,0,65,85,32,16);
 for(let j=0;j<16;j++){
 let a=j*TAU/16;
 const p=(r,h,off=0)=>V(cos(a+off)*r,h,sin(a+off)*r);
 let xx=cos(a)*83,zz=sin(a)*83;
 B.cyl(white,xx,26,zz,5.4,10,24,8);B.cyl(gold,xx,38,zz,4.8,6.8,3,8);
 B.line(j%2?gilt:gold,p(85,22),p(59,78),4,5);
 B.line(gold,p(23,64),p(42,136),3.8);
 B.line(j%2?gold:gilt,p(42,136),p(3,337,j%2?.17:-.17),3.6);
 if(j%2===0){
 B.line(white,p(36,125),p(2,322),5,4);L.line(0x67ffff,p(38,139),p(3,316),1.8);
 B.line(gilt,p(39,142),p(56,107,.31),2.2);B.line(gold,p(56,107,.31),p(29,66,.56),2)
 }}
 B.cyl(gold,0,72,0,92,78,12,64);B.cyl(slate,0,80,0,92,93,5,64);
 B.cyl(white,0,84,0,89,92,4,64);B.hoop(gilt,0,81,0,92,2,3,96);
 for(let i=0;i<32;i++){
 let a=i*TAU/32,cs=cos(a),sn=sin(a);
 B.box(0xc98832,89*cs,90,89*sn,2.4,10,3.8,0,-a);
 B.box(gilt,89*cs,94,89*sn,2.4,1.4,18,0,-a);
 B.box(steel,91*cs,78,91*sn,6,8,4,0,-a);
 L.box(0x90eaff,94.12*cs,78,94.12*sn,.2,5.1,2,0,-a);
 if(i%4===0){
 B.cyl(gold,98*cs,31,98*sn,5,8,40,8);B.cyl(0x86ffff,98*cs,58,98*sn,.11,6,22,6)
 }
 }
 B.hoop(gilt,0,42,0,77,3,4,64);B.hoop(gold,0,51,0,71,3.6,2,64);
 B.cyl(0x13718c,0,109,0,37,18,47,16);B.cyl(0x389fb8,0,235,0,.21,38,209,16);
 B.cyl(gilt,0,339,0,1.4,7.8,55,10);
 L.cyl(0xfff9d1,0,369,0,.13,1.5,33,8);
 for(let [h,r] of [[115,125],[176,99],[238,74],[295,43]]){
 let g=group(base,0,h,0),bb=new Batch();rotor.push(g);
 bb.hoop(0xb86522,0,0,0,r,6,4,96);bb.hoop(gilt,0,2,0,r,6.7,1.5,96);bb.hoop(gold,0,-2,0,r,6.7,1.2,96);
 for(let i=0;i<24;i++){
 let a=i*TAU/24;
 bb.box(i%3?white:gilt,r*cos(a),0,r*sin(a),7,6.5,4,0,-a);
 if(!(i%3)){bb.cyl(gilt,r*cos(a),5,r*sin(a),.1,3,7,4);bb.cyl(azure,r*cos(a),-6,r*sin(a),3,.1,9,4)}
 }
 bb.finish(g,armor,false)
 }
 B.finish(base,armor);L.finish(base,unlit,false);halo(base,0,365,0,92,0xffdf94,1);
 col(x,z,y+scale*86,scale*99);col(x,z,y+scale*182,scale*43);col(x,z,y+scale*348,scale*27)
}
function sanctuaries(){
 platform(252,20,-1660,31);platform(-1180,100,-935,54);platform(1230,28,-620,59);B.finish();L.finish(world,unlit,false);
 starTower(455,43,-2040);
 pagoda(-1180,98,-1017,43,4);pagoda(1230,28,-703,42,3,false);
 for(let s of [-1,1]){beacon(-1180+s*69,90,-925,111,10);beacon(1230+s*73,18,-607,105,10)}
 const start=V(279,20,-1688),end=V(410,58,-1965);
 for(let i=0;i<32;i++){
 let a=start.clone().lerp(end,i/32),b=start.clone().lerp(end,(i+1)/32),c=a.clone().lerp(b,.5);
 B.box(ice,c.x,c.y-1.2,c.z,22,2.65,a.distanceTo(b),.124,-.442);
 B.box(white,c.x,c.y+.11,c.z,14,.32,a.distanceTo(b)-.28,.124,-.442);
 for(let s of [-1,1]){
 const off=V(s*9.45,1,s*4.46);
 B.line(gold,a.clone().add(off),b.clone().add(off),1.4);
 if(i%4===0)B.cyl(0x916031,a.x+off.x,a.y-22,a.z+off.z,2,1.1,51,7)
 }
 col(c.x,c.z,c.y,12)
 }
 B.finish();L.finish(world,unlit,false)
}
