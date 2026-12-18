// Coordinates use metres. Flight headings increase clockwise from north.
const route=[
 // time, x, y, z, heading, bank, chase elevation, orbit offset
 [0,0,189,312,0,0,.46,0],
 [1.1,0,175,206,0,0,.48,0],
 [2.6,0,113,51,0,0,.64,0],
 [3.35,0,89,-27,0,0,.43,0],
 [4.45,0,73,-158,0,0,.195,0],
 [5.65,0,72,-337,.006,.02,.12,0],
 [6.6,3,72,-506,.045,-.19,.153,0],
 [8.1,42,65,-793,.19,-.32,.175,.07],
 [9.8,87,123,-1091,.142,.61,-.05,-.145],
 [11.5,126,186,-1359,.21,-.51,.253,.072],
 [13,181,145,-1519,.47,-.23,.335,0],
 [14.8,231,74,-1622,.51,.41,.52,-.09],
 [16.55,250,26,-1655,.46,.03,.26,.42],
 [17.6,252,24.25,-1660,.48,0,.095,1.33],
 [19.7,252,24.25,-1660,.51,0,.04,2.03],
 [21,253,27,-1662,.5,-.06,.14,.64],
 [22.4,283,84,-1721,.47,-.11,.015,0],
 [23.8,343,157,-1859,.38,.36,.079,0],
 [24.9,378,181,-1989,.1,.46,.145,0],
 [25.65,365,193,-2099,-.34,.77,.152,.02],
 [27,216,183,-2281,-1.06,.64,.275,.04],
 [28.5,-47,154,-2359,-1.55,.22,.36,0],
 [30,-325,202,-2341,-1.77,-.37,.24,0],
 [32.6,-786,315,-2121,-2.46,.73,.32,0],
 [35.4,-1116,339,-1713,-2.84,.45,.43,0],
 [38.8,-1181,270,-1102,-3.32,.38,.31,0],
 [42,-991,306,-578,-3.53,.015,.326,0],
 [45,-752,308,-120,-3.71,.16,.242,0],
 [48,-479,348,346,-3.88,.57,.325,0],
 [50.2,-164,268,509,-4.67,.87,.385,0],
 [51.8,-14,218,435,-5.94,.54,.42,0],
 [53.1,0,189,312,-TAU,0,.46,0]
];
const destinations=[
 {name:'霁雪天港',pos:V(0,189,312),yaw:0,pt:V(0,64,0)},
 {name:'岚桥林谷',pos:V(252,24,-1660),yaw:.49,pt:landing},
 {name:'曜环天枢',pos:V(326,166,-1780),yaw:.455,pt:V(455,182,-2040)},
 {name:'栖霞云台',pos:V(1230,34,-610),yaw:0,pt:east},
 {name:'千峰雪阁',pos:V(-1180,106,-925),yaw:0,pt:west}
];
const keys=new Set(),stick={x:0,y:0},pos=V(),pad=V();
const S={t:0,clock:0,auto:true,hold:1.65,yaw:0,camYaw:0,bank:0,lift:0,speed:0,boost:0,pitch:0,orbit:0,elev:.4,zoom:1,pan:0,tilt:0,panWait:0,roll:0,spin:0,freeze:false,target:1,ground:0,velocity:V(),control:0};
let old=V(),resetTrace=true;
function keySpline(t){
 let i=0;while(i<route.length-2&&route[i+1][0]<t)i++;
 let p=route[max(0,i-1)],a=route[i],b=route[i+1],q=route[min(route.length-1,i+2)];
 let d=b[0]-a[0],s=sat((t-a[0])/d),v=[];
 for(let k=1;k<a.length;k++){
 let m0=(b[k]-p[k])/(b[0]-p[0]),m1=(q[k]-a[k])/(q[0]-a[0]);
 if((b[k]-a[k])*(a[k]-p[k])<=0&&p!==a)m0=0;
 if((b[k]-a[k])*(q[k]-b[k])<=0&&q!==b)m1=0;
 const slope=abs((b[k]-a[k])/d)*2.23;
 m0=clamp(m0,-slope,slope);m1=clamp(m1,-slope,slope);
 v.push(mix(a[k],b[k],s*s*(3-2*s))+d*s*(1-s)*((1-s)*m0-s*m1))
 }return v
}
function guide(dt){
 if(S.hold>0)S.hold-=dt;else S.t+=dt;
 if(S.t>route.at(-1)[0])S.t-=route.at(-1)[0];
 let [x,y,z,h,b,e,o]=keySpline(S.t);pos.set(x,y,z);
 const past=keySpline(max(0,S.t-.02)),next=keySpline(min(route.at(-1)[0],S.t+.02));
 S.velocity.set(next[0]-past[0],next[1]-past[1],next[2]-past[2]).divideScalar(max(.02,min(.02,S.t)+min(.02,route.at(-1)[0]-S.t)));
 S.speed=S.velocity.length();S.yaw=h;S.bank=b;S.camYaw=h;S.elev=e;S.orbit=o;S.pitch=atan2(S.velocity.y,max(35,Math.hypot(S.velocity.x,S.velocity.z)));
 S.boost=smooth(118,182,S.speed);
 S.target=S.t<16?1:S.t<25.2?2:S.t<38?4:0;
}
function takeControl(){
 if(!S.auto)return;
 S.auto=false;S.control=S.speed>20?min(119,S.speed):0;S.lift=S.velocity.y;
 S.pan=wrap(S.pan+S.orbit);S.orbit=0;S.panWait=0;S.hold=0;
 S.speed=Math.hypot(S.velocity.x,S.velocity.z);
 $('auto').classList.remove('on');hideIntro()
}
function teleport(i){
 takeControl();keys.clear();let dest=destinations[i];pos.copy(dest.pos);
 S.velocity.set(0,0,0);Object.assign(S,{bank:0,roll:0,spin:0,yaw:dest.yaw,camYaw:dest.yaw,speed:0,control:0,lift:0,boost:0,pan:0,tilt:0,elev:i===0?.49:.159,pitch:0,target:[1,2,3,4,0][i]});
 resetTrace=true;toast(dest.name)
}
function demo(){
 keys.clear();Object.assign(S,{auto:true,t:0,hold:.15,pan:0,orbit:0,tilt:0,roll:0,spin:0,zoom:1});guide(0);resetTrace=true;$('auto').classList.add('on');toast(touch?'巡航演示  ·  推动摇杆接管':'巡航演示  ·  按方向键接管');hideIntro()
}
function barrel(dir=1){
 takeControl();if(!S.spin){S.spin=1;S.rollDir=dir}
}
const down=(...codes)=>codes.some(code=>keys.has(code))?1:0;
function manual(dt){
 let turn=clamp(down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+stick.x,-1,1);
 let accel=down('KeyW','ArrowUp')||stick.y>.16,brake=down('KeyS','ArrowDown')||stick.y<-.19;
 let lift=down('Space','KeyE')-down('ControlLeft','ControlRight','KeyQ'),fast=down('ShiftLeft','ShiftRight');
 if(brake)S.control=0;else if(accel||fast)S.control=124;
 S.speed=damp(S.speed,brake?0:fast?218:S.control,brake?2.65:fast?1.56:1.24,dt);
 S.boost=damp(S.boost,fast&&!brake?1:0,5,dt);
 S.yaw+=turn*mix(1.78,.89,sat(S.speed/215))*dt;
 S.camYaw+=wrap(S.yaw-S.camYaw)*(1-exp(-6.6*dt));
 S.bank=damp(S.bank,-turn*mix(.24,1,sat(S.speed/155)),4.8,dt);
 const dx=sin(S.yaw),dz=-cos(S.yaw),u=S.speed,look=max(7,u*.86);
 let desired=lift*(48+u*.32);
 if(!lift&&abs(pos.x)<54&&pos.z<335&&pos.z>-405&&dz<-.78&&u>1){
 const y0=73+max(0,(pos.z+104)*.285);
 if(pos.y<y0+20&&pos.y>y0-22)desired=clamp((y0-pos.y)*1.8-.26*u*smooth(-140,50,pos.z),-52,38)
 }
 let floorNow=surface(pos.x,pos.z)+3.68,avoid=-999;
 for(let i=1;i<=5;i++){
 let d=i*.2*look,ht=surface(pos.x+dx*d,pos.z+dz*d)+4;
 avoid=max(avoid,(ht-pos.y)*u/d)
 }
 S.lift=damp(S.lift,clamp(max(desired,avoid),-143,167),avoid>desired?9.2:4.8,dt);
 old.copy(pos);pos.x+=dx*u*dt;pos.z+=dz*u*dt;
 let low=surface(pos.x,pos.z)+3.66;
 if(low>pos.y+max(3,dt*168)){
 pos.copy(old);S.speed*=.63;S.lift=max(S.lift,54);low=floorNow
 }
 pos.y=clamp(pos.y+S.lift*dt,low,750);
 if(pos.y<=low+.01&&S.lift<0||pos.y>749&&S.lift>0)S.lift=0;
 S.velocity.copy(pos).sub(old).divideScalar(dt);
 if(Math.hypot(pos.x,pos.z+900)>3320){S.yaw=atan2(-pos.x,pos.z+900);S.speed=54;S.control=113;pos.x*=.982;pos.z=(pos.z+900)*.982-900;toast('正在返回云海空域')}
 S.pitch=damp(S.pitch,clamp(atan2(S.lift,max(57,u)),-.72,.78),6,dt);
 S.elev=damp(S.elev,clamp(.166-S.pitch*.63+.088*smooth(-130,180,pos.z)+.18*smooth(160,270,pos.z)*(1-smooth(0,40,S.speed)),-.25,.68),3.7,dt);
 if(S.spin){S.spin=max(0,S.spin-dt/1.06);S.roll=-S.rollDir*TAU*smooth(0,1,1-S.spin);if(!S.spin)S.roll=0}
 if(pos.distanceTo(destinations[S.target].pt)<69){
 let prev=S.target;S.target=(prev+1)%destinations.length;toast('已抵达  ·  '+destinations[prev].name)
 }
}
let dragging=false;
function flight(dt){
 S.clock+=dt;
 if(S.auto)guide(dt);else manual(dt);
 S.ground=surface(pos.x,pos.z);updateLight(pos);
 let bob=(.058+.147*(1-smooth(12,90,S.speed)))*sin(S.clock*2.13);
 hero.position.copy(pos);hero.position.y+=bob;
 hero.rotation.set(S.pitch,-S.yaw,S.bank+S.roll,'YXZ');
 suitPose(S.clock,S.speed,S.bank,S.boost);hero.updateMatrixWorld(true);
 if(!dragging){
 S.panWait-=dt;
 if(S.panWait<0){S.pan=damp(wrap(S.pan),0,3.8,dt);S.tilt=damp(S.tilt,0,3.8,dt)}
 }
 let h=S.camYaw+S.orbit+S.pan,e=clamp(S.elev+S.tilt,-.54,1.34),fly=smooth(26,137,S.speed);
 let fov=51+fly*5+S.boost*10,dist=(17.1+fly*2.88+S.boost*.85)*S.zoom;
 if(camera.aspect<1.33)dist*=pow(1.33/camera.aspect,.78);
 camera.position.set(-sin(h)*cos(e),sin(e),cos(h)*cos(e)).multiplyScalar(dist).add(pos);
 camera.position.y=max(camera.position.y,min(pos.y+dist*.52,surface(camera.position.x,camera.position.z)+1.05));
 let dh=camera.position.y-pos.y;
 let vibration=S.boost*.0014*sin(S.clock*51);
 camera.rotation.set(-atan2(dh,dist*cos(e))+.109+vibration,-h,S.bank*.148+vibration,'YXZ');
 camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();sky.position.copy(camera.position);
 rotor.forEach((r,i)=>{r.rotation.y=S.clock*(i%2?1:-1)*(.04+i*.01)})
}
