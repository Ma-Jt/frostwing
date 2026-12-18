const areas=['霁雪天港','岚桥林谷','曜环天枢','栖霞云台','千峰雪阁'];
let introTimer,toastTimer;
function hideIntro(){$('intro').style.opacity='0'}
function toast(msg){$('notice').textContent=msg;$('notice').style.opacity='1';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('notice').style.opacity='0',2100)}
const tickMarks=Array.from({length:19},()=>{let span=document.createElement('span');$('tape').append(span);return span});
const setText=(id,v)=>{if($(id).textContent!==String(v))$(id).textContent=v};
let lastZone=-1;
function hud(){
 let x=pos.x,z=pos.z;
 let place=x>820&&z>-1550?3:x<-770&&z<-335?4:z<-1840&&x>50?2:z<-1200?1:0;
 if(lastZone!==place){
 $('zone').textContent=areas[place];lastZone=place;
 $('dots').innerHTML=areas.map((a,i)=>i===place?'<i>◆</i>':'◇').join(' ')
 }
 let speed=S.auto?S.speed:Math.hypot(S.speed,S.lift);
 setText('mode',S.boost>.56?'加力':speed<2?'悬停':S.auto?'巡航':speed<40?'低速':'飞行');
 setText('speed',round(3.6*speed));setText('alt',round(3400+pos.y).toLocaleString('en-US'));
 setText('agl',max(0,round(pos.y-S.ground)));$('bar').style.clipPath='inset(0 '+(100-4*round(25*sat(speed/218)))+'% 0 0)';
 let a=((S.camYaw+S.orbit+S.pan)*180/PI%360+360)%360;
 let n=round(a/5);
 tickMarks.forEach((m,j)=>{
 let i=n-9+j;m.style.left=50+(i*5-a)*1.16+'%';let t=i%9===0?['N','NE','E','SE','S','SW','W','NW'][(i/9+8)%8]:' ';
 if(m.textContent!==t)m.textContent=t;m.style.opacity=i%9?.47:.98
 });
 setText('bearing',String(round(a)%360).padStart(3,'0'));
 let dest=destinations[S.target],d=pos.distanceTo(dest.pt);setText('dest',dest.name);setText('distance',d<1000?round(d)+' m':(d/1000).toFixed(2)+' km')
}
function chart(){
 let ctx=$('chart').getContext('2d'),X=x=>550+x*.29,Z=z=>310+(z+990)*.211;
 ctx.clearRect(0,0,1100,620);ctx.strokeStyle='#77bdd21c';
 for(let i=0;i<24;i++){ctx.strokeRect(i*50,0,.3,620);ctx.strokeRect(0,i*50,1100,.3)}
 for(let m of summits){
 ctx.beginPath();for(let j=0;j<48;j++){
 let a=j*TAU/48,r=rim(m,a);ctx.lineTo(X(m.x+r*cos(a)),Z(m.z+r*sin(a)))}
 ctx.closePath();ctx.fillStyle=m.snow?'#799bb976':'#448f828f';ctx.fill()
 }
 ctx.beginPath();for(let i=0;i<route.at(-1)[0];i+=.19){let p=keySpline(i);ctx.lineTo(X(p[0]),Z(p[2]))}
 ctx.strokeStyle='#ffe097ab';ctx.lineWidth=2;ctx.setLineDash([8,7]);ctx.stroke();ctx.setLineDash([]);
 ctx.save();ctx.translate(clamp(X(pos.x),14,1086),clamp(Z(pos.z),14,606));ctx.rotate(S.yaw);
 ctx.fillStyle='#ffcf77';ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(-14,14);ctx.lineTo(0,7);ctx.lineTo(14,14);ctx.fill();ctx.restore();
 $('ports').replaceChildren();
 destinations.forEach(({pt,name},i)=>{
 let el=document.createElement('button');el.textContent=name;el.style.left=X(pt.x)/11+'%';el.style.top=(Z(pt.z)+(i===2?-6:36))/6.2+'%';
 el.onclick=()=>{teleport(i);panel('')};$('ports').append(el)
 })
}
let panelName='';
function panel(name){
 panelName=name;S.freeze=!!name;$('overlay').hidden=!name;keys.clear();stick.x=stick.y=0;dragging=false;updateSound();
 if(name){
 $('manual').hidden=name!=='help';$('atlas').hidden=name!=='map';$('title').textContent=name==='map'?'空域地图':'飞行操控';
 if(name==='map')chart();$('resume').focus()
 }
}
function photo(){
 drawFrame();
 canvas.toBlob(blob=>{
 if(!blob){toast('暂时无法保存照片');return}
 let a=document.createElement('a'),url=URL.createObjectURL(blob);a.download='凌霄·'+areas[lastZone]+'-'+Date.now()+'.png';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),6000)
 });
 $('flash').animate([{background:'#fff9'},{background:'#fff0'}],340)
}
function switchMode(){if(S.auto){takeControl();toast('手动飞行')}else demo()}
$('auto').onclick=switchMode;$('photo').onclick=photo;$('sound').onclick=toggleSound;
$('close').onclick=$('resume').onclick=()=>panel('');
$('map').onclick=()=>panel('map');$('help').onclick=()=>panel('help');
$('overlay').onclick=e=>{if(e.target===$('overlay'))panel('')};
const controls=['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Space','ShiftLeft','ShiftRight','ControlLeft','ControlRight','KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE'];
addEventListener('keydown',e=>{
 let k=e.code;
 if(e.metaKey||e.altKey||e.ctrlKey&&!k.startsWith('Control'))return;
 if(e.repeat)return;
 if(k==='Escape'||k==='Slash'){panel(S.freeze?'':'help');return}
 if(k==='KeyM'){panel(panelName==='map'?'':'map');return}
 if(S.freeze)return;
 if(controls.includes(k)){e.preventDefault();takeControl();keys.add(k);return}
 if(k==='KeyF')barrel(keys.has('KeyA')?-1:1);
 if(k==='KeyC')switchMode();
 if(k==='KeyR')teleport(0);
 if(k==='KeyH')$('hud').classList.toggle('hide');
 if(k==='KeyV')toggleSound();if(k==='KeyP')photo()
});
addEventListener('keyup',e=>keys.delete(e.code));
let dx=0,dy=0;
canvas.onpointerdown=e=>{if(!dragging){dragging=true;dx=e.clientX;dy=e.clientY;canvas.setPointerCapture(e.pointerId)}};
canvas.onpointermove=e=>{
 if(!dragging||!canvas.hasPointerCapture(e.pointerId))return;
 S.pan=wrap(S.pan-(e.clientX-dx)*.006);
 S.tilt=clamp(S.tilt-(e.clientY-dy)*.005,-.62,1);dx=e.clientX;dy=e.clientY;S.panWait=1.25
};
canvas.onlostpointercapture=()=>dragging=false;
canvas.onwheel=e=>{S.zoom=clamp(S.zoom+e.deltaY*.00096,.71,2.6)};
if(touch){
 document.body.classList.add('mobile');$('intro').textContent='推动摇杆接管飞行';
 const js=$('stick');
 js.onpointerdown=e=>{takeControl();js.setPointerCapture(e.pointerId);js.onpointermove(e)};
 js.onpointermove=e=>{
 if(!js.hasPointerCapture(e.pointerId))return;
 let r=js.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,m=max(33,Math.hypot(x,y));
 stick.x=x/m;stick.y=-y/m;$('knob').style.transform='translate('+33*stick.x+'px,'+(-33*stick.y)+'px)'
 };
 js.onlostpointercapture=()=>{stick.x=stick.y=0;$('knob').style.transform=''};
 for(let el of document.querySelectorAll('#pad button')){
 let k=el.dataset.key;el.onpointerdown=e=>{takeControl();el.setPointerCapture(e.pointerId);keys.add(k)};el.onlostpointercapture=()=>keys.delete(k)
 }}
