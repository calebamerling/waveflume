/* The 3D tank, from the flume absorber comparison. Needs three.js r128 and data/cad.json.
   frame(t) shows a saved run at t seconds. frame(0, live) shows the live model's paddle and crank. */
// 3D tank. Inches. x along the tank from the inside of the generator end wall, y across, z up from the tank floor.
function Tank3D(cv,tip,col,cad){
const T=THREE,R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,...(self.GLCTX?{context:self.GLCTX}:{})});R.setPixelRatio(Math.min(2,self.devicePixelRatio||1));
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,2,4,4000),root=new T.Group();root.rotation.x=-Math.PI/2;scene.add(root);
scene.add(new T.HemisphereLight(0xffffff,0x8fa3a8,.85));const sun=new T.DirectionalLight(0xffffff,.55);sun.position.set(-160,320,240);scene.add(sun);const s2=new T.DirectionalLight(0xffffff,.18);s2.position.set(300,80,-200);scene.add(s2);
const M=(c,o={})=>new T.MeshPhongMaterial({color:c,shininess:o.s??30,specular:o.p??0x222222,transparent:!!o.o,opacity:o.o??1,depthWrite:!o.o,side:o.o?T.DoubleSide:T.FrontSide});
const m={steel:M(0x3a4148,{s:20}),green:M(0x3d6b4f,{s:40}),alu:M(0xc6cdd2,{s:60,p:0x666666}),ss:M(0xb4bcc2,{s:90,p:0x888888}),dark:M(0x23272b),red:M(0xa3241f,{s:40}),spring:M(0x7a3b35,{s:60}),spring2:M(0xd9822b,{s:60}),foam:M(0x33393c,{s:2}),pvc:M(0xe9eef0,{s:20}),rubber:M(0x1e2022),gask:M(0xc9743c),
 pad:M(0xa9d8ee,{o:.5,s:80,p:0x888888}),abs:M(0x8fd0ea,{o:.62,s:80,p:0x888888}),wall:M(0xbfe3ec,{o:.13,s:90,p:0x555555}),water:M(0x1f8fa6,{o:.72,s:120,p:0x99bbcc}),body:new T.MeshBasicMaterial({color:0x2a9fb8,transparent:true,opacity:.33,depthWrite:false,side:T.DoubleSide})};
