const {chromium}=require('playwright'),fs=require('fs'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{
 const br=await chromium.launch({channel:'chrome',args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader'],headless:true});
 try{
 const p=await br.newPage({viewport:{width:1366,height:768},offline:true});
 p.on('console',msg=>console.log(msg.text().slice(0,1150)));p.on('pageerror',e=>console.log(e.stack?.slice(0,900)));
 let start=Date.now();await p.goto(pathToFileURL(path.resolve('index.html')).href);
 await p.waitForSelector('.done',{state:'attached',timeout:18000});
 console.log('ms',Date.now()-start,await p.evaluate(()=>[renderer.info.render,renderer.info.memory,S.t]));
 await p.evaluate(()=>{window.requestAnimationFrame=()=>0;hideIntro()});
 await p.waitForTimeout(500);
 for(let t of process.argv.slice(2).map(Number)){
 const info=await p.evaluate(t=>{S.t=t;S.hold=.05;resetTrace=true;renderStep(.016);return [S.speed,renderer.info.render.triangles]},t);
 await p.screenshot({path:'/tmp/fw'+t+'.jpg',quality:90});console.log(t,info)
 }
 }finally{await br.close()}
})()
