// @ts-nocheck – chép nguyên từ prototype assets/phim-melamine.js (artifact Website tổng, bản 1795669425-3338).
/* Phim melamine cho slide đầu của hero Trang chủ. Dùng three.js r128 (gói npm `three@0.128`). Ảnh ở public/img/phim/.
   Khác prototype: nhận phần tử từ React thay cho getElementById, trả về api thay cho window.ALFilm, thêm destroy() khi rời trang.
   Dùng: api.start() khi slide hiện, api.stop() khi rời slide, api.onEnd = hàm gọi khi phim chạy hết 43 giây.
   Trả về null nếu máy không có WebGL – slide giữ ảnh nền dự phòng. */
import * as THREE from 'three';

export type Film = { ready(): boolean; onEnd: (() => void) | null; start(): void; stop(): void; destroy(): void };

export function createFilm(film: HTMLElement, elIntro: HTMLElement): Film | null {
var renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch(e){return null;}
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// next/font đổi tên font thành tên băm – lấy tên thật từ biến --f-sans để chữ vẽ trên canvas đúng Be Vietnam Pro
var SANS=(getComputedStyle(document.documentElement).getPropertyValue('--f-sans').trim()||'"Be Vietnam Pro"')+',sans-serif';
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.outputEncoding=THREE.sRGBEncoding;renderer.setClearColor(0x000000,0);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
film.appendChild(renderer.domElement);
var scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,200),PI=Math.PI;
function lin(h){return new THREE.Color(h).convertSRGBToLinear();}

/* ---------- Ảnh thật: bề mặt và đồ nội thất tách nền ---------- */
var pending=0,ready=false,loader=new THREE.TextureLoader(),maxA=renderer.capabilities.getMaxAnisotropy();
function load(f,cb){pending++;return loader.load('/img/phim/'+f,function(t){t.anisotropy=maxA;if(cb)cb(t);if(--pending===0){ready=true;film.classList.add('ready');}});}
function tx(f){var t=load(f);t.encoding=THREE.sRGBEncoding;return t;}
function surf(f,o){o=o||{};o.map=tx('bm-'+f+'.jpg');o.roughness=o.roughness||.55;return new THREE.MeshStandardMaterial(o);}
var grain=load('hat-san.jpg');grain.wrapS=grain.wrapT=THREE.RepeatWrapping;grain.repeat.set(3,5);
function gloss(c){return new THREE.MeshStandardMaterial({color:lin(c),roughness:.08,metalness:.05,envMapIntensity:1.6});}
function rough(c){return new THREE.MeshStandardMaterial({color:lin(c),roughness:.85,bumpMap:grain,bumpScale:.03});}
var FIN=[{n:'Vân gỗ óc chó',m:surf('oc-cho')},{n:'Vân đá trắng',m:surf('da-trang',{roughness:.16})},{n:'Bóng gương xanh rêu',m:gloss(0x1F4A3D)},{n:'Vân vải lanh',m:surf('vai',{roughness:.8})},
  {n:'Sàn gỗ xương cá',m:surf('san',{roughness:.4})},{n:'Vân đá đen ánh vàng',m:surf('da-den',{roughness:.14})},{n:'Bóng gương đỏ rượu',m:gloss(0x6E1A26)},{n:'Sần da bò nâu',m:rough(0x8A5230)},
  {n:'Vân gỗ sồi khói',m:surf('soi-khoi')},{n:'Vân vải đất nung',m:surf('vai-dat-nung',{roughness:.8})},{n:'Vân gỗ tếch mật ong',m:surf('tech-mat')},{n:'Vân đá xanh lục',m:surf('da-xanh',{roughness:.16})},
  {n:'Travertine be',m:surf('travertine',{roughness:.5})},{n:'Vân gỗ óc chó đen',m:surf('oc-cho-den')},{n:'Vân vải xám xanh',m:surf('vai-xam-xanh',{roughness:.8})},{n:'Bóng gương xanh đêm',m:gloss(0x1B2A44)},
  {n:'Vân bê tông',m:surf('be-tong',{roughness:.7})},{n:'Sần kem',m:rough(0xD9CDB8)},{n:'Vân gỗ sồi',m:surf('soi')},{n:'Vân gỗ óc chó sọc',m:surf('oc-cho-2')}];