const edge=new T.LineBasicMaterial({color:0x7fb6c2,transparent:true,opacity:.65});
let G={},parts=[],cur=null,L=142,showF=true;
const reg=(o,n,size,src)=>{o.userData={n,size,src};if(n&&!parts.some(p=>p.n===n))parts.push({n,size,src});return o};
const put=(g,geo,mat,i)=>{const o=new T.Mesh(geo,mat);(g||root).add(o);return i?reg(o,...i):o};
const box=(g,x0,x1,y0,y1,z0,z1,mat,i)=>{const o=put(g,new T.BoxGeometry(x1-x0,y1-y0,z1-z0),mat,i);o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return o};
const both=(g,x0,x1,y0,y1,z0,z1,mat,i)=>{box(g,x0,x1,y0,y1,z0,z1,mat,i);box(g,x0,x1,-y1,-y0,z0,z1,mat,i)};
const cyl=(g,a,b,r,mat,i,n=20)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),o=put(g,new T.CylinderGeometry(r,r,d.length(),n),mat,i);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o};
const ext=(g,pts,y0,y1,mat,i,holes=[])=>{const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1])));for(const h of holes)s.holes.push(new T.Path(h.map(p=>new T.Vector2(p[0],p[1]))));const o=put(g,new T.ExtrudeGeometry(s,{depth:y1-y0,bevelEnabled:false}),mat,i);o.rotation.x=Math.PI/2;o.position.y=y1;return o};
const lines=(o)=>{const e=new T.LineSegments(new T.EdgesGeometry(o.geometry),edge);e.position.copy(o.position);e.rotation.copy(o.rotation);o.parent.add(e)};
const coil=(r,w,n)=>{const p=[];for(let i=0;i<=n*14;i++){const a=i/14*2*Math.PI;p.push(new T.Vector3(i/(n*14),r*Math.cos(a),r*Math.sin(a)))}return new T.TubeGeometry(new T.CatmullRomCurve3(p),n*14,w,6)};
const grp=()=>{const g=new T.Group();root.add(g);return g};
const slot=(x0,x1,r)=>{const p=[];for(let i=0;i<=12;i++){const a=Math.PI/2+i/12*Math.PI;p.push([x0+r*Math.cos(a),r*Math.sin(a)])}for(let i=0;i<=12;i++){const a=-Math.PI/2+i/12*Math.PI;p.push([x1+r*Math.cos(a),r*Math.sin(a)])}return p};
const circ=(x,y,r,n=20)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(-i/n*2*Math.PI),y+r*Math.sin(-i/n*2*Math.PI)]);
const S0='Your CAD file, exact shape',S1="Last year's drawings",S2="This year's report, parts list",S3='Your tape measurements',S4='Estimate from your photos',S5='This simulation',S7='New idea, not built',S6='Spring mount design, not built';
const DIMS={ground:-21.7,wheel:2,lean:.06545,piv:[22.35,2.49],bolts:{n:23,z0:-2.33,dz:2.164},
info:{wall:['Acrylic side wall','72 x 48 x 1 in, 22 in apart inside',S0],floor:['Acrylic floor','72 x 24 x 1 in',S0],end:['Acrylic end wall','22 x 48 x 1 in',S0],
base:['Base rail','3-1/2 x 3-1/2 in tube, 71-13/16 in long',S0],top:['Top rail','4 x 1-1/2 in tube, 71-13/16 in long',S0],mid:['Middle rail','4 x 1-1/2 in tube, 34.4 in long',S0],post:['Upright post','4 x 1-1/2 in tube, 50-1/2 in long',S0],cross:['Floor cross tube','3-1/2 in square tube, 17 in long',S0],endtie:['End rail','4 x 1-1/2 in tube, 32 in long',S0],leg:['Leg','3-1/2 in square tube, 12 in long',S0],foot:['Foot plate','3-1/2 x 7-1/2 x 1/4 in, four holes',S0],
angle:['Joint upright','4 x 3 x 1/4 in angle',S1],under:['Joint plate under the floor','24 x 3-1/2 x 3/16 in, 14 holes',S1],tie:['Cross tube over the joint','1-1/2 in square tube, 32 in long',S0],caster:['Wheel','about 4 in, not measured',S4],gask:['Joint gasket','1 in wide strip',S1],bolt:['Joint bolts','7/16 in, about 2-3/16 in apart',S1],
hinge:['Generator hinges','four, 1-1/2 in wide',S1],gframe:['Generator paddle frame','1 in aluminum bar, 20 x 44 in',S1],gsheet:['Generator paddle sheet','20 x 44 x 1/4 in acrylic',S1],holder:['Paddle holder','4 x 11-1/2 in legs, 8-1/2 in wide',S1],pin:['Arm pin','3/4 in, paddle pin 50 in above the hinge',S3],bearing:['Flange bearing','3-3/8 in square, 3/4 in bore',S1],crank:['Crank arm','13-1/2 x 3-3/8 x 1/4 in, 8.635 in radius',S1],hub:['Shaft support','2-3/8 in, 3/4 in bore',S1],shaft:['Drive shaft','3/4 in rod, 10 in long',S1],shaftend:['Shaft end','3/4 in bore',S1],stand:['Bearing support','4 x 2.94 x 1-1/2 in tube',S1],pillow:['Mounted bearing','3/4 in bore',S1],arm:['Connecting arm','41 in between pins, 2 x 1/2 in bar',S3],plate:['Motor plate','21 x 17.71 x 1/4 in',S1],motor:['SEW K37 gearmotor','simplified shape',S1],
apad:['Absorber paddle','20 x 45-1/2 x 1 in acrylic',S0],ahinge:['Absorber hinge bracket','pivot 2-1/2 in above the floor, 22.3 in from the end wall',S0],abolt:['Bolts and nuts','threads left out',S0],bspring:['Your 16.5 lb/in spring','1-1/2 in wide, 12 in long when free',S0],bspring2:['Your 10.5 lb/in spring','1-1/2 in wide, 12 in long when free, drawn with the other spring\'s coils',S2],apad3:['New light paddle','21 x 33 x 1/2 in PVC foam board, about 11 lb with everything that moves',S7],block:['Bearing block','1 x 1 x 2-9/16 in UHMW plastic',S7],pin:['Hinge pin','1/2 in stainless bolt, 2-3/4 in above the floor',S7],cord:['Stop cord','stops the paddle 12-1/2 degrees each way',S7],apad4:['Your paddle, not cut','moved to 15 in from the end wall',S7],ahinge2:['Your hinge bracket','moved on an adapter strip, no new holes in the floor',S7],ahinge3:['Hinge','pivot 1-1/2 in above the floor',S7],adapt:['Floor strip','1/4 in aluminum, bolts to your old hinge holes',S7],beam2:['Frame','slotted aluminum bar clamped to the top rails',S7],eye2:['Eye bolt','holds the end of a pull spring',S7],spring2b:['Pull spring','Lee LE 095J 12, 2.1 lb/in',S7],spring3:['Pull spring','Lee LE 041E 13, 0.4 lb/in, two in all',S7],arm2:['Arm','aluminum angle, carries the magnets above the water',S7],fin:['Brake strip','1/8 x 4 in aluminum, fixed, nothing touches it',S7],mag:['Brake magnets','four 2 x 1 x 1/4 in magnets on two steel plates, move with the paddle',S7],sspring:['Softer spring, not bought','1.5 to 3.5 lb/in, drawn in your spring\'s place',S5],sdamper:['Light damper, not bought','about 0.14 lb for each inch per second, drawn as your QA1',S5],damper:['QA1 TD703 damper','12-3/8 in closed, 19 in open, plus its end block',S0],bracket:['Mounting tabs and plates','1/8 in steel',S0],grod:['Guide and threaded rods','1/2 in and 3/8 in',S0],rodend:['Rod end','for the spring rod',S0],bplate:['Spring plates','3 x 3 x 1/4 in, the middle one sags about 1 in in the dipping version, judged from your photo',S0],
beam:['Spring frame','1-1/2 in T-slot bar',S6],stop:['Travel stop','rubber, 5-1/2 in of travel',S6],gusset:['Corner plate','4-1/2 in legs, 1/4 in thick',S6],eye:['Eye bolt','30 in above the hinge',S6],spring:['Spring','2.1 lb/in, 15 in stretched',S6],
gfoam:['Foam behind the generator','upright, about 3 in thick',S4],foam:['Foam','where the simulation has it',S5],up:['Foam uprights','1 in aluminum bar, spots scaled from the drawing',S1],water:['Water','18-1/2 in deep, 22 in wide',S5]}};

