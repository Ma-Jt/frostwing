// Articulated flight suit. Local axes point up the spine (+Y) and out of the backpack (+Z).
const hero=group(scene),body=group(hero),pack=group(body,0,.68,.71),hinges=[],exhausts=[],flares=[],silks=[];
const steel=0x657697,silver=0x92a9c8,scarlet=0xeb1737,turq=0x00b8dc;
function shell(b,c,rings){
 const pts=rings.map(([y,x,z,w,d])=>[[-.62,1],[.62,1],[1,.44],[1,-.63],[.52,-1],[-.52,-1],[-1,-.54],[-1,.43]].map(([i,j])=>V(x+i*w,y,z+j*d)));
 for(let k=1;k<pts.length;k++)for(let i=0;i<8;i++){
 let j=(i+1)%8,u=pts[k-1],v=pts[k];
 b.quad(u[i],u[j],v[j],v[i],tone(c,[1,1.23,.74,.87,.91,1.1,.64,1.17][i]*(k===1?.85:1)))
 }
 for(let end of [pts[0],pts.at(-1)])for(let i=2;i<8;i++)b.tri(end[0],end[i-1],end[i],c)
}
function blade(b,c,a,m,p,d=.065){
 let back=v=>v.clone().add(V(0,0,-d));
 b.tri(a,m,p,c);b.tri(back(m),back(a),back(p),tone(c,.64));
 b.quad(a,p,back(p),back(a),tone(c,.74));b.quad(a,back(a),back(m),m,tone(c,.6));b.quad(m,back(m),back(p),p,tone(c,1.34))
}
function stream(parent,x,y,z,size,spread,main){
 const root=group(parent,x,y,z);
 let outer=halo(root,0,0,.18,size*6.1,0x008aff,.8),inner=halo(root,0,0,.14,size*3.65,0x6ffbff,1.2),core=halo(root,0,0,.19,size*2,0xfaffff,1.25);
 let jet=group(root);
 for(let i=0;i<3;i++){
 let cone=mesh(jet,new T.ConeGeometry(size*(.73-i*.17),1,16,1,true),new T.MeshBasicMaterial({color:[0x1675ff,0x33dfff,0xdeffff][i],transparent:true,opacity:[.26,.51,.87][i],depthWrite:false,blending:T.AdditiveBlending}),0,0,.5-i*.12);
 cone.scale.y=1-i*.24;cone.rotation.x=PI/2;
 }
 flares.push({jet,outer,inner,core,size,main});exhausts.push({node:root,width:spread,main})
}
function buildSuit(){
 const b=new Batch(),l=new Batch();
 shell(b,navy,[[-.82,0,0,.49,.36],[-.33,0,0,.51,.48],[.34,0,0,.73,.52],[1.02,0,0,1.01,.56],[1.33,0,0,.6,.49]]);
 for(let y of [-.47,-.2,.07])b.cyl(steel,0,y,0,.58,.49,.17,8);
 shell(b,white,[[.5,0,-.19,.28,.63],[.87,0,-.16,.89,.65],[1.21,0,-.12,.97,.48],[1.39,0,0,.54,.5]]);
 b.cyl(gold,0,1.37,0,.33,.35,.32,8);
 shell(b,navy,[[1.39,0,-.14,.21,.27],[1.61,0,-.11,.38,.41],[1.94,0,-.04,.37,.4],[2.12,0,0,.2,.24]]);
 shell(b,white,[[1.74,0,-.05,.4,.44],[1.97,0,-.06,.41,.39],[2.17,0,.025,.18,.24]]);
 l.box(azure,0,1.72,-.522,.49,.089,.051);
 b.box(red,0,1.49,-.45,.14,.22,.15,-.1);
 b.box(gold,0,2.04,-.42,.105,.49,.143,-.42);
 for(let s of [-1,1]){
 const v=(x,y,z)=>V(s*x,y,z);
 blade(b,gilt,v(.02,1.82,-.57),v(.28,1.92,-.57),v(.81,2.49,-.46));
 blade(b,steel,v(.28,1.53,.03),v(.45,1.87,.11),v(.53,2.39,.46));
 b.cyl(silver,s*.37,1.76,0,.18,.18,.17,8,0,0,PI/2);
 blade(b,navy,v(.06,.83,-.84),v(.12,1.12,-.8),v(.93,1.22,-.6));
 b.line(gilt,v(.1,.78,-.84),v(.9,1.16,-.61),.045);
 let arm=group(body,s*.98,1,0),leg=group(body,s*.414,-.56,0),wing=group(pack,s*.84,.21,0);
 hinges.push({s,arm,leg,wing});
 const a=new Batch();
 shell(a,navy,[[-1.01,s*.11,0,.257,.287],[-.5,s*.05,0,.245,.242],[.14,0,0,.32,.38]]);
 shell(a,white,[[-.43,.15*s,.04,.4,.38],[.08,.18*s,0,.532,.54],[.44,.36*s,.05,.26,.312]]);
 blade(a,steel,v(.14,-.2,.46),v(.62,.12,.45),v(.94,.74,.28));
 a.line(gold,v(.05,-.09,.47),v(.72,.24,.4),.054);
 a.line(navy,v(0,-.3,.47),v(.52,-.08,.475),.11);
 a.cyl(steel,.13*s,-.96,0,.285,.285,.63,10,0,0,PI/2);
 shell(a,ink,[[-2.03,s*.19,-.17,.18,.22],[-1.2,s*.185,-.02,.31,.343],[-1.02,s*.14,-.03,.24,.26]]);
 shell(a,white,[[-1.91,s*.22,-.135,.239,.232],[-1.36,s*.276,.04,.34,.341],[-1.16,s*.29,.15,.21,.24]]);
 blade(a,navy,v(.16,-1.96,.152),v(.57,-1.48,.37),v(.64,-.99,.55));
 a.line(gilt,v(.07,-1.72,.19),v(.45,-1.42,.37),.045);
 a.box(navy,s*.22,-2.2,-.24,.42,.48,.46,.11);
 a.box(steel,s*.22,-2.037,-.16,.454,.167,.466,.23);
 a.box(ice,s*.22,-2.1,-.026,.31,.221,.18,.16);
 a.box(gold,s*.22,-2.04,.075,.155,.03,.027);
 a.box(ink,s*.026,-2.18,-.21,.189,.236,.245,.31,.23);
 
 for(let k=0;k<4;k++)a.box(steel,s*.22,-2.34,-.43+.115*k,.435,.13,.08);
 a.finish(arm,armor,false);
 const f=new Batch();
 shell(f,steel,[[-1.23,0,0,.27,.28],[-.46,0,0,.39,.41],[-.08,0,0,.27,.31]]);
 shell(f,white,[[-1,0,-.09,.309,.287],[-.49,0,-.05,.418,.398],[-.23,0,-.04,.4,.34]]);
 f.cyl(ink,0,-1.23,0,.33,.33,.72,9,0,0,PI/2);
 f.cyl(gold,s*.37,-1.23,0,.19,.19,.04,9,0,0,PI/2);
 shell(f,navy,[[-2.88,0,.1,.224,.29],[-2.1,0,.13,.456,.45],[-1.66,0,.06,.492,.543],[-1.31,0,0,.29,.269]]);
 shell(f,silver,[[-2.79,s*.025,.35,.158,.16],[-2.14,s*.03,.416,.35,.25],[-1.75,s*.06,.39,.431,.32],[-1.47,0,.317,.2,.26]]);
 blade(f,white,v(.41,-1.65,.58),v(.24,-2.11,.7),v(.65,-2.95,.56));
 blade(f,navy,v(-.19,-1.77,.746),v(.22,-1.77,.74),v(.08,-2.95,.55));
 f.line(gold,v(-.18,-1.71,.765),v(.2,-1.71,.76),.05);
 f.cyl(ink,0,-2.72,.17,.3,.23,.34,10);
 f.cyl(azure,0,-2.91,.17,.19,.19,.08,10);
 shell(f,ink,[[-3.27,0,-.34,.264,.73],[-3.02,0,-.26,.307,.556],[-2.82,0,-.018,.23,.281]]);
 f.box(steel,0,-3.08,-.68,.55,.22,.714,-.23);f.box(scarlet,0,-3.229,-.7,.5,.086,.736,-.12);
 for(let k=0;k<4;k++){
 f.box(k%2?navy:slate,0,-3.29,-.78+.27*k,.48,.06,.186);
 f.line(silver,v(.291,-2.58+.14*k,.5+.035*k),v(.39,-2.46+.14*k,.53+.036*k),.076);
 }
 f.cyl(steel,0,-3.325,-.095,.18,.175,.112,8);
 f.cyl(azure,0,-3.394,-.095,.109,.109,.03,8);
 blade(f,silver,v(.27,-1.62,.784),v(.33,-2.27,.665),v(.81,-2.91,.713));
 blade(f,white,v(.17,-1.59,.804),v(.29,-2.05,.71),v(.027,-2.943,.686));
 blade(f,ink,v(-.24,-1.7,.786),v(-.05,-1.79,.773),v(-.28,-2.77,.64));
 f.line(azure,v(-.19,-1.94,.798),v(-.219,-2.53,.712),.04);
 f.finish(leg,armor,false);
 let ankle=group(leg,0,-2.83,.413);ankle.rotation.x=PI*.41;stream(ankle,0,0,.15,.178,.084,false);
 // Layered hip shields and split fabric streamers.
 shell(b,navy,[[-1.91,1.22*s,.59,.2,.21],[-1.46,1.03*s,.55,.424,.37],[-.63,.72*s,.37,.441,.29],[-.35,.67*s,.22,.32,.31]]);
 blade(b,white,v(.54,-.5,.697),v(1.09,-.68,.7),v(1.27,-1.67,.962));
 blade(b,scarlet,v(.59,-.59,.744),v(1.04,-.75,.773),v(1.11,-1.26,.934));
 b.line(gilt,v(.55,-.55,.782),v(1,-.73,.802),.066);
 for(let j=0;j<3;j++)b.line(steel,v(.86+.084*j,-1.4-j*.13,.953),v(1.27+.063*j,-1.25-.135*j,.885),.051);
 blade(b,red,v(.06,-.46,.65),v(.44,-.5,.75),v(.28,-2.16,.812));
 b.line(gold,v(.17,-.61,.765),v(.28,-1.76,.814),.035);
 blade(b,steel,v(.62,-.61,.968),v(1.21,-1.07,1.086),v(1.6,-2.02,1.01));
 blade(b,navy,v(.7,-.68,1.02),v(1.11,-1.13,1.13),v(1.54,-2.05,1.048));
 blade(b,white,v(.87,-.69,.982),v(1.27,-.95,1.16),v(1.6,-1.88,1.12));
 blade(b,scarlet,v(.89,-.79,1.048),v(1.22,-1.,1.17),v(1.37,-1.4,1.18));
 b.line(gilt,v(.86,-.78,1.113),v(1.19,-1,1.186),.051);
 silks.push({node:group(body,s*.97,-.7,.6),s});
 const w=new Batch(),aqua=new Batch();
 w.cyl(steel,0,0,0,.335,.335,.46,10,PI/2);
 w.cyl(gilt,0,0,.255,.212,.212,.083,10,PI/2);
 blade(w,ink,v(0,-.25,.21),v(.61,.44,.18),v(4.74,1.31,-.27),.21);
 blade(w,white,v(.27,.16,.26),v(1.11,.68,.14),v(4.96,1.42,-.24),.13);
 blade(w,steel,v(.27,-.135,.27),v(1.58,.178,.25),v(4.96,1.42,-.205));
 blade(w,0x74caed,v(.92,.357,.276),v(1.54,.25,.279),v(4.92,1.41,-.166));
 blade(aqua,0x73fdff,v(.85,.23,.285),v(1.32,.273,.298),v(4.985,1.44,-.15));
 blade(w,navy,v(.03,.01,.3),v(.53,.392,.29),v(2.69,.69,.173));
 blade(w,white,v(.02,.125,.322),v(.525,.49,.305),v(1.96,.56,.276));
 blade(w,red,v(.48,.192,.348),v(.885,.362,.331),v(1.56,.473,.29));
 w.line(gilt,v(.25,.01,.375),v(1.28,.29,.32),.046);
 // Distinctive shorter feather beneath the leading spar.
 blade(w,navy,v(.05,-.08,.105),v(.74,.025,.111),v(2.74,-.77,.21),.13);
 blade(w,ice,v(.23,-.024,.156),v(1.21,-.165,.18),v(2.84,-.769,.234));
 aqua.line(azure,v(.88,-.21,.198),v(2.75,-.738,.26),.055);
 w.finish(wing,armor,false);aqua.finish(wing,unlit,false);
 exhausts.push({node:group(wing,4.93*s,1.42,-.19),width:.055,tip:true});
 }
 b.finish(body,armor,false);l.finish(body,unlit,false);
 const engine=new Batch(),hot=new Batch();
 engine.box(navy,0,0,0,1.79,.77,.838);engine.box(silver,0,.15,.34,.42,1.29,.47);
 for(let s of [-1,1]){
 let x=.572*s;
 for(let [z,r,t] of [[-.49,.434,ink],[-.28,.5,steel],[-.1,.523,white],[.11,.492,navy],[.325,.46,silver],[.55,.384,ink],[.649,.362,gold]]){
 engine.cyl(t,x,0,z,r*.974,r,.206,12,PI/2)
 }
 for(let i=0;i<12;i++){
 let a=i*TAU/12;
 engine.box(i%3?steel:ice,x+.39*sin(a),.39*cos(a),.55,.143,.087,.45,0,0,-a);
 }
 hot.cyl(azure,x,0,.766,.335,.335,.063,16,PI/2);
 hot.cyl(white,x,0,.806,.223,.228,.045,14,PI/2);
 stream(pack,x,0,.844,.43,.192,true);
 blade(engine,white,V(x-.15,.36,.14),V(x+.16,.36,.14),V(x*1.45,1.32,-.164));
 }
 hot.cyl(azure,0,.13,.607,.13,.13,.085,8,PI/2);
 engine.finish(pack,armor,false);hot.finish(pack,unlit,false)
}
function suitPose(t,speed,bank,boost){
 let fly=smooth(6,117,speed);
 body.rotation.x=-.063-fly*.965+.025*sin(t*2.1);pack.rotation.x=1.48-.356*fly;
 for(let {s,arm,leg,wing}of hinges){
 arm.rotation.set(.05-.53*fly+.07*sin(t*2+s),-.13*s,s*(.23+fly*.18)+bank*.15);
 leg.rotation.set(-.15-fly*.28+s*(.08+sin(t*2.1)*.05)*(1-fly),s*.12,s*(.12+.048*fly));
 wing.rotation.set(-.48*(1-fly),-s*(.33-.22*fly),s*(.49-.38*fly+.045*sin(t*2.1))-.13*bank)
 }
 for(let {jet,outer,inner,core,size,main}of flares){
 const k=(main?1:.5)*(.56+fly*.51+.29*boost+.055*sin(t*31));
 jet.scale.z=(main?1.35:1.02)*(.58+fly*.92+boost*1.67)*(.95+.075*sin(t*33));
 outer.scale.setScalar(size*10.2*k);inner.scale.setScalar(size*4.07*k);core.scale.setScalar(size*2.75*k)
 }
}