var F={walnut:FIN[0].m,walnutD:FIN[13].m,floor:new THREE.MeshStandardMaterial({map:tx('san-xuong-ca.jpg'),color:lin(0xE2D6C6),roughness:.3,envMapIntensity:.9}),
  wall:new THREE.MeshStandardMaterial({color:lin(0x17392F),roughness:.85,envMapIntensity:.35,bumpMap:grain,bumpScale:.02,side:THREE.DoubleSide}),brass:new THREE.MeshStandardMaterial({color:lin(0xC9A46A),roughness:.25,metalness:.9})};
// phản chiếu môi trường cho bề mặt bóng
(function(){var c=document.createElement('canvas');c.width=256;c.height=128;var g=c.getContext('2d');g.fillStyle='#0c0a09';g.fillRect(0,0,256,128);
  var gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'#ffe2b8');gr.addColorStop(.22,'#3a2c20');gr.addColorStop(.6,'#0c0a09');g.fillStyle=gr;g.fillRect(0,0,256,128);
  g.fillStyle='#fff3dc';g.fillRect(40,30,34,26);g.fillRect(150,34,50,18);g.fillStyle='#ffb070';g.fillRect(100,44,14,30);
  var t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.encoding=THREE.sRGBEncoding;var pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(t).texture;pm.dispose();})();
function mat(o){o.color=lin(o.color);if(o.emissive!==undefined)o.emissive=lin(o.emissive);return new THREE.MeshStandardMaterial(o);}
var M={raw:mat({color:0xCFC6B8,roughness:.85}),wall:mat({color:0x8E8478,roughness:.9,side:THREE.DoubleSide}),plinth:mat({color:0x2A2420,roughness:.55}),plinth2:mat({color:0x3A312A,roughness:.5}),
  metal:mat({color:0x8A7A66,roughness:.3,metalness:.8}),ring:mat({color:0x000000,emissive:0xFFD9A6,emissiveIntensity:1.5}),red:mat({color:0xE31B23,roughness:.5}),dark:mat({color:0x1B1512,roughness:.6})};
M.wall2=F.wall;
var BOX=new THREE.BoxGeometry(1,1,1);
function B(mt,w,h,d,x,y,z,par){var b=new THREE.Mesh(BOX,mt);b.scale.set(w,h,d);b.position.set(x,y+h/2,z);b.castShadow=true;b.receiveShadow=true;(par||scene).add(b);return b;}
function cyl(mt,r,h,x,y,z,par,seg){var c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg||72),mt);c.position.set(x,y+h/2,z);c.castShadow=true;c.receiveShadow=true;(par||scene).add(c);return c;}
function slab(w,h,d,r){var s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
  var g=new THREE.ExtrudeGeometry(s,{depth:d-.02,bevelEnabled:true,bevelSize:.01,bevelThickness:.01,bevelSegments:2,curveSegments:8});g.translate(0,0,-d/2+.01);
  var p=g.attributes.position,uv=g.attributes.uv;for(var i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+w/2)/w,(p.getY(i)+h/2)/h);return g;}
var VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';

/* ---------- Sân khấu: sàn tối có vũng sáng, bục tròn, đèn vòng ---------- */
var floor=new THREE.Mesh(new THREE.PlaneGeometry(90,90),new THREE.ShadowMaterial({opacity:.5}));floor.rotation.x=-PI/2;floor.receiveShadow=true;scene.add(floor);
var pool=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.ShaderMaterial({vertexShader:VS,transparent:true,depthWrite:false,fragmentShader:
 'varying vec2 vUv;void main(){float d=distance(vUv,vec2(.5));gl_FragColor=vec4(vec3(1.,.78,.52),.2*exp(-d*d*40.));}'}));pool.rotation.x=-PI/2;pool.position.y=.004;scene.add(pool);