const geo={},dec=(b,A)=>{const t=atob(b),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return new A(u.buffer)};
const cadGeo=n=>{if(geo[n])return geo[n];const c=cad.parts[n],q=dec(c.p,Uint16Array),k=dec(c.n,Int8Array),p=new Float32Array(q.length),m=new Float32Array(q.length);for(let i=0;i<q.length;i++){p[i]=c.lo[i%3]+q[i]*c.s;m[i]=k[i]/127}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(m,3));g.setIndex(new T.BufferAttribute(dec(c.i,Uint16Array),1));g.keep=true;return geo[n]=g};
const cadItem=(g,w,mat,i)=>{const o=put(g,cadGeo(w.m),mat,i),r=w.r;o.matrixAutoUpdate=false;o.matrix.set(r[0],r[3],r[6],w.t[0],r[1],r[4],r[7],w.t[1],r[2],r[5],r[8],w.t[2],0,0,0,1);return o};
// CAD axes (x from the end wall, y up, z across) into tank axes, for either end
const cadFrame=(g,x0,flip)=>{const f=new T.Group();f.matrixAutoUpdate=false;f.matrix.set(flip?-1:1,0,0,x0,0,0,flip?1:-1,0,0,1,0,0,0,0,0,1);g.add(f);return f};
const P=DIMS;
function tank(){
 const f=G.frame=grp(),a=G.acr=grp(),ns=Math.round((L+2)/72),I=P.info;
 for(let q=0;q<ns;q++){const o=72*q-1,first=q===0,last=q===ns-1;
  for(const s of [-1,1]){const w=box(a,o,o+72,s>0?11:-12,s>0?12:-11,-.5,47.5,m.wall,I.wall);lines(w)}
  lines(box(a,o,o+72,-12,12,-1,0,m.wall,I.floor));
  const cf=cadFrame(f,last?L:first?0:o+1,last);
  for(const w of cad.items)if(w.k.startsWith('Whole')){const endOnly=/17in-1$|50.5in_join_feet-[56]$|_32in/.test(w.id);if(/1by1|Base_Plate|Acry|Back_Plate/.test(w.id)||(endOnly&&!first&&!last))continue;
   cadItem(cf,w,m.steel,I[/71.8125/.test(w.id)?'base':/17in/.test(w.id)?'cross':/12in/.test(w.id)?'leg':/Feet_Plate/.test(w.id)?'foot':/50.5/.test(w.id)?'post':/70.5/.test(w.id)?'top':/34.4/.test(w.id)?'mid':'endtie'])}
  for(const [on,x,d] of [[!first,o,1],[!last,o+72,-1]])if(on){const x0=Math.min(x,x+.25*d),x1=Math.max(x,x+.25*d),x2=Math.min(x,x+3*d),x3=Math.max(x,x+3*d);both(f,x0,x1,12,16,-4.5,47.5,m.steel,I.angle);both(f,x2,x3,12,12.25,-4.5,47.5,m.steel,I.angle);box(f,Math.min(x,x+.1875*d),Math.max(x,x+.1875*d),-12,12,-4.5,-1,m.steel,I.under);box(f,Math.min(x+.19*d,x+1.69*d),Math.max(x+.19*d,x+1.69*d),-16,16,47.5,49,m.steel,I.tie)}
  for(const x0 of last?[1.94,36,70.25]:[1.75,36,70.06])for(const s of [-1,1]){const x=o+x0,y=s*10.25;cyl(f,[x+.8,y-.75,P.ground+P.wheel],[x+.8,y+.75,P.ground+P.wheel],P.wheel,m.rubber,I.caster,24);for(const t of [-1,1])box(f,x-.6,x+1.5,y+t*1.05-.09,y+t*1.05+.09,P.ground+P.wheel-.5,-17.1,m.dark,I.caster);box(f,x-1.7,x+1.7,y-1.7,y+1.7,-17.1,-16.76,m.dark,I.caster)}
  if(first||last){const x=first?o:o+72,d=first?-1:1;lines(box(a,first?-1:L,first?0:L+1,-11,11,-.5,47.5,m.wall,I.end))}
  if(!last){for(const s of [-1,1])box(a,o+71.9,o+72.1,s>0?11:-12,s>0?12:-11,-.5,47.5,m.gask,I.gask);box(a,o+71.9,o+72.1,-12,12,-1,0,m.gask,I.gask);
   const pos=[];for(let k=0;k<P.bolts.n;k++){const z=P.bolts.z0+k*P.bolts.dz;for(const s of [-1,1])pos.push([s*14,z])}for(let k=0;k<14;k++)pos.push([(k-6.5)*1.134,-2.75]);
   const g=new T.CylinderGeometry(.34,.34,1.5,6);g.rotateZ(Math.PI/2);const b=reg(new T.InstancedMesh(g,m.ss,pos.length),...I.bolt),M4=new T.Matrix4();pos.forEach((p,k)=>{M4.setPosition(o+72,p[0],p[1]);b.setMatrixAt(k,M4)});f.add(b)}}
}
function generator(){const I=P.info,g=G.genFix=grp(),X=53,C=[X-37,1.5+51];
 const p=G.gen=grp();p.position.set(X,0,1.5);const bar=(y0,y1,z0,z1)=>box(p,-.5,.5,y0,y1,z0,z1,m.alu,I.gframe);
 for(const y of [-7.5,-3.4,3.4,7.5]){box(g,X+.1,X+2,y-.74,y+.74,0,.18,m.ss,I.hinge);cyl(g,[X,y-.74,.32],[X,y+.74,.32],.2,m.ss,I.hinge);box(g,X-.09,X+.09,y-.74,y+.74,.3,1.7,m.ss,I.hinge)}
 bar(-10,-9,0,44);bar(9,10,0,44);bar(-9,9,0,1);bar(-9,9,42,44);for(const z of [3.6,13.1,24.9,39.3])bar(-9,9,z-.5,z+.5);
 box(p,.5,.75,-10,10,0,44,m.pad,I.gsheet);
 for(const s of [-1,1])ext(p,[[-2,40.14],[-.625,40.14],[-.625,44.14],[.75,44.14],[.75,40.14],[2,40.14],[2,51.64],[-2,51.64]],s>0?2.75:-4.25,s>0?4.25:-2.75,m.dark,I.holder,[circ(0,50,.375)]);box(p,-2,2,-2.75,2.75,44.44,45.94,m.dark,I.holder);cyl(p,[0,-2.7,50],[0,2.7,50],.375,m.ss,I.pin);
 const fb=(g,x,z,y0,d)=>{const h=[];for(const a of [-1,1])for(const b of [-1,1])h.push(circ(x+a*1.258,z+b*1.258,.2,10));ext(g,[[x-1.69,z-1.3],[x-1.3,z-1.69],[x+1.3,z-1.69],[x+1.69,z-1.3],[x+1.69,z+1.3],[x+1.3,z+1.69],[x-1.3,z+1.69],[x-1.69,z+1.3]],Math.min(y0,y0+.47*d),Math.max(y0,y0+.47*d),m.green,I.bearing,h);cyl(g,[x,y0+.47*d,z],[x,y0+1*d,z],1.22,m.green,I.bearing);cyl(g,[x,y0+1*d,z],[x,y0+1.31*d,z],.59,m.ss,I.bearing)};
 fb(p,0,50,2.75,-1);fb(p,0,50,-2.75,1);
 // crank plate, origin on the drive shaft
 const k=G.crank=grp();k.position.set(C[0],0,C[1]);const hs=[];for(const x of [-.875,.875])for(const z of [-.875,.875])hs.push(circ(x,z,.105,8));
 G.bar=ext(k,[[-3.175,-1.6875],[10.325,-1.6875],[10.325,1.6875],[-3.175,1.6875]],2.25,2.5,m.ss,I.crank,hs);{const q=G.pinG=new T.Group();k.add(q);cyl(q,[8.635,-.25,0],[8.635,2.25,0],.375,m.ss,I.pin);fb(q,8.635,0,2.25,-1)}
 box(k,-1.19,1.19,2.5,2.875,-1.19,1.19,m.dark,I.hub);cyl(k,[0,2.875,0],[0,3.5,0],.875,m.dark,I.hub);
 cyl(g,[C[0],2.6,C[1]],[C[0],12.6,C[1]],.375,m.ss,I.shaft);cyl(g,[C[0],11.7,C[1]],[C[0],14.9,C[1]],.89,m.ss,I.shaftend);cyl(g,[C[0],14.9,C[1]],[C[0],16.1,C[1]],.49,m.ss,I.shaftend);
 box(g,C[0]-2,C[0]+2,6.95,8.45,C[1]-3.94,C[1]-1,m.dark,I.stand);ext(g,[[C[0]-1.92,C[1]-1],[C[0]+1.92,C[1]-1],[C[0]+1.7,C[1]-.7],[C[0]+.95,C[1]-.45],[C[0]+.95,C[1]+.3],[C[0]+.5,C[1]+.85],[C[0]-.5,C[1]+.85],[C[0]-.95,C[1]+.3],[C[0]-.95,C[1]-.45],[C[0]-1.7,C[1]-.7]],7.1,8.3,m.dark,I.pillow);
 G.arm=grp();ext(G.arm,slot(0,41,1),-.25,.25,m.ss,I.arm);
 const mt=grp();G.motor=mt;mt.position.set(C[0],0,C[1]);box(mt,-15.26,5.74,4,21.71,-4.19,-3.94,m.dark,I.plate);
 box(mt,-3.43,2.48,16.14,21.65,-3.94,2.95,m.red,I.motor);cyl(mt,[0,15.98,0],[0,16.14,0],1.38,m.red,I.motor);const can=cyl(mt,[-3.43,18.9,-.39],[-14.06,18.9,-.39],2.9,m.red,I.motor,28);cyl(mt,[-14.06,18.9,-.39],[-16.6,18.9,-.39],2.65,m.dark,I.motor,28);for(let i=0;i<9;i++)cyl(mt,[-4.4-i*1.05,18.9,-.39],[-4.55-i*1.05,18.9,-.39],3.1,m.red,I.motor,28);box(mt,-13.1,-8.2,16.2,18.6,1.6,4,m.red,I.motor);
 }
