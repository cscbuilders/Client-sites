import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const loader=new T.TextureLoader();
const load=u=>new Promise((a,b)=>loader.load(u,t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;a(t)},undefined,b));
export const FIN={
 a:{shell:['#f3f5f2',.42,0],dark:['#17191b',.5,.1],acc:['#2ddc78',.42,0],met:['#c5ccd2',.28,.9],face:['#0b0f0d',.22,.2],eye:'#4dff9b',glow:1.5,guitar:['#2ddc78',.3,.05],neck:['#8a5a30',.6,0],logo:'light',chest:'dark'},
 b:{shell:['#2ddc78',.46,0],dark:['#25c468',.46,0],acc:['#4fe890',.46,0],met:['#2bd171',.4,.1],face:['#13904a',.5,0],eye:'#b9ffd6',glow:.35,guitar:['#3fe387',.46,0],neck:['#25c468',.46,0],logo:'light',chest:'light',plate:1},
 c:{shell:['#2b2d30',.5,.1],dark:['#1b1c1f',.5,.1],acc:['#3b3e42',.45,.15],met:['#4a4d52',.35,.4],face:['#0d0e10',.4,.1],eye:'#8b9096',glow:.25,guitar:['#35383c',.4,.2],neck:['#26282b',.5,.1],logo:'light',chest:'light'}};