var plinth=new THREE.Group();scene.add(plinth);cyl(M.plinth,4.1,.14,0,0,0,plinth);cyl(M.plinth2,3.5,.14,0,.14,0,plinth);
var PY=.28,ringG=new THREE.Group();scene.add(ringG);
(function(){var d=cyl(M.ring,1.25,.04,0,0,0,ringG,48);d.castShadow=false;var t=new THREE.Mesh(new THREE.TorusGeometry(1.32,.045,12,64),M.metal);t.rotation.x=PI/2;t.position.y=.03;ringG.add(t);})();
var ringL=new THREE.PointLight(0xFFD2A0,1.3,16,2);ringL.position.y=-.4;ringG.add(ringL);
scene.add(new THREE.HemisphereLight(0xFFEEDD,0x2A2018,.5));
var key=new THREE.DirectionalLight(0xFFE6CC,.75);key.position.set(-5,10,7);key.castShadow=true;key.shadow.mapSize.set(2048,2048);
key.shadow.camera.left=-9;key.shadow.camera.right=9;key.shadow.camera.top=9;key.shadow.camera.bottom=-9;key.shadow.camera.far=50;key.shadow.bias=-.0005;key.shadow.radius=5;scene.add(key);
var rim=new THREE.DirectionalLight(0xFF9A6A,.3);rim.position.set(7,4,-6);scene.add(rim);

/* ---------- Cảnh nhà: vách cong 3D, đồ nội thất là ảnh thật ---------- */
var home=new THREE.Group();home.position.y=PY;scene.add(home);var pops=[],sw=[],sprites=[];
function grp(){var g=new THREE.Group();home.add(g);pops.push(g);return g;}
(function(){
  var w=new THREE.Mesh(new THREE.CylinderGeometry(3.25,3.25,2.3,48,1,true,1.55,1.75),M.wall);w.position.y=1.65;w.castShadow=true;w.receiveShadow=true;grp().add(w);sw.push({m:w,b:null,s0:w.scale.clone()});
  var sl=grp();for(var i=0;i<34;i++){var th=3.42+i*.036,s=B(M.raw,.085,1.5,.06,Math.sin(th)*3.0,0,Math.cos(th)*3.0,sl);s.rotation.y=th;sw.push({m:s,b:i%3===2?F.walnutD:F.walnut,s0:s.scale.clone()});}
  var br=grp();[1.92,2.86,3.2].forEach(function(th){var b=B(M.wall,.03,2.3,.03,Math.sin(th)*3.22,.5,Math.cos(th)*3.22,br);sw.push({m:b,b:F.brass,s0:b.scale.clone(),keep:M.wall});});
  var rug=cyl(M.raw,3.44,.02,0,0,0,grp());sw.push({m:rug,b:F.floor,s0:rug.scale.clone()});
})();
var FS_SPR='uniform sampler2D map;uniform float uC,uK;uniform vec3 uT;varying vec2 vUv;void main(){vec4 t=texture2D(map,vUv);if(t.a<.02)discard;float l=dot(t.rgb,vec3(.3,.59,.11));t.rgb=mix(t.rgb,uT*(.18+1.35*l),uK);'+
 'vec3 raw=vec3(.5+.55*l)*vec3(.9,.86,.8);gl_FragColor=vec4(mix(raw,t.rgb*1.04,uC),t.a);}';
var FS_BLOB='varying vec2 vUv;void main(){float d=distance(vUv,vec2(.5))*2.;gl_FragColor=vec4(0.,0.,0.,.55*(1.-smoothstep(.2,1.,d)));}';
var BLOB=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS_BLOB,transparent:true,depthWrite:false});
function sprite(f,x,z,w,sink,tint,k){var g=grp();g.position.set(x,.03,z);var u={map:{value:null},uC:{value:0},uK:{value:k||0},uT:{value:new THREE.Color(tint||0xffffff)}};
  var m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS_SPR,transparent:true,uniforms:u}));g.add(m);
  var sh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),BLOB);sh.rotation.x=-PI/2;sh.position.y=.005;sh.scale.set(w*1.25,w*.5,1);sh.renderOrder=-1;g.add(sh);
  u.map.value=load(f,function(t){var h=w*t.image.height/t.image.width;m.scale.set(w,h,1);m.position.y=h/2-(sink||0)*h;});
  sprites.push({g:g,m:m,u:u});}