const MADE=new Set(['built','spr16','spr10','dip16','dip10','dmp','soft','tune']);
// follow the paddle: th is its turn from rest, toward the end wall. Returns the length change of each part, inches
// The middle plate sags about 1 in (judged from a photo), so the wall half tips down and the spring runs back up to the paddle.
let DIP=6.5*Math.PI/180;
function follow(th){const c=Math.cos(th),s=Math.sin(th),X0=P.piv[0],Y0=P.piv[1],turn=(x,y)=>[X0+(x-X0)*c-(y-Y0)*s,Y0+(y-Y0)*c+(x-X0)*s];
 {const [nx,ny]=turn(23.31,45.9),px=1.44+8.81*Math.cos(DIP),py=45.9-8.81*Math.sin(DIP),al=Math.atan2(ny-py,nx-px),k=(Math.hypot(nx-px,ny-py)-1.05)/12.01;G.sj.a.rotation.z=-DIP;G.fr.position.set(nx,ny,0);G.fr.rotation.z=al;G.cs.position.set(px,py,0);G.cs.rotation.z=al;G.cs.scale.x=k}
 {const j=G.dj,x=23.2,y=41.89,[nx,ny]=turn(x,y);j.a.rotation.z=Math.atan2(ny-j.pz,nx-j.px)-Math.atan2(y-j.pz,x-j.px);j.c.position.x=Math.hypot(nx-j.px,ny-j.pz)-Math.hypot(x-j.px,y-j.pz)}}
