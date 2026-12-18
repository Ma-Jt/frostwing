const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{
const br=await chromium.launch({channel:'chrome',args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader'],headless:true});
try{
 const p=await br.newPage({viewport:{width:1400,height:840},offline:true});
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,950))});
 await p.goto(pathToFileURL(path.resolve('index.html')).href);await p.waitForSelector('.done',{state:'attached'});
 console.log(await p.evaluate(async()=>{
 let frames=0,start=performance.now();
 while(performance.now()-start<1900){await new Promise(done=>requestAnimationFrame(done));frames++}
 window.requestAnimationFrame=()=>0;
 let alerts=[],pen=10000,mt=0,tt=0;
 for(let i=0;i<53.1*60;i++){
 let t=i/60,[x,y,z]=keySpline(t),s=surface(x,z),d=y-s;
 if(d<pen){mt=t;pen=d}
 if(d<3.3&&tt<t-.16){alerts.push([t,x,y,z,s].map(v=>v.toFixed(1)));tt=t}
 }
 return {frames,sec:((performance.now()-start)/1000).toFixed(2),mt,pen,alerts:alerts.slice(0,12),shadow:[sun.shadow.map?.width,sun.shadow.camera.position.toArray()],gpu:renderer.getContext().getParameter(renderer.getContext().getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}
 }));
 console.log(await p.evaluate(()=>{
 const v=[];
 for(let t of [0,2.5,7,12,14.2,17,21,24,25,32,40,48]){
 S.auto=true;S.t=t;S.hold=0;guide(0);takeControl();keys.add('KeyW');let miny=10000,maxdy=0,ds=0;
 for(let i=0;i<300;i++){let prev=pos.clone();manual(1/60);miny=Math.min(miny,pos.y-surface(pos.x,pos.z));maxdy=Math.max(maxdy,Math.abs(pos.y-prev.y));ds+=pos.distanceTo(prev)}
 v.push([t,round(miny*100)/100,round(maxdy),round(ds)]);
 }return v;
 }))
}finally{await br.close()}
})()