addEventListener('blur',()=>{keys.clear();stick.x=stick.y=0;dragging=false});
function resize(){
 const w=innerWidth,h=innerHeight;
 renderer.setPixelRatio(min(devicePixelRatio,sqrt((touch?1400000:3000000)/(w*h))));
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();last=0
}
addEventListener('resize',resize);
let last=0;
document.addEventListener('visibilitychange',()=>{last=0;updateSound()});
function renderStep(dt){
 if(!S.freeze){flight(dt);effects(dt);hud();updateSound()}
 drawFrame()
}
function loop(now){
 if(!document.hidden&&(!S.freeze||!last))renderStep(last?clamp((now-last)/1000,.001,.08):.016);
 last=now;requestAnimationFrame(loop)
}
async function initialize(){
 resize();mountains();clouds();launch();sanctuaries();buildSuit();effectsInit();
 await new Promise(done=>{let n=0;function poll(){if(horizon.image&&rock.image&&fir.image||n++>160)done();else setTimeout(poll,24)}poll()});
 renderStep(.016);$('loading').classList.add('done');introTimer=setTimeout(hideIntro,7200);requestAnimationFrame(loop)
}
initialize().catch(e=>{console.error(e);$('loadText').textContent='加载失败，请用新版 Chrome 浏览器打开'});