sprite('cay.png',-2.2,-1.5,1.55);
sprite('chaise.png',-.55,-.75,2.9,.02,0xB45A34,.82);
sprite('ghe-vo.png',2.0,-.1,1.25);
sprite('ban-binh.png',.25,.95,2.0,.04);
sprite('ghe-da.png',-2.35,.8,.72,0,0xA3622F,.7);
sprite('ban-da.png',2.15,1.45,1.0,.02);
(function(){var g=grp();g.position.set(Math.sin(2.38)*3.2,1.75,Math.cos(2.38)*3.2);g.rotation.y=2.38+PI;B(M.dark,.86,.96,.04,0,-.48,-.01,g);
  var u={map:{value:load('tranh.jpg')},uC:{value:0},uK:{value:0},uT:{value:new THREE.Color(0xffffff)}};var p=new THREE.Mesh(new THREE.PlaneGeometry(.78,.88),new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS_SPR,uniforms:u}));p.position.z=.012;g.add(p);sprites.push({g:g,m:p,u:u,fixed:1});})();

/* ---------- Bong bóng chọn mẫu, bụi sáng, kiện ván ---------- */
var bubble=new THREE.Group();scene.add(bubble);
(function(){var d=new THREE.Mesh(new THREE.CircleGeometry(.62,48),new THREE.MeshBasicMaterial({color:0x1b1613,transparent:true,opacity:.78,depthWrite:false}));bubble.add(d);
  var r=new THREE.Mesh(new THREE.RingGeometry(.62,.635,64),new THREE.MeshBasicMaterial({color:0xF3EEE7,transparent:true,opacity:.35}));bubble.add(r);
  [0,4,11].forEach(function(fi,i){var c=new THREE.Mesh(new THREE.PlaneGeometry(.26,.34),new THREE.MeshBasicMaterial({map:FIN[fi].m.map}));c.position.set(-.31+i*.31,.08,.01);bubble.add(c);});
  var q=document.createElement('canvas');q.width=q.height=128;var c2=q.getContext('2d');c2.fillStyle='#F3EEE7';c2.font='italic 90px Georgia,serif';c2.textAlign='center';c2.fillText('?',64,96);
  var qm=new THREE.Mesh(new THREE.PlaneGeometry(.3,.3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(q),transparent:true}));qm.position.set(0,-.33,.01);bubble.add(qm);})();
var dustN=120,dustG=new THREE.BufferGeometry(),dp=new Float32Array(dustN*3),ds=[];
for(var i=0;i<dustN;i++){var a=Math.random()*6.28,r=Math.random()*3.4;dp[i*3]=Math.cos(a)*r;dp[i*3+1]=Math.random()*4;dp[i*3+2]=Math.sin(a)*r;ds.push(Math.random()*6.28);}
dustG.setAttribute('position',new THREE.BufferAttribute(dp,3));
var dustM=new THREE.PointsMaterial({color:0xFFD9A8,size:.045,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});scene.add(new THREE.Points(dustG,dustM));
var crate=new THREE.Group();scene.add(crate);
[0,1,2,4,5,6,10].forEach(function(fi,i){B(FIN[fi].m,1.5,.045,.85,0,-.16+i*.049,0,crate);});B(M.red,.09,.34,.87,-.4,-.175,0,crate);B(M.red,.09,.34,.87,.4,-.175,0,crate);

/* ---------- Cảnh melamine: dải màn cong và xấp tấm mẫu, bề mặt là ảnh thật ---------- */
var mel=new THREE.Group();scene.add(mel);var strips=[];
function ribbon(R,a0,a1,h,n,off){for(var i=0;i<n;i++){var th=a0+(a1-a0)*(i+.5)/n,w=R*(a1-a0)/n*.94,f=FIN[(Math.floor(i/2)*7+off)%FIN.length];
  var s=B(f.m,w,h,.035,Math.sin(th)*R,.05,Math.cos(th)*R,mel);s.rotation.y=th;s.userData={h:h};strips.push(s);}}