// two reworked absorbers, not built. lite: a new 8 lb panel 16.5 in from the end wall. own: their panel moved to 15 in. Pull springs and a magnet brake on both
function liteAbs(d){const I=P.info,g=G.abs=grp(),X=L-13.25,p=G.pad=grp(),Z=2.75,fx=(x0,x1,y0,y1,z0,z1,m1,i)=>box(g,X+x0,X+x1,y0,y1,z0,z1,m1,i),mv=(x0,x1,y0,y1,z0,z1,m1,i)=>box(p,x0,x1,y0,y1,z0-Z,z1-Z,m1,i);p.position.set(X,0,Z);
 {const o=ext(p,[[-10.5,1-Z],[-9.1875,1-Z],[-9.1875,4-Z],[-8.5625,4-Z],[-8.5625,1-Z],[8.5625,1-Z],[8.5625,4-Z],[9.1875,4-Z],[9.1875,1-Z],[10.5,1-Z],[10.5,34-Z],[-10.5,34-Z]],0,.5,m.pvc,I.apad3);o.rotation.set(Math.PI/2,Math.PI/2,0);o.position.set(-1,0,0);lines(o)}
 const cf=cadFrame(g,L,true),sh=new T.Group();sh.position.set(-(P.piv[0]-13.25),.25,0);cf.add(sh);for(const w of cad.items)if(!w.k.startsWith('Whole')&&/Prototype Hinge/.test(w.id))cadItem(sh,w,m.dark,I.ahinge2);
 for(const s of [-1,1]){const y=(a,b)=>s>0?[a,b]:[-b,-a];fx(-10.75,1.5,...y(7.625,10.125),0,.25,m.alu,I.adapt);for(const c of [8.125,9.625])mv(-.5,.5,...y(c-.5,c+.5),2.05,4.6,m.pvc,I.block);cyl(p,[0,s*7.5,0],[0,s*10.3,0],.25,m.ss,I.pin);
  mv(-.5,-.375,...y(1,2),5,32.75,m.alu,I.arm2);mv(-.5,.5,...y(1,1.125),5,46.875,m.alu,I.arm2);mv(-1.25,1.25,...y(.656,.906),43.375,46.875,m.dark,I.mag);for(const x of [-.625,.625])mv(x-.5,x+.5,...y(.406,.656),44.25,46.25,m.ss,I.mag)}
 for(const z of [41.75,37.75])cyl(p,[0,-1,z-Z],[0,1,z-Z],.25,m.ss,I.arm2);fx(-15,11.625,-.0625,.0625,42.875,46.875,m.alu,I.fin);
 for(const x of [-16,11.625]){fx(x,x+1,-15,15,47.5,48.5,m.alu,I.beam2);fx(x,x+1,-.5,.5,24.5,47.5,m.alu,I.beam2)}
 const h=22.5;G.spc={h,a:1.1,z:Z+h,pz:Z,x:[-12.04,11.1]};[[-15,-12.79],[11.625,10.35]].forEach(([a,b],i)=>{const s=i?1:-1;cyl(g,[X+a,0,Z+h],[X+b,0,Z+h],.125,m.ss,I.eye2);G['sp'+s]=put(null,coil(.23,.0205,46),m.spring2,I.spring3);cyl(p,[i?-.5:-1,0,h],[i?.35:-1.85,0,h],.125,m.ss,I.eye2)});
 cyl(g,[X-15,0,33.25],[X+11.625,0,33.25],.06,m.spring,I.cord)}
function rework(d,opt,rpm){if(opt==='lite')return liteAbs(d);const I=P.info,lite=opt==='lite',g=G.abs=grp(),ax=d.ax/.0254,p=G.pad=grp(),pz=lite?1.5:P.piv[1],bx=(x0,x1,y0,y1,z0,z1,m1,i)=>box(g,ax+x0,ax+x1,y0,y1,z0,z1,m1,i);p.position.set(ax,0,pz);
 const h=lite?24:{500:17.8,590:20.5,650:23.4,720:29.8,785:33.1,850:35}[rpm]||33,t=lite?.25:.5,R1=L-ax-.75,F=-(lite?14:15.2),top=lite?34-pz:45,hw=lite?10.5:10;
 if(!lite){const cf=cadFrame(g,L,true),sh=new T.Group();sh.position.x=-(P.piv[0]-(L-ax));cf.add(sh);for(const w of cad.items)if(!w.k.startsWith('Whole')&&/Prototype Hinge/.test(w.id))cadItem(sh,w,m.dark,I.ahinge2)}
 else for(const s of [-1,1]){bx(-1,1,s*8.4-.9,s*8.4+.9,.25,.45,m.dark,I.ahinge3);for(const e of [-1,1])bx(-.6,.6,s*8.4+e*.8-.08,s*8.4+e*.8+.08,.45,1.9,m.dark,I.ahinge3);cyl(g,[ax,s*8.4-1,1.5],[ax,s*8.4+1,1.5],.16,m.ss,I.ahinge3)}
 for(const s of [-1,1])bx(-(lite?8.4:8.9)-.2,2,s*8.9-1.2,s*8.9+1.2,0,.25,m.alu,I.adapt);
 const q=box(p,-t,t,-hw,hw,(lite?1:2)-pz,top,lite?m.pvc:m.abs,lite?I.apad3:I.apad4);lines(q);
 for(const x of [F,R1]){bx(x-.75,x+.75,-16,16,47.5,49,m.alu,I.beam2);bx(x-.75,x+.75,-.75,.75,pz+h-2,47.5,m.alu,I.beam2)}
 G.spc={h,a:t+1.2,z:pz+h,pz,x:[F+1.9,R1-1.7]};[-1,1].forEach((s,i)=>{const X=i?R1-.75:F+.75;cyl(g,[ax+X,0,pz+h],[ax+X-s*1,0,pz+h],.13,m.ss,I.eye2);const c=put(null,lite?coil(.22,.03,46):coil(.45,.0475,38),m.spring2,lite?I.spring3:I.spring2b);G['sp'+s]=c;cyl(p,[s*t,0,h],[s*(t+.5),0,h],.25,m.ss,I.eye2);const r=put(p,new T.TorusGeometry(.4,.13,8,20),m.ss,I.eye2);r.position.set(s*(t+.85),0,h);r.rotation.x=Math.PI/2});
 for(const s of [-1,1]){const y=(a,b)=>s>0?[a,b]:[-b,-a];box(p,.5,1,...y(1,1.125),36-pz,54-pz,m.alu,I.arm2);box(p,-1.25,1.25,...y(.656,.906),50.8-pz,54.3-pz,m.dark,I.mag);for(const x of [-.625,.625])box(p,x-.5,x+.5,...y(.406,.656),51.7-pz,53.7-pz,m.ss,I.mag)}
 bx(F,R1,-.0625,.0625,50.5,54.5,m.alu,I.fin);for(const x of [F,R1])bx(x-.5,x+.5,.0625,1.0625,49,54.5,m.alu,I.beam2)}
