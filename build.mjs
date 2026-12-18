import { readFileSync as file, writeFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL(".",import.meta.url)));
const read=path=>file(path,"utf8");
const assets=Object.fromEntries(readdirSync('assets').filter(p=>/\.webp$/.test(p)).map(p=>[p.split('.')[0],'data:image/webp;base64,'+file('assets/'+p).toString('base64')]));
const engine=read('vendor/three.module.min.js').replace(/export\s*\{([^}]+)\};?\s*$/,(block,ids)=>
 'return {'+ids.split(',').map(id=>id.trim().split(/\s+as\s+/).reverse().join(':')).join(',')+'};');
const program=['base','world','architecture','pilot','flight','fx','main'].map(f=>read('src/'+f+'.js')).join('\n');
const source='/*!\n'+read('vendor/THREE-LICENSE.txt')+'\n*/\nconst T=(()=>{'+engine+'})();\nconst media='+JSON.stringify(assets)+';\n'+program;
const html=read('src/page.html').replace('/*css*/',()=>read('src/style.css')).replace('/*js*/',()=>source.replace(/<\/script/gi,'<\\/script'));
writeFileSync('index.html',html);
console.log((Buffer.byteLength(html)/1048576).toFixed(2)+' MiB');