ribbon(6.6,2.15,4.5,3.4,54,0);ribbon(4.4,1.05,2.2,2.6,27,3);ribbon(5.4,4.35,5.15,2.0,18,5);
var cards=[],CG=slab(1.75,2.4,.045,.05);
[0,1,2,3,4,5,6,7,11,8].forEach(function(fi,i){var g=new THREE.Group();mel.add(g);var m=new THREE.Mesh(CG,FIN[fi].m);m.castShadow=true;g.add(m);
  var c=document.createElement('canvas');c.width=512;c.height=96;var x=c.getContext('2d');x.fillStyle='rgba(18,16,14,.72)';x.fillRect(0,0,512,96);x.fillStyle='#F3EEE7';x.font='400 38px '+SANS;x.textBaseline='middle';x.fillText(FIN[fi].n,22,50);
  var lab=new THREE.Mesh(new THREE.PlaneGeometry(1.0,.19),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true}));lab.position.set(-.28,-.98,.026);g.add(lab);cards.push(g);});

/* ---------- Cụm đồng thương hiệu: hai logo nhỏ, một vạch mảnh ở giữa ---------- */
var LA={value:0},LS={value:-1},logo=new THREE.Group();scene.add(logo);
var FS_LOGO='uniform sampler2D map;uniform float uA,uG;varying vec2 vUv;void main(){vec4 t=texture2D(map,vUv);float b=exp(-pow((vUv.x+vUv.y*.3-uG)*4.,2.));gl_FragColor=vec4(t.rgb+b*.22,t.a*uA);}';
function mark(f,w,asp,x){var m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*asp),new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:FS_LOGO,transparent:true,depthWrite:false,depthTest:false,uniforms:{map:{value:load(f)},uA:LA,uG:LS}}));m.position.x=x;m.renderOrder=20;logo.add(m);return m;}
mark('logo-ancuong.png',2.05,252/1000,-1.2);mark('logo-ailinh.png',.98,392/764,.92);
var rule=new THREE.Mesh(new THREE.PlaneGeometry(.008,.62),new THREE.MeshBasicMaterial({color:0xF3EEE7,transparent:true,opacity:0,depthTest:false}));rule.position.x=.14;rule.renderOrder=20;logo.add(rule);
var sub=(function(){var c=document.createElement('canvas');c.width=1024;c.height=64;var m=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:0,depthTest:false}));
  function draw(){var g=c.getContext('2d');g.clearRect(0,0,1024,64);g.fillStyle='#D6CEC3';g.font='400 26px '+SANS;g.textAlign='center';g.textBaseline='middle';try{g.letterSpacing='7px';}catch(e){}g.fillText('TỔNG ĐẠI LÝ AN CƯỜNG TẠI MIỀN BẮC',512,34);m.material.map.needsUpdate=true;}
  draw();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(draw);m.position.y=-.62;m.renderOrder=20;logo.add(m);return m;})();

/* ---------- Dòng thời gian (giữ kịch bản sáu cảnh) ---------- */
function cl(v){return v<0?0:v>1?1:v;}
function io(v){return v<.5?4*v*v*v:1-Math.pow(-2*v+2,3)/2;}
function ob(v){var c=1.5;return 1+(c+1)*Math.pow(v-1,3)+c*Math.pow(v-1,2);}
function ss(t,a,b){var v=cl((t-a)/(b-a));return v*v*(3-2*v);}
function lp(a,b,t){return a+(b-a)*t;}
var S=[0,3.5,11,20,28,37,43],TOTAL=43;
var CAM=[[0,0,.12,13,13,1.5],[-.5,-.15,.2,13.2,11.2,1.75],[.45,.1,.1,11,9.5,1.75],[-.28,.12,.13,11.8,10.8,1.95],[.4,.05,.2,12.6,10.8,1.75],[.1,-.08,.06,13,12,1.9]];
var CAPS=['','Căn nhà còn để mộc, chờ chọn bề mặt','Vân gỗ, vân đá, bóng gương, sần, vải','An Cường và Ái Linh','Sàn gỗ xương cá, vách xanh rêu','Showroom Ái Linh, Bắc Ninh'];
var lastK=-1,SHX=parseFloat(film.getAttribute('data-shift-x')||'0'),az=0,el=0,fit=1,narrow=false,drag=null,cvs=renderer.domElement;