function mat([c,r,m],o={}){const M=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
 // fine horizontal lines, like real printed layers
 M.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vLy;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLy=(modelMatrix*vec4(position,1.)).y;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vLy;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.955+.045*sin(vLy*150.);')};return M}
export async function assets(){const [light,dark,qr]=await Promise.all(['pr_light.png','pr_dark.png','qr_pr.png'].map(load));return {light,dark,qr}}
export function build(tex,fin='a',bob=false){
 const F=FIN[fin],m={};for(const k of['shell','dark','acc','met','face','guitar','neck'])m[k]=mat(F[k]);
 const eye=new T.MeshStandardMaterial({color:F.eye,emissive:F.eye,emissiveIntensity:F.glow,roughness:.4});
 const add=(g,geo,M,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,M);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const rb=(w,h,d,r=.1)=>new RoundedBoxGeometry(w,h,d,6,r),cy=(a,b,h,s=48)=>new T.CylinderGeometry(a,b,h,s),sp=r=>new T.SphereGeometry(r,40,30),cap=(r,l)=>new T.CapsuleGeometry(r,l,12,28),to=(R,r,a=Math.PI*2)=>new T.TorusGeometry(R,r,18,64,a);
 const decal=(g,t,w,h,x,y,z)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2}));o.position.set(x,y,z);o.userData.decal=1;g.add(o);return o};
 const root=new T.Group();
 // road case base, top at y=0
 const bs=new T.Group();root.add(bs);const w=3.5,h=1.35,d=2;add(bs,rb(w,h,d,.05),m.dark,0,-h/2);
 for(const y of[0,-h])for(const z of[-1,1])add(bs,rb(w+.04,.13,.13,.03),m.met,0,y,z*d/2);
 for(const x of[-1,1]){for(const z of[-1,1]){add(bs,rb(.13,h,.13,.03),m.met,x*w/2,-h/2,z*d/2);for(const y of[0,-h])add(bs,sp(.15),m.met,x*w/2,y,z*d/2)}for(const y of[0,-h])add(bs,rb(.13,.13,d,.03),m.met,x*w/2,y,0)}
 const LR=1279/198;if(fin==='b')add(bs,rb(3.2,1.06,.05,.02),mat(['#101512',.5,0]),0,-h/2,d/2+.0);decal(bs,tex[F.logo],1.7,1.7/LR,-.62,-h/2,d/2+.032);decal(bs,tex.qr,.96,.96,1.0,-h/2,d/2+.032);
 // body
 const b=new T.Group();root.add(b);
 for(const s of[-1,1]){const bt=add(b,rb(.54,.34,.82,.15),m.dark,s*.42,.2,.1);bt.rotation.y=s*.16;const so=add(b,rb(.58,.1,.88,.045),m.acc,s*.42,.06,.1);so.rotation.y=s*.16;add(b,cap(.17,.32),m.shell,s*.36,.62,0);add(b,sp(.225),m.dark,s*.36,.62,.02)}
 add(b,rb(1.1,.26,.74,.12),m.dark,0,.92,0);add(b,rb(1.36,1.16,.9,.28),m.shell,0,1.52,0);
 add(b,rb(1.04,.3,.08,.04),F.plate?mat(['#101512',.5,0]):F.chest==='dark'?m.shell:m.dark,0,1.87,.45);decal(b,tex[F.chest],.88,.88/LR,0,1.88,.497);
 // filament spool backpack
 const spl=new T.Group();spl.position.set(0,1.55,-.72);b.add(spl);for(const z of[-.2,.2]){const q=add(spl,cy(.64,.64,.06),m.dark,0,0,z);q.rotation.x=Math.PI/2}const co=add(spl,cy(.54,.54,.36),m.acc);co.rotation.x=Math.PI/2;for(let i=-3;i<=3;i++)add(spl,to(.54,.032),m.acc,0,0,i*.052);const hub=add(spl,cy(.17,.17,.5),m.met);hub.rotation.x=Math.PI/2;
 // guitar
 const gt=new T.Group();gt.position.set(.02,1.02,.72);gt.rotation.z=.42;gt.rotation.y=-.04;b.add(gt);
 const s=new T.Shape();s.moveTo(-.95,0);s.bezierCurveTo(-.98,.44,-.62,.56,-.36,.4);s.bezierCurveTo(-.16,.28,-.04,.3,.06,.44);s.bezierCurveTo(.2,.62,.44,.5,.34,.3);s.bezierCurveTo(.26,.16,.26,-.12,.34,-.24);s.bezierCurveTo(.42,-.46,.16,-.54,.02,-.38);s.bezierCurveTo(-.1,-.26,-.2,-.28,-.38,-.4);s.bezierCurveTo(-.66,-.56,-.96,-.42,-.95,0);
 add(gt,new T.ExtrudeGeometry(s,{depth:.14,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:4,curveSegments:24}),m.guitar,0,0,-.07);
 add(gt,rb(1.42,.15,.1,.03),m.neck,.94,0,.1);add(gt,rb(.42,.24,.09,.04),m.guitar,1.8,.02,.09);for(let i=0;i<3;i++)for(const q of[-1,1])add(gt,sp(.04),m.met,1.68+i*.12,.02+q*.15,.09);
 for(const x of[-.52,-.2])add(gt,rb(.1,.34,.07,.02),m.dark,x,0,.13);add(gt,rb(.1,.36,.08,.02),m.met,-.72,0,.14);for(const x of[-.5,-.66])add(gt,sp(.045),m.met,x,-.32,.12);
 for(let i=0;i<4;i++)add(gt,rb(2.38,.012,.012,.004),m.met,.5,-.05+i*.034,.175);for(let i=0;i<7;i++)add(gt,rb(.014,.15,.015,.004),m.met,.42+i*.16,0,.155);
 // arms
 const limb=(pts,r,M)=>add(b,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),30,r,18),M);
 for(const q of[-1,1])add(b,sp(.23),m.dark,q*.76,1.88,0);
 limb([[-.8,1.84,0],[-1.12,1.45,.16],[-.98,1.0,.62],[-.5,.91,.96]],.135,m.shell);add(b,sp(.2),m.acc,-.44,.92,.97);for(let i=0;i<3;i++){const f=add(b,cap(.06,.14),m.acc,-.32+i*.02,1.02-i*.11,1.02);f.rotation.z=1.2}
 limb([[.8,1.84,0],[1.2,1.6,.18],[1.3,1.4,.56],[1.12,1.46,.82]],.135,m.shell);add(b,sp(.2),m.acc,1.08,1.46,.74);for(let i=0;i<4;i++){const f=add(b,cap(.052,.13),m.acc,.94+i*.095,1.52+i*.045,.95);f.rotation.z=.42}
 // neck
 const top=2.1;if(bob){const pt=[];for(let i=0;i<=220;i++){const t=i/220;pt.push(new T.Vector3(Math.cos(t*Math.PI*12)*.19,t*.62,Math.sin(t*Math.PI*12)*.19))}add(b,new T.TubeGeometry(new T.CatmullRomCurve3(pt),420,.028,8),m.met,0,top-.02,0);add(b,cy(.27,.3,.08),m.dark,0,top+.02,0)}else add(b,cy(.22,.26,.26),m.dark,0,top+.06,0);
 // head: a little 3D printer
 const H=new T.Group();H.position.y=top+(bob?.5:.14);root.add(H);const g=new T.Group();H.add(g);if(bob)g.scale.setScalar(1.36);
 add(g,rb(1.72,1.3,1.16,.26),m.shell,0,.65,0);add(g,rb(1.42,.94,.12,.1),m.face,0,.64,.55);
 for(const q of[-1,1]){const e=add(g,cap(.1,.14),eye,q*.32,.76,.63);e.scale.z=.45;const br=add(g,rb(.34,.06,.05,.025),m.acc,q*.33,1.02,.62);br.rotation.z=q*.15}
 const sm=add(g,to(.25,.045,Math.PI),eye,0,.5,.62);sm.rotation.z=Math.PI;sm.scale.z=.5;
 for(const q of[-1,1]){const c=add(g,cy(.34,.34,.2),m.dark,q*.93,.66,0);c.rotation.z=Math.PI/2;const r=add(g,to(.25,.06),m.acc,q*1.04,.66,0);r.rotation.y=Math.PI/2;const k=add(g,cy(.15,.15,.06),m.acc,q*1.04,.66,0);k.rotation.z=Math.PI/2}
 add(g,to(.99,.07,Math.PI),m.dark,0,.72,0).scale.y=.98;
 // printer gantry + nozzle riding on the headphone band
 add(g,rb(.5,.22,.44,.07),m.acc,0,1.78,0);add(g,cy(.13,.13,.2),m.met,0,1.98,0);for(let i=0;i<3;i++)add(g,cy(.2,.2,.03),m.met,0,1.93+i*.065,0);const nz=add(g,new T.ConeGeometry(.12,.2,40),m.met,0,1.6,0);nz.rotation.x=Math.PI;
 const tub=add(g,new T.TubeGeometry(new T.CatmullRomCurve3([[0,2.04,0],[0,2.36,-.12],[0,2.2,-.62],[0,1.2,-.86],[0,.02,-.74]].map(p=>new T.Vector3(...p))),50,.045,12),m.acc);
 root.userData={head:H,mats:m};return root}
export function scene(canvas,w,h){const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:!!window.__keep});r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));r.setSize(w,h,false);r.toneMapping=T.LinearToneMapping;r.toneMappingExposure=.84;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 const s=new T.Scene();s.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;const k=new T.DirectionalLight('#fff',2.3);k.position.set(4,8,8);k.castShadow=true;k.shadow.mapSize.set(2048,2048);Object.assign(k.shadow.camera,{left:-5,right:5,top:6,bottom:-4});k.shadow.normalBias=.03;k.shadow.bias=-.0004;s.add(k);const e=new T.DirectionalLight('#6dffb0',2.6);e.position.set(-6,4,-4);s.add(e);
 const c=new T.PerspectiveCamera(24,w/h,.1,100);return {r,s,c}}
export {T};
