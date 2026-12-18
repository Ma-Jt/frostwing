const {chromium}=require('playwright'),{spawn}=require('child_process'),{once}=require('events'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs');
(async()=>{
const br=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const fps=30,total=946;
let enc;
try{
const p=await br.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1,offline:true});
p.on('pageerror',e=>console.log(e.stack));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,600))});
await p.goto(pathToFileURL(path.resolve('index.html')).href);
await p.waitForSelector('.done',{state:'attached'});
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;hideIntro();$('intro').hidden=true;$('loading').hidden=true});
await p.waitForTimeout(350);
await p.evaluate(()=>{S.t=0;S.hold=0;S.clock=0;resetTrace=true;S.auto=true;renderer.info.autoReset=true});
enc=spawn(process.env.FFMPEG||'ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-an','-vf','scale=iw:ih:out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:v','libx264','-threads','5','-crf','16','-preset','veryfast','-movflags','+faststart','preview/凌霄-云海试飞.mp4'],{stdio:['pipe','ignore','inherit']});
const finished=once(enc,'close');
for(let i=0;i<total;i++){
 await p.evaluate(i=>{S.t=i/30;S.hold=.04;renderStep(1/30)},i);
 let jpg=await p.screenshot({type:'jpeg',quality:95});
 if([0,88,155,238,335,424,551,723,846].includes(i))fs.writeFileSync('preview/'+String(i).padStart(3,'0')+'.jpg',jpg);
 if(!enc.stdin.write(jpg))await once(enc.stdin,'drain');
 if(i%120===0)console.log(i,new Date().toLocaleTimeString())
}
enc.stdin.end();console.log(await finished)
}finally{if(enc&&!enc.stdin.writableEnded)enc.stdin.end();await br.close()}
})()