function pose(T,clock){
  var k=0;while(k<5&&T>=S[k+1])k++;var t=T-S[k],dur=S[k+1]-S[k],u=t/dur,i;
  
  elIntro.style.opacity=k===0?cl(t/.8)*cl((3.3-t)/.6):0;
  var fade=reduce?1:cl(t/.5)*cl((dur-t)/.5);cvs.style.opacity=k===0?0:fade;
  plinth.visible=ringG.visible=pool.visible=k!==2;home.visible=(k===1||k===4);mel.visible=k===2;logo.visible=(k===3||k===5);
  var lit=k===4?ss(t,4.2,5.6):0;
  ringG.position.set(0,4.7+Math.sin(clock*.8)*.05,.2);ringL.intensity=1.2+.6*lit;M.ring.emissiveIntensity=1.5+1.2*lit;dustM.opacity=k===4?.8*lit*cl((dur-t)/.6):0;
  if(dustM.opacity>0){var a=dustG.attributes.position.array;for(i=0;i<dustN;i++){a[i*3+1]+=.004+.002*Math.sin(ds[i]);if(a[i*3+1]>4.2)a[i*3+1]=.3;}dustG.attributes.position.needsUpdate=true;}
  if(home.visible){
    for(i=0;i<pops.length;i++){var s=k===1?ob(cl((t-.35-i*.12)/.7)):1;if(k===1&&t<.35+i*.12)s=0;pops[i].scale.setScalar(Math.max(.001,s));}
    var ts=k===4?t-4.25:-1;
    for(i=0;i<sw.length;i++){var o=sw[i],x=ts-i*.03,pu=x>0&&x<.42?Math.sin(PI*x/.42):0;o.m.material=x>0?(o.b||M.wall2):(o.keep||(o.b?M.raw:M.wall));o.m.scale.set(o.s0.x*(1+.1*pu),o.s0.y*(1+.05*pu),o.s0.z*(1+.1*pu));}
    var ca=Math.atan2(cam.position.x,cam.position.z);
    for(i=0;i<sprites.length;i++){var sp=sprites[i],xs=ts-.9-i*.16;sp.u.uC.value=ss(xs,0,.6);if(!sp.fixed)sp.g.rotation.y=ca;
      if(k===4){var pp=xs>0&&xs<.5?Math.sin(PI*xs/.5):0;sp.g.scale.setScalar(1+.07*pp);}}
  }
  var bs=k===1?ob(cl((t-3.2)/.6))*cl((dur-.6-t)/.3):0;if(k!==1||t<3.2)bs=0;bubble.visible=bs>.01;bubble.scale.setScalar(Math.max(.001,bs*1.15));
  bubble.position.set(.9,3.7+Math.sin(clock*1.4)*.06,1.2);bubble.quaternion.copy(cam.quaternion);
  crate.visible=false;
  if(k===3){crate.visible=true;var aa=clock*.4;crate.position.set(0,PY+.32+Math.sin(clock*1.1)*.03,0);crate.rotation.set(0,clock*.28,0);crate.scale.setScalar(t<.4?.001:1.7*ob(cl((t-.4)/.7)));}
  if(k===4&&t>.8&&t<4.8){crate.visible=true;var q=io(cl((t-.8)/3.2)),e=1-q;crate.position.set(lp(6,.2,q),lp(7,PY+1.0,q)+Math.sin(PI*q)*1.2,lp(2.5,.9,q));crate.rotation.set(e*2,e*5,e*1.5);crate.scale.setScalar(t>4.3?Math.max(.001,1-cl((t-4.3)/.45)):1);}
  if(mel.visible){
    for(i=0;i<strips.length;i++){var st=strips[i],g=ob(cl((t-.15-i*.022)/.8));if(t<.15+i*.022)g=0;st.scale.y=Math.max(.001,st.userData.h*g);st.position.y=.05+st.scale.y/2+Math.sin(clock*1.3+i*.3)*.06*g;}
    for(i=0;i<cards.length;i++){var c=cards[i],fl=i<cards.length-1?io(cl((t-1.5-i*.74)/.9)):0,ap=ob(cl((t-.3-i*.06)/.6));if(t<.3+i*.06)ap=0;
      c.position.set(.085*i-fl*6.5,1.75+.04*i+fl*1.4+Math.sin(clock*1.1+i)*.03,-.13*i+fl*1.5);c.rotation.set(0,-.18+fl*1.7,fl*.5);c.scale.setScalar(Math.max(.001,ap));c.visible=fl<.98;}
  }
  if(logo.visible){var la=ss(t,.9,2.2)*(1-ss(t,dur-.7,dur-.15));LA.value=la;rule.material.opacity=la*.45;rule.scale.y=Math.max(.001,ss(t,.7,1.8));sub.material.opacity=la*.9*(k===5?0:1);
    LS.value=lp(-.6,1.8,cl((t-2.4)/2.6));var sc=narrow?.8:1;logo.scale.setScalar(sc*(k===5?1.25:1));
    logo.position.set(0,(k===5?2.2:2.85)+(1-la)*-.18+Math.sin(clock*.7)*.03,.6);logo.quaternion.copy(cam.quaternion);}
  var C=CAM[k],ue=reduce?.5:u,A=lp(C[0],C[1],ue)+az,E=C[2]+el,R=lp(C[3],C[4],ue)*fit,ty=C[5]-(narrow?.9:0);
  cam.position.set(Math.sin(A)*Math.cos(E)*R,ty+Math.sin(E)*R,Math.cos(A)*Math.cos(E)*R);cam.lookAt(0,ty,0);
}
cvs.addEventListener('pointerdown',function(ev){drag={x:ev.clientX,y:ev.clientY};try{cvs.setPointerCapture(ev.pointerId);}catch(e){}});
cvs.addEventListener('pointermove',function(ev){if(!drag)return;az=Math.max(-.6,Math.min(.6,az-(ev.clientX-drag.x)*.004));el=Math.max(-.06,Math.min(.3,el+(ev.clientY-drag.y)*.003));drag.x=ev.clientX;drag.y=ev.clientY;});
['pointerup','pointercancel'].forEach(function(n){cvs.addEventListener(n,function(){drag=null;});});
function size(){var w=film.clientWidth||window.innerWidth,h=film.clientHeight||window.innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;narrow=cam.aspect<.9;fit=Math.max(1,narrow?1.1/cam.aspect:1.5/cam.aspect);if(!narrow&&SHX)cam.setViewOffset(w,h,-SHX*w,.06*h,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();}
window.addEventListener('resize',size);size();

var T=reduce?S[4]+7:0,active=false,clock=0,last=0,api={ready:function(){return ready;},onEnd:null,
  start:function(){if(!reduce)T=0;lastK=-1;if(!active){active=true;last=performance.now();requestAnimationFrame(frame);}},
  stop:function(){active=false;elIntro.style.opacity=0;},
  destroy:function(){active=false;window.removeEventListener('resize',size);renderer.dispose();cvs.remove();}};
function frame(now){if(!active)return;var dt=Math.min(.05,(now-last)/1000);last=now;
  if(ready){clock+=dt;if(!reduce)T+=dt;if(T>=TOTAL){active=false;elIntro.style.opacity=0;if(api.onEnd)api.onEnd();return;}pose(T,clock);renderer.render(scene,cam);}
  requestAnimationFrame(frame);}
return api;
}
