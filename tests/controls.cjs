const {chromium}=require('playwright'),fs=require('fs'),{pathToFileURL}=require('url'),path=require('path'),assert=require('node:assert/strict'),os=require('os');
(async()=>{
 const br=await chromium.launch({channel:'chrome',args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader'],headless:true});
 try{
 const file=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'fw-check-')),'凌霄 离线游戏.html');
 fs.copyFileSync('index.html',file);
 const errs=[],external=[];
 for(let mobile of [false,true]){
 const p=await br.newPage({viewport:mobile?{width:844,height:390}:{width:1440,height:900},hasTouch:mobile,isMobile:mobile,offline:true,acceptDownloads:true});
 p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,250))});
 p.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())});p.on('pageerror',e=>errs.push(String(e)));
 await p.goto(pathToFileURL(file).href);await p.waitForSelector('.done',{state:'attached'});await p.waitForTimeout(560);
 if(!mobile){
 await p.keyboard.down('w');await p.waitForTimeout(500);await p.keyboard.up('w');
 assert(await p.evaluate(()=>!S.auto&&S.speed>60));
 await p.keyboard.down('d');await p.keyboard.down('Shift');await p.waitForTimeout(1200);await p.keyboard.up('d');await p.keyboard.up('Shift');
 console.log('boost',await p.evaluate(()=>[S.speed,S.yaw,pos.toArray()]));assert(await p.evaluate(()=>S.speed>140&&S.yaw>.45));
 await p.keyboard.down('s');await p.waitForTimeout(2300);await p.keyboard.up('s');assert(await p.evaluate(()=>S.speed<6));
 await p.keyboard.press('r');await p.keyboard.down('Space');await p.waitForTimeout(600);await p.keyboard.up('Space');assert(await p.evaluate(()=>pos.y>195));
 await p.keyboard.press('f');await p.waitForTimeout(310);assert(await p.evaluate(()=>Math.abs(S.roll)>0.05));
 await p.keyboard.press('h');assert(await p.locator('main').evaluate(e=>e.classList.contains('hide')));await p.keyboard.press('h');
 await p.keyboard.press('v');assert(await p.evaluate(()=>sound));await p.keyboard.press('v');
 const pending=p.waitForEvent('download');await p.keyboard.press('p');let dl=await pending;console.log('photo',dl.suggestedFilename(),fs.statSync(await dl.path()).size);
 await p.keyboard.press('Escape');await p.waitForTimeout(220);assert(await p.evaluate(()=>S.freeze));await p.screenshot({path:'/tmp/fwhelp.jpg'});await p.keyboard.press('Escape');
 }else{
 await p.screenshot({path:'/tmp/fwphone.jpg'});
 let client=await p.context().newCDPSession(p);
 const touch=async(type,points)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:points});
 let b=await p.locator('#stick').boundingBox();
 await touch('touchStart',[{x:b.x+b.width*.7,y:b.y+9,id:1}]);await p.waitForTimeout(600);await touch('touchEnd',[]);
 assert(await p.evaluate(()=>!S.auto&&S.yaw>.08));
 await p.locator('[data-key=KeyS]').tap();
 }
 await p.locator('#map').click();await p.waitForTimeout(160);await p.screenshot({path:'/tmp/fwmap'+mobile+'.jpg'});
 await p.locator('#ports button').nth(2).click();await p.waitForTimeout(240);
 assert(await p.evaluate(()=>!S.auto&&Math.abs(pos.x-326)<1));await p.locator('#auto').click();await p.waitForTimeout(250);assert(await p.evaluate(()=>S.auto&&S.t<2));
 if(mobile){
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(440);await p.screenshot({path:'/tmp/fwvertical.jpg'});
 await p.locator('#help').tap();await p.locator('#resume').tap()
 }
 await p.close()
 }
 console.log('errors',errs,external);assert.equal(errs.length+external.length,0)
 }finally{await br.close()}
})()