function absorber(d,opt){if(opt==='lite'||opt==='own')return rework(d,opt,cur.rpm);const I=P.info,g=G.abs=grp(),ax=d.ax/.0254,W=L;G.spc={h:30,a:2.5,z:32.5,pz:2.5,x:[-17.5,17.5]};
 const cf=cadFrame(g,W,true),p=G.pad=grp();p.position.set(ax,0,P.piv[1]);const lean=new T.Group();lean.rotation.y=P.lean;p.add(lean);const lf=new T.Group();lf.position.set(-(W-P.piv[0]),0,-P.piv[1]);lean.add(lf);const pf=cadFrame(lf,W,true);
 // spring: rear eye fixed at the wall, guide rod slides through the perch. damper: shaft end fixed at the wall, body rides with the paddle
 const made=MADE.has(opt),jig=(px,pz)=>{const a=new T.Group(),b=new T.Group();a.position.set(px,pz,0);b.position.set(-px,-pz,0);cf.add(a);a.add(b);const c=new T.Group();b.add(c);return{a,b,c,px,pz}};
 if(made){G.sj=jig(1.44,45.9);G.dj=jig(1.44,41.89);G.cs=new T.Group();const cp=new T.Group();cp.position.set(-10.25,-45.9,0);G.cs.add(cp);cf.add(G.cs);G.cp=cp;const q=G.sj.c;G.sj.b.remove(q);G.fr=new T.Group();q.position.set(-23.31,-45.9,0);G.fr.add(q);cf.add(G.fr)}else G.sj=G.dj=G.cs=null;
 const slides=/^Upper Spring|^FK JMX6-1|^8935K|^Guide Rod Wrench/,split=(w,near)=>{const k=w.m+near;if(geo[k])return geo[k];const o=cadGeo(w.m),P=o.attributes.position.array,I=o.index.array,q=[];for(let i=0;i<I.length;i+=3){const x=Math.min(P[3*I[i]],P[3*I[i+1]],P[3*I[i+2]])+w.t[0];if((x<11.4)===near)q.push(I[i],I[i+1],I[i+2])}const g=o.clone();g.setIndex(q);g.keep=true;return geo[k]=g};
 for(const w of cad.items){if(w.k.startsWith('Whole'))continue;const d=w.id,fl=/^Flap/.test(d),hg=/Hinge/.test(d)||/^91257A744/.test(d)||/^91257A659.*-(5|6|7|8|9|10|11|12)$/.test(d),onp=/Spring Tabs v1-[34]|Spring Tab Plate|Damper Tabs V2|Damper Plate V2-1|^91257A659.*-[234]$/.test(d);
  if(fl){const o=cadItem(pf,w,m.abs,I.apad);const e=new T.LineSegments(new T.EdgesGeometry(o.geometry,40),edge);e.matrixAutoUpdate=false;e.matrix.copy(o.matrix);pf.add(e)}else if(hg)cadItem(cf,w,/Hinge/.test(d)?m.dark:m.ss,/Hinge/.test(d)?I.ahinge:I.abolt);
  else if(made){const dm=/^QL1 Damper-/.test(d),dp=dm||/Block Thingy/.test(d),sp=/^AC162|^Upper Spring|^FK|^Guide Rod Wrench|^Spring Pearch|^8935K|^91187A|^95462A|^94846A|^Rear Mount/.test(d);if(dp&&/^(spr|dip)/.test(opt)||sp&&opt==='dmp')continue;
   const thin=/^94846A/.test(d)&&w.t[0]>15,mat=/^AC162/.test(d)?(/soft|tune/.test(opt)?m.spring2:m.spring):dm?m.alu:/Tab|Damper Plate|Block Tabs/.test(d)?m.dark:m.ss,i=/^AC162/.test(d)?I[/10$/.test(opt)?'bspring2':/soft|tune/.test(opt)?'sspring':'bspring']:dm?(/soft|tune/.test(opt)?I.sdamper:I.damper):/Tab|Damper Plate|Block/.test(d)?I.bracket:/9\d{4}A/.test(d)?I.abolt:/Rod/.test(d)&&!/Wrench/.test(d)?I.grod:/FK/.test(d)?I.rodend:I.bplate;
   if(dm){for(const near of [true,false]){const o=cadItem(near?G.dj.b:G.dj.c,w,near?m.ss:mat,i);o.geometry=split(w,near)}}
   else cadItem(onp?pf:/^AC162/.test(d)?G.cp:sp?(slides.test(d)||thin?G.sj.c:G.sj.b):dp?G.dj.b:cf,w,mat,i)}}
 if(!made){const sp=30,lz=32.5,st=233.75/sp+.5,bar=(x0,x1,y0,y1,z0,z1)=>box(g,ax+x0,ax+x1,y0,y1,z0,z1,m.alu,I.beam);
  bar(-22,22,-.75,.75,49,50.5);for(const s of [-1,1]){bar(s*21-.75,s*21+.75,-16,16,47.5,49);bar(s*19.4-.75,s*19.4+.75,-.75,.75,27.5,49);bar(s*(st+1.75)-.75,s*(st+1.75)+.75,-.75,.75,44,49);cyl(g,[ax+s*st,0,45],[ax+s*(st+1),0,45],.56,m.rubber,I.stop);
   for(const t of [-1,1])for(const [x,d1] of [[s*20.15,-s],[s*(st+1),s]])ext(g,[[ax+x,50.5],[ax+x+d1*4.5,50.5],[ax+x+d1*4.5,49],[ax+x+d1*1.5,46],[ax+x,46]],t>0?.75:-1,t>0?1:-.75,m.dark,I.gusset);
   cyl(g,[ax+s*18.65,0,lz],[ax+s*17.6,0,lz],.15,m.ss,I.eye);const o=put(null,coil(.4525,.0475,60),m.spring2,I.spring);G['sp'+s]=o;
   cyl(p,[s*.5,0,sp],[s*1.7,0,sp],.3,m.ss,I.eye);const r=put(p,new T.TorusGeometry(.55,.16,8,20),m.ss,I.eye);r.position.set(s*2.1,0,sp);r.rotation.x=Math.PI/2}
  }}
