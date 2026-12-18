// Non-musical air flow and engine noise for the exported flight.
import {spawn} from 'node:child_process';
const N=48000,seconds=946/30,buf=Buffer.alloc(Math.round(seconds*N)*4);
let seed=5568;
const rand=()=>((seed=(Math.imul(seed,48271)+1337)>>>0)/2147483648)-1;
const {min,max,exp,abs,tanh}=Math;
const v=[[0,.45],[3.4,.57],[5.5,.89],[7.4,1],[9.7,.76],[11,.65],[13,.51],[14.9,.31],[16.8,.04],[19.8,.02],[21,.16],[22.5,.55],[23.8,.63],[25,.72],[27,.95],[29,1],[31.55,.95]];
const flybys=[[1.13,.15,.48,-.5],[2.8,.26,.64,0],[4.46,.42,.48,.15],[5.96,.23,.65,-.48],[7.82,.49,.32,.68],[11.22,.8,.23,-.77],[14.91,.46,.34,.8],[16.28,.31,.23,-.32],[21.73,.53,.66,.14],[24.49,.31,.92,.91],[25.36,.22,.86,.89],[26.21,.42,.53,.7],[28.92,.31,.62,-.78]];
let lp=[0,0],hp=[0,0],rush=[0,0],blast=[0,0],rumble=0,k=1;
for(let i=0;i<buf.length/4;i++){
 const t=i/N;
 if(t>v[k][0]&&k<v.length-1)k++;
 let [a,u]=v[k-1],[b,w]=v[k],f=(t-a)/(b-a),s=u+(w-u)*f*f*(3-2*f);
 let fade=max(0,min(1,(seconds-t)/.5,t/.18));
 const common=rand();
 rumble+=.016*(common-rumble);
 for(let ch=0;ch<2;ch++){
 let gust=0;
 for(const [time,span,amp,pan] of flybys)gust+=amp*exp(-(((t-time)/span)**2))*(1+(ch?1:-1)*pan*.53);
 const wind=rand()*.68+.32*common;
 lp[ch]+=(.029+.093*s)*(wind-lp[ch]);
 rush[ch]+=(.069+.39*s)*(rand()-rush[ch]);
 blast[ch]+=(.023+.056*gust)*(wind-blast[ch]);
 let x=(.114+.4*s)*rumble+(.047+.29*s)*lp[ch]+(.009+.026*s+.019*gust)*rush[ch]+(gust*.51+.05)*blast[ch];
 hp[ch]+=.0043*(x-hp[ch]);
 buf.writeInt16LE(Math.round(32765*tanh((x-hp[ch])*1.41)*fade),4*i+2*ch);
 }
}
const enc=spawn(process.env.FFMPEG||'ffmpeg',['-hide_banner','-loglevel','error','-y','-i','preview/凌霄-云海试飞.mp4','-f','s16le','-ac','2','-ar',String(N),'-i','-','-map','0:v','-map','1:a','-c:v','libx264','-threads','5','-crf','19','-preset','fast','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart','preview/凌霄-飞行演示.mp4'],{stdio:['pipe','inherit','inherit']});
enc.stdin.end(buf);enc.on('close',code=>process.exitCode=code);
