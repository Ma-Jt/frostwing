function band(n,fabric=false){
 let uv=[],g=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array((n+1)*6),3),cs=[],ix=[];
 for(let i=0;i<=n;i++){
 let t=i/n,k=fabric?(t>.92?gilt:0xeb0925):0x95eaff,c=tone(k,fabric?1:.95*(1-t)**1.3);
 uv.push(0,t,1,t);cs.push(c.r,c.g,c.b,c.r,c.g,c.b);
 if(i){let a=i*2;ix.push(a-2,a-1,a,a-1,a+1,a)}
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('position',points.setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.Float32BufferAttribute(cs,3));g.setIndex(ix);
 const mat=fabric?new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:26,specular:0x551100}):
 new T.ShaderMaterial({side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  uniforms:{power:{value:0},tip:{value:0}},
  vertexShader:`varying vec2 u;varying float depth;void main(){
  vec4 v=modelViewMatrix*vec4(position,1.);depth=-v.z;u=uv;gl_Position=projectionMatrix*v;}`,
  fragmentShader:`varying vec2 u;varying float depth;uniform float power;uniform float tip;void main(){
  float r=abs(u.x*2.-1.);
  float edge=.36*exp(-r*r*6.)+.64*exp(-r*r*82.);
  float fade=smoothstep(1.,13.,depth)*pow(1.-u.y,1.35);
  vec3 col=mix(vec3(.12,.32,1.),vec3(.13,.78,1.),tip);
  col=mix(col,vec3(.85,1.,1.),exp(-r*r*83.)*.74);
  gl_FragColor=vec4(col,power*edge*fade);
  #include <colorspace_fragment>
  }`});
 const m=mesh(scene,g,mat);m.frustumCulled=false;m.renderOrder=fabric?0:3;
 return {points,m,n,history:Array.from({length:n+1},()=>V())}
}
let shadow=mesh(scene,new T.PlaneGeometry(7.8,6.6),contact.clone());shadow.rotation.x=-PI/2;
const runs=[],strips=[];
const windG=new T.BufferGeometry(),windPos=new T.BufferAttribute(new Float32Array(132*6),3),specks=[];
windG.setAttribute('position',windPos.setUsage(T.DynamicDrawUsage));
const wind=new T.LineSegments(windG,new T.LineBasicMaterial({color:0xd5f6ff,transparent:true,opacity:.37,blending:T.AdditiveBlending,depthWrite:false}));
wind.frustumCulled=false;scene.add(wind);
function effectsInit(){
 for(let a of exhausts)runs.push({...a,...band(34)});
 for(let a of silks)strips.push({...a,...band(26,true)});
 for(let i=0;i<132;i++)specks.push([range(0,TAU),range(7,48),range(0,146),range(.36,1)])
}
let pp=V(),rr=V(),ln=V(),rv=V(),aPoint=V(),rPoint=V();
function effects(dt){
 const fly=smooth(1,65,S.speed),tim=S.clock;
 let alt=pos.y-S.ground;
 shadow.visible=alt<84;shadow.position.copy(pos);shadow.position.y=S.ground+.42;shadow.material.opacity=.96*(1-smooth(0,72,alt));shadow.scale.setScalar(.8+alt*.034);
 for(let a of runs){
 let {width:w,node,main,tip,history:h,n,points:p,m}=a;
 node.getWorldPosition(pp);
 if(resetTrace)for(let i=0;i<=n;i++)h[i].copy(pp).addScaledVector(S.velocity,-i*.013);
 h[0].copy(pp);let mixRate=1-exp(-dt*(tip?49:64));
 for(let j=1;j<=n;j++)h[j].lerp(h[j-1],mixRate);
 m.visible=S.speed>6;
 m.material.uniforms.power.value=(tip?.73:main?.54:.44)*fly*(.5+.59*S.boost);
 m.material.uniforms.tip.value=tip?1:0;
 for(let j=0;j<=n;j++){
 const u=j/n;
 ln.subVectors(h[min(j+1,n)],h[max(0,j-1)]);rv.subVectors(camera.position,h[j]);
 rr.crossVectors(ln,rv).normalize().multiplyScalar(w*(1.62-.69*u)*(1+S.boost*.36));
 let z=h[j];p.setXYZ(j*2,z.x-rr.x,z.y-rr.y,z.z-rr.z);p.setXYZ(j*2+1,z.x+rr.x,z.y+rr.y,z.z+rr.z)
 }p.needsUpdate=true
 }
 for(let {s,node,n,points:p} of strips){
 node.getWorldPosition(pp);
 for(let j=0;j<=n;j++){
 let u=j/n,w=.093*(1-.33*u),x=s*(.7+fly*1.47)*u+.14*u*sin(10*u-6*tim+s),y=-(1-fly*.85)*2.46*u+.19*u*sin(tim*8-u*12+s)+sin(PI*u)*.2;
 aPoint.set(x,y,(1.15+fly*2.85)*u).applyQuaternion(hero.quaternion).add(pp);
 rPoint.set(w*cos(u*4+tim),w,w*sin(u*5-tim)).applyQuaternion(hero.quaternion);
 p.setXYZ(j*2,aPoint.x-rPoint.x,aPoint.y-rPoint.y,aPoint.z-rPoint.z);p.setXYZ(j*2+1,aPoint.x+rPoint.x,aPoint.y+rPoint.y,aPoint.z+rPoint.z)
 }p.needsUpdate=true
 }
 resetTrace=false;
 wind.visible=fly>.05;wind.material.opacity=.063*fly+.24*S.boost;
 if(wind.visible)for(let i=0;i<specks.length;i++){
 let a=specks[i];a[2]=(a[2]+S.speed*dt)%146;
 let x=cos(a[0])*a[1],y=sin(a[0])*a[1];
 for(let j=0;j<=1;j++){
 rv.set(x,y,a[2]-128-j*(.56+13.3*S.boost)*a[3]).applyQuaternion(hero.quaternion).add(pos);
 windPos.setXYZ(i*2+j,rv.x,rv.y,rv.z)}
 }
 windPos.needsUpdate=true
}
let sound=false,audioSystem;
function toggleSound(){
 if(!audioSystem){
 let ctx=new (window.AudioContext||window.webkitAudioContext)(),buf=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),samples=buf.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 let src=ctx.createBufferSource();src.buffer=buf;src.loop=true;src.start();
 let f=ctx.createBiquadFilter(),g=ctx.createGain(),hp=ctx.createBiquadFilter();
 f.type='lowpass';f.Q.value=.6;hp.type='highpass';hp.frequency.value=53;
 g.gain.value=0;src.connect(f).connect(hp).connect(g).connect(ctx.destination);audioSystem={ctx,f,g}
 }
 sound=!sound;audioSystem.ctx.resume();$('sound').classList.toggle('on',sound);$('mute').style.display=sound?'none':'';
 $('sound').setAttribute('aria-pressed',String(sound));updateSound()
}
function updateSound(){
 if(!audioSystem)return;
 let {ctx,f,g}=audioSystem,u=sat(S.speed/210);
 let t=ctx.currentTime;g.gain.setTargetAtTime(sound&&!S.freeze&&!document.hidden ? .068+.26*u : 0,t,.15);
 f.frequency.setTargetAtTime(277+u*1100+S.boost*410+72*sin(S.clock*2.3),t,.11)
}
// A light camera pass softens the periphery at high thrust. Instruments stay sharp.
const screen=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
const film=new T.WebGLRenderTarget(1,1,{samples:touch?0:4,type:T.UnsignedByteType,colorSpace:T.SRGBColorSpace});
const grade=new T.ShaderMaterial({depthWrite:false,depthTest:false,
 uniforms:{source:{value:film.texture},speed:{value:0},clock:{value:0},light:{value:new T.Vector2()},intensity:{value:0},dims:{value:new T.Vector2()}},
 vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 coord; uniform sampler2D source;uniform float speed,clock,intensity;uniform vec2 light,dims;
 void main(){
 vec2 p=coord-.5;
 float ring=smoothstep(.135,.73,length(p));
 vec2 off=p*ring*(.002+.044*speed);
 vec3 c=texture2D(source,coord).rgb;
 vec3 a=c;
 for(int k=1;k<=6;k++){a+=texture2D(source,coord-off*float(k)/6.).rgb;}
 c=mix(c,a/7.,.91);
 vec2 o=vec2(2.4)/dims;
 vec3 soft=(texture2D(source,coord+o).rgb+texture2D(source,coord-o).rgb+
 texture2D(source,coord+vec2(-o.x,o.y)).rgb+texture2D(source,coord+vec2(o.x,-o.y)).rgb)*.25;
 c+=max(vec3(0.),soft-.67)*.22;
 vec2 d=(coord-light)*vec2(dims.x/dims.y,1.);
 float u=length(d);float sun=intensity*(.045/(u+.084)+.52*exp(-u*13.));
 float ray=atan(d.x,d.y);
 sun*=.94+.05*sin(21.*ray)+.098*sin(49.*ray+.6)+.06*cos(78.*ray);
 c+=sun*vec3(1.,.808,.512);
 c=mix(c,vec3(dot(c,vec3(.222,.707,.071))),.035);
 c=pow(max(c,vec3(.001)),vec3(.986,.981,.98));
 c=c*(1.-.16*ring)+vec3(.004,.008,.018);
 float grain=fract(sin(dot(coord+clock,vec2(137.1,93.7)))*14253.13);
 gl_FragColor=vec4(c+(grain-.5)*.009,1.);
 #include <colorspace_fragment>
 }`});
mesh(screen,new T.PlaneGeometry(2,2),grade);
function drawFrame(){
 let u=grade.uniforms;
 if(canvas.width!==film.width||canvas.height!==film.height){film.setSize(canvas.width,canvas.height);u.dims.value.set(canvas.width,canvas.height)}
 u.speed.value=.15*smooth(72,160,S.speed)+.85*S.boost;
 u.clock.value=S.clock%100;
 const v=v0.set(.88,.48,-.37).normalize();
 u.intensity.value=smooth(.41,.92,camera.getWorldDirection(v1).dot(v));
 v.multiplyScalar(4000).add(camera.position).project(camera);
 u.light.value.set(.5+v.x*.5,.5+v.y*.5);
 renderer.setRenderTarget(film);renderer.render(scene,camera);renderer.setRenderTarget(null);
 renderer.render(screen,lens)
}