function foams(d){const g=G.foam=grp();d.foam.forEach((o,i)=>{const pts=o.map(c=>[c[0]/.0254,c[1]/.0254]),up=pts.some(c=>c[0]<53);ext(g,pts,-10.9,10.9,m.foam,up?P.info.gfoam:P.info.foam)});const ups=[41.8];if(/present/.test(cur.opt))ups.push(L-44,L-25.5,L-8);for(const x of ups){both(g,x-.5,x+.5,9.9,10.9,.05,47.5,m.alu,P.info.up);both(g,x-.5,x+.5,9.9,15.9,47.5,48.5,m.alu,P.info.up)}}
function water(d){const n=d.nx+2,geo=new T.BufferGeometry(),top=new T.BufferGeometry();top.setAttribute('position',new T.BufferAttribute(new Float32Array(n*6),3));top.setAttribute('color',new T.BufferAttribute(new Float32Array(n*6),3));const ix=[];for(let i=0;i<n-1;i++){const a=2*i;ix.push(a,a+2,a+3,a,a+3,a+1)}top.setIndex(ix);
 const mt=m.water;mt.vertexColors=true;G.top=new T.Mesh(top,mt);G.top.renderOrder=3;
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(n*12),3));const j=[];for(let i=0;i<n-1;i++)for(const s of [0,2]){const a=4*i+s;j.push(a,a+4,a+5,a,a+5,a+1)}j.push(0,2,3,0,3,1);const e=4*(n-1);j.push(e,e+2,e+3,e,e+3,e+1);geo.setIndex(j);G.body=new T.Mesh(geo,m.body);G.body.renderOrder=2;
 const l=new T.BufferGeometry();l.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));G.l1=new T.Line(l,new T.LineBasicMaterial({color:0x0c6b80}));G.l2=new T.Line(l.clone(),G.l1.material);for(const o of ['top','body','l1','l2']){G[o].frustumCulled=false;root.add(G[o])}reg(G.top,...P.info.water)}
function ground(){const c=col();G.gr=grp();const s=put(G.gr,new T.PlaneGeometry(L+70,90),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:c.dark?.28:.08,depthWrite:false}));s.position.set(L/2,0,P.ground);s.renderOrder=-1}
const kill=o=>{if(!o)return;root.remove(o);o.traverse(q=>{if(q.geometry&&!q.geometry.keep)q.geometry.dispose()})};
function set(d,opt,rpm){const key=d.L+opt+(opt==='own'?rpm:'');cur={d,opt,rpm};if(G.key!==key){Object.values(G).forEach(v=>v&&v.isObject3D&&v.parent===root&&kill(v));G={key};parts=[];L=Math.round(d.L/.0254);tank();generator();foams(d);if(d.a)absorber(d,opt);water(d);ground();G.frame.visible=showF;for(const w of G.acr.children)w.renderOrder=4;if(Tank3D.len!==L||vw==='hw'){Tank3D.len=L;view(vw)}}}
const cA=new T.Color(0x0f6f86),cB=new T.Color(0x7fd4e2),cc=new T.Color();
function frame(t,live){if(!cur)return;const {d,rpm}=cur,q=t*d.fps,i=Math.max(0,Math.min(d.n-2,Math.floor(q))),f=Math.min(1,q-i),n=d.nx,at=j=>(d.e[i*n+j]*(1-f)+d.e[(i+1)*n+j]*f)*.003/.0254,ang=a=>a[i]*(1-f)+a[i+1]*f;
 const tp=G.top.geometry.attributes.position.array,tc=G.top.geometry.attributes.color.array,b=G.body.geometry.attributes.position.array,l1=G.l1.geometry.attributes.position.array,l2=G.l2.geometry.attributes.position.array;
 for(let k=0;k<n+2;k++){const j=Math.max(0,Math.min(n-1,k-1)),x=k===0?0:k===n+1?L:(d.x0+j*d.dx)/.0254,e=at(j),z=18.5+e;tp.set([x,-10.95,z,x,10.95,z],k*6);cc.copy(cA).lerp(cB,Math.max(0,Math.min(1,.5+e/7)));tc.set([cc.r,cc.g,cc.b,cc.r,cc.g,cc.b],k*6);b.set([x,-10.95,z,x,-10.95,.05,x,10.95,z,x,10.95,.05],k*12);l1.set([x,-10.97,z+.05],k*3);l2.set([x,10.97,z+.05],k*3)}
 for(const o of ['top','body','l1','l2'])G[o].geometry.attributes.position.needsUpdate=true;G.top.geometry.attributes.color.needsUpdate=true;G.top.geometry.computeVertexNormals();
 const a=live?live.th:ang(d.g),w=2*Math.PI*rpm/784.8,ph=live?live.ph:t<2?w*t*t/4:w*(t-1),cr=live?live.r:8.635;G.pinG.position.x=cr-8.635;G.bar.scale.x=Math.max(1,(cr+1.69)/10.325);G.arm.scale.x=(live?live.len:41)/41;G.gen.rotation.y=a;G.crank.rotation.y=-ph;const cx=16+cr*Math.cos(ph),cz=52.5+cr*Math.sin(ph),px=53+50*Math.sin(a),pz=1.5+50*Math.cos(a);G.arm.position.set(cx,0,cz);G.arm.rotation.y=-Math.atan2(pz-cz,px-cx);G.armLen=Math.hypot(px-cx,pz-cz);
 if(d.a){const s=ang(d.a);const md=MADE.has(cur.opt);G.pad.rotation.y=s-(md?P.lean:0);if(md)follow(s);const ax=d.ax/.0254;if(!md)for(const e of [-1,1]){const o=G['sp'+e],c=G.spc,x0=ax+c.h*Math.sin(s)+e*c.a*Math.cos(s),z0=c.pz+c.h*Math.cos(s)-e*c.a*Math.sin(s),x1=ax+c.x[e>0?1:0],z1=c.z,len=Math.hypot(x1-x0,z1-z0);o.position.set(x0,0,z0);o.scale.set(len,1,1);o.rotation.y=-Math.atan2(z1-z0,x1-x0)}}
 R.render(scene,cam)}
// camera
const orb={a:-.5,b:.28,r:300,x:71,y:18,z:0};let vw='all';
function place(){const c=Math.cos(orb.b);cam.position.set(orb.x+orb.r*c*Math.sin(orb.a),orb.y+orb.r*Math.sin(orb.b),orb.z+orb.r*c*Math.cos(orb.a));cam.lookAt(orb.x,orb.y,orb.z)}
function size(){const w=cv.clientWidth||800,h=cv.clientHeight||450;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();place()}
function view(v){vw=v;const t=Math.tan(15*Math.PI/180),as=cam.aspect,fit=(hw,hh,dep)=>Math.max(hw/(t*as),hh/t)+dep;
 if(v==='all')Object.assign(orb,{a:-.42,b:.24,x:L/2,y:17,z:0,r:1.06*fit(L/2*.93+12,46,L*.22)});
 if(v==='side')Object.assign(orb,{a:0,b:.02,x:L/2,y:22,z:0,r:fit(L/2+4,42,14)});
 if(v==='gen')Object.assign(orb,{a:-.62,b:.24,x:34,y:24,z:0,r:fit(46,42,20)});
 if(v==='hw')Object.assign(orb,cur&&/^(lite|own)$/.test(cur.opt)?{a:.45,b:.16,x:L-17,y:36,z:0,r:fit(24,18,14)}:cur&&!MADE.has(cur.opt)?{a:.5,b:.3,x:L-11,y:43,z:0,r:fit(17,13,8)}:{a:.3,b:-.2,x:L-12.5,y:39.5,z:0,r:fit(15,10,12)});
 if(v==='abs')Object.assign(orb,{a:.55,b:.22,x:L-(cur&&/beach60|combo/.test(cur.opt)?34:26),y:19,z:0,r:fit(44,40,20)});place()}
const pt=new Map();let pd=0,mv=0;const ray=new T.Raycaster();
const zoom=k=>{orb.r=Math.max(40,Math.min(1400,orb.r*k));place();api.onmove()};
cv.addEventListener('pointerdown',e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);mv=0;if(e.pointerType==='mouse')cv.setPointerCapture(e.pointerId)});
const up=e=>{if(pt.has(e.pointerId)&&mv<6&&e.type==='pointerup')probe(e);pt.delete(e.pointerId);pd=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{tip.hidden=true});
cv.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p){if(e.pointerType==='mouse')probe(e);return}const dx=e.clientX-p[0],dy=e.clientY-p[1];mv+=Math.abs(dx)+Math.abs(dy);pt.set(e.pointerId,[e.clientX,e.clientY]);tip.hidden=true;
 if(pt.size===1){if(e.shiftKey||e.buttons===2){const k=orb.r*.0011;orb.x-=dx*k*Math.cos(orb.a);orb.z+=dx*k*Math.sin(orb.a);orb.y+=dy*k}else{orb.a-=dx*.006;orb.b=Math.min(1.5,Math.max(-.6,orb.b+dy*.005))}place()}
 else{const q=[...pt.values()],D=Math.hypot(q[0][0]-q[1][0],q[0][1]-q[1][1]);if(pd)zoom(pd/D);pd=D}api.onmove()});
cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('wheel',e=>{if(document.activeElement!==cv)return;e.preventDefault();zoom(Math.exp(e.deltaY*.001))},{passive:false});
cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key];if(k){orb.a+=k[0];orb.b=Math.min(1.5,Math.max(-.6,orb.b+k[1]))}else if(e.key==='+'||e.key==='=')return zoom(.85);else if(e.key==='-')return zoom(1.18);else return;e.preventDefault();place();api.onmove()});
function hit(x,y){ray.setFromCamera(new T.Vector2(x,y),cam);const h=ray.intersectObjects(root.children,true).filter(q=>{for(let o=q.object;o;o=o.parent)if(!o.visible)return false;return q.object.userData.n});return (h.find(q=>q.object.material!==m.wall&&q.object!==G.top)||h[0])?.object.userData}
function probe(e){const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,u=hit(x/b.width*2-1,1-y/b.height*2);if(!u){tip.hidden=true;return}tip.innerHTML=`<b>${u.n}</b><br>${u.size}<br><i>${u.src}</i>`;tip.hidden=false;tip.style.transform=`translate(${Math.max(4,Math.min(x+14,b.width-244))}px,${Math.max(4,y-84)}px)`}
const api={dip(v){DIP=v?6.5*Math.PI/180:0},set,frame,view:v=>{view(v);api.onmove()},zoom,size,hit,onmove(){},parts:()=>parts,G:()=>G,cam,showFrame(v){showF=v;if(G.frame)G.frame.visible=v;api.onmove()},get v(){return vw}};
size();return api}
