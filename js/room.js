(function(){
"use strict";
var M=window.MUSEUM,EX=M.exhibits,ROOMS=M.rooms;
var $=function(id){return document.getElementById(id)};
var notice=$("notice"),loaderEl=$("loader"),loaderText=$("loader-text");
function say(msg){notice.hidden=false;notice.textContent=msg+" ";var a=document.createElement("a");a.href="classic.html";a.textContent="Open the classic version";notice.appendChild(a)}
function hideLoader(){loaderEl.style.display="none"}
if(!window.THREE||!window.gsap||!window.ScrollTrigger){say("The 3D libraries could not load (are you offline?).");hideLoader();return}
if(location.protocol==="file:"){say("Photos cannot be used as 3D textures from a file:// address. Run python -m http.server in this folder and open http://localhost:8000, or use the classic version.");hideLoader();return}
gsap.registerPlugin(ScrollTrigger);
var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- palette ---------- */
var RC={space:"#00e5ff",physics:"#ff2bd6",life:"#2dffa5",ai:"#f5ff3b",energy:"#ff5a5f",future:"#7a3cff"};
var RLABEL={space:"Space",physics:"Physics",life:"Life sciences",ai:"Artificial intelligence",energy:"Energy and materials",future:"Forecasts"};
var INK="#0a0a24",WHITE="#ffffff",ORG="#ff2bd6",PINK="#00e5ff",BLUE="#7a3cff";
function lum(hex){var n=parseInt(hex.slice(1),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255;function f(v){return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)}return .2126*f(r)+.7152*f(g)+.0722*f(b)}
function onColor(hex){return lum(hex)>.3?INK:WHITE}
function pad(n){return String(n).padStart(3,"0")}
function smooth(a,b,x){var t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}

/* ---------- preload (the loader counts real work) ---------- */
var imgs={},total=1,loaded=0,fontsOk=false;
EX.forEach(function(e){if(e.images[0])total++});
function tick(){loaded++;loaderText.textContent=pad(Math.min(100,Math.round(loaded/total*100)))+" / 100 — Museum of the Future, loading"}
var jobs=[Promise.all([document.fonts.load('italic 900 100px Inter'),document.fonts.load('800 40px Inter'),document.fonts.load('500 40px Inter')]).catch(function(){}).then(tick)];
EX.forEach(function(e){var im=e.images[0];if(!im)return;jobs.push(new Promise(function(res){var i=new Image();i.onload=function(){imgs[e.id]=i;tick();res()};i.onerror=function(){tick();res()};i.src=im.file}))});
Promise.all(jobs).then(function(){setTimeout(init,reduce?0:350)});

/* ---------- canvas helpers ---------- */
function mk(w,h){var c=document.createElement("canvas");c.width=w;c.height=h;return[c,c.getContext("2d")]}
function tex(c){var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t}
function flipV(c){var o=mk(c.width,c.height);o[1].translate(0,c.height);o[1].scale(1,-1);o[1].drawImage(c,0,0);return o[0]}
function fit(ctx,txt,x,y,w,h,color){ctx.save();ctx.fillStyle=color;ctx.font='italic 900 '+(h/.74)+'px Inter,Arial,sans-serif';ctx.textBaseline="alphabetic";var m=ctx.measureText(txt).width||1;ctx.translate(x,y+h*.985);ctx.scale(w/m,1);ctx.fillText(txt,0,0);ctx.restore()}
function cover(ctx,img,x,y,w,h){var r=Math.max(w/img.width,h/img.height),sw=w/r,sh=h/r;ctx.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,x,y,w,h)}
function wrap(ctx,text,maxW){var w=text.split(" "),lines=[],cur="";w.forEach(function(x){var t=cur?cur+" "+x:x;if(ctx.measureText(t).width>maxW&&cur){lines.push(cur);cur=x}else cur=t});if(cur)lines.push(cur);return lines}
var UNIT=new THREE.PlaneGeometry(1,1);

function init(){
/* =====================================================  HERO: A CHAIN OF MUSEUMS  ===================================================== */
var roomEl=$("room"),roomCanvas=$("room-gl"),flashEl=$("flash"),eraEl=$("era"),eraYear=$("era-year"),eraName=$("era-name");
var rr=new THREE.WebGLRenderer({canvas:roomCanvas,antialias:true});
rr.outputEncoding=THREE.sRGBEncoding;rr.setPixelRatio(Math.min(devicePixelRatio||1,2));
function lin(c){return new THREE.Color(c).convertSRGBToLinear()}
var BG_OUT=lin("#0b0922"),BG_IN=lin("#04041a");
var rs=new THREE.Scene();rs.background=BG_OUT.clone();rs.fog=new THREE.FogExp2(0x000000,.0026);rs.fog.color.copy(BG_OUT);
var rc=new THREE.PerspectiveCamera(55,1,.1,720);
var CYAN=0x00e5ff,MAG=0xff2bd6,VIO=0x7a3cff,ACID=0xf5ff3b,MINT=0x2dffa5;
var outG=new THREE.Group(),tunG=new THREE.Group();rs.add(outG);rs.add(tunG);
rs.add(new THREE.HemisphereLight(0xb4bcff,0x1d1040,1.0));
var sun=new THREE.DirectionalLight(0xfff1dc,1.0);sun.position.set(-40,70,60);rs.add(sun);
function std(c,r,em){return new THREE.MeshStandardMaterial({color:c,roughness:r==null?.7:r,metalness:.1,emissive:em||0x000000})}
function basic(c,o){return new THREE.MeshBasicMaterial({color:lin(c),transparent:o!=null,opacity:o==null?1:o})}
function box(g,w,h,d,x,y,z,m){var b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);g.add(b);return b}
function edges(g,mesh,color,op){var e=new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry),new THREE.LineBasicMaterial({color:lin(color),transparent:true,opacity:op==null?.9:op}));e.position.copy(mesh.position);e.rotation.copy(mesh.rotation);e.scale.copy(mesh.scale);g.add(e)}
function sign(g,txt,sub,x,y,z,col,w){var o=mk(1024,400),c=o[1];c.textAlign="center";c.fillStyle=col;c.font='italic 900 250px Inter,Arial,sans-serif';c.fillText(txt,512,240);c.fillStyle="#ffffff";c.font='700 56px Inter,Arial,sans-serif';c.fillText(sub,512,332);
  var m=new THREE.Mesh(UNIT,new THREE.MeshBasicMaterial({map:tex(o[0]),transparent:true,depthWrite:false,fog:false}));m.scale.set(w,w*400/1024,1);m.position.set(x,y,z);g.add(m)}
/* the layout: four museums, each further away and off to a different side, so all show at once */
var MZ=[0,-85,-170,-255],MX=[0,52,-52,14],zP=MZ[3],XP=MX[3],zStart=90,TH=.64,WZ=[90,0,-85,-170,-255],WX=[0,0,52,-52,14];
var G=MZ.map(function(z,i){var g=new THREE.Group();g.position.set(MX[i],0,z);outG.add(g);return g});
/* sky, ground, stars */
(function(){var o=mk(4,512),x=o[1],g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,"#07061c");g.addColorStop(.5,"#1d0f52");g.addColorStop(.78,"#7a1f9c");g.addColorStop(.92,"#ff2bd6");g.addColorStop(1,"#ffb3ee");x.fillStyle=g;x.fillRect(0,0,4,512);
  var t=new THREE.CanvasTexture(o[0]);t.encoding=THREE.sRGBEncoding;
  outG.add(new THREE.Mesh(new THREE.SphereGeometry(650,24,16),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false})))})();
var grid=new THREE.GridHelper(1400,350,0x00e5ff,0x30308a);grid.position.y=-3.5;outG.add(grid);
box(outG,1400,.2,1400,0,-3.62,-200,basic(0x0a0a2e));
(function(){var n=1600,p=new Float32Array(n*3);for(var i=0;i<n;i++){var a=Math.random()*Math.PI*2,e=Math.random()*1.2+.05,r=520+Math.random()*80;p[i*3]=Math.cos(a)*r*Math.cos(e*.5);p[i*3+1]=Math.sin(e)*r*.6;p[i*3+2]=-Math.abs(Math.sin(a))*r-100}
  var g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(p,3));outG.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.2,sizeAttenuation:false,fog:false})))})();

/* museum 1, 2006: the classical hall */
(function(g){
  var cream=std(0xeadfc8,.8),stone=std(0xf8f3e8,.5),tan=std(0xd8c49e,.7),GOLD="#ffd24a";
  box(g,14,16,3,-11,4.5,0,cream);box(g,14,16,3,11,4.5,0,cream);box(g,8.2,6,3,0,8.5,0,cream);
  box(g,38.5,3.2,3.4,0,13,0,tan);box(g,34,.5,7,0,-3.25,5.5,tan);box(g,28,.5,5,0,-2.8,6.5,tan);
  var sh=new THREE.Shape();sh.moveTo(-19.5,0);sh.lineTo(19.5,0);sh.lineTo(0,6.8);sh.lineTo(-19.5,0);
  var pg=new THREE.ExtrudeGeometry(sh,{depth:3.6,bevelEnabled:false}),ped=new THREE.Mesh(pg,std(0xe2d2b0,.7));ped.position.set(0,14.6,-1.8);g.add(ped);edges(g,ped,GOLD,.9);
  [-13.5,-9.5,-5.6,5.6,9.5,13.5].forEach(function(x){var c=new THREE.Mesh(new THREE.CylinderGeometry(.85,.95,15,24),stone);c.position.set(x,4,2.4);g.add(c);box(g,2.4,.5,2.4,x,-3.25,2.4,tan);box(g,2.4,.5,2.4,x,11.75,2.4,tan)});
  var o=mk(2048,160),x=o[1];x.fillStyle="#3b2a14";x.font='900 118px Inter,Arial,sans-serif';x.textAlign="center";x.textBaseline="middle";if("letterSpacing" in x)x.letterSpacing="22px";x.fillText("MUSEUM",1024,84);
  var m=new THREE.Mesh(UNIT,new THREE.MeshBasicMaterial({map:tex(o[0]),transparent:true}));m.scale.set(35,2.7,1);m.position.set(0,13,1.75);g.add(m);
  var gold=basic(GOLD);box(g,8.8,.3,.3,0,5.6,1.7,gold);box(g,.3,9.4,.3,-4.25,1.05,1.7,gold);box(g,.3,9.4,.3,4.25,1.05,1.7,gold);
  sign(g,"2006","The classical museum",0,29,2,"#ffd24a",38)})(G[0]);

/* museum 2, 2026: the glass museum */
(function(g){
  var glass=new THREE.MeshStandardMaterial({color:0x7fe9ff,roughness:.12,metalness:.4,transparent:true,opacity:.36}),core=std(0x16235a,.6),slabM=std(0xe3e9ff,.4);
  [-1,1].forEach(function(s){var x=s*14.5;box(g,14,13,10,x,3,0,core);var gl=box(g,15.4,13.4,11.4,x,3,0,glass);edges(g,gl,"#00e5ff",.95);
    for(var i=0;i<9;i++)box(g,.22,13.4,.22,x-7+i*1.75,3,5.9,basic(CYAN))});
  var slab=box(g,48,2.2,16,0,10.6,0,slabM);edges(g,slab,"#00e5ff",1);
  var can=box(g,30,1,10,0,12.6,9,slabM);edges(g,can,"#ff2bd6",1);
  box(g,50,.4,22,0,-3.35,3,std(0x101a48,.6));
  sign(g,"2026","The glass museum",0,29,6,"#00e5ff",38)})(G[1]);

/* museum 3, 2035: the ring museum (a huge ring, like the real Museum of the Future in Dubai) */
(function(g){
  function slits(inv){var o=mk(2048,512),c=o[1];c.fillStyle=inv?"#000000":"#e9eeff";c.fillRect(0,0,2048,512);c.fillStyle=inv?"#ffffff":"#2e3a78";
    for(var r=0;r<11;r++){var y=22+r*44,x=Math.random()*60;while(x<2048){var len=50+Math.random()*260,th=14+Math.random()*10;c.fillRect(x,y,len,th);x+=len+22+Math.random()*80}}
    var t=new THREE.CanvasTexture(o[0]);t.wrapS=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.repeat.set(2,1);return t}
  var mat=new THREE.MeshStandardMaterial({color:0xeef2ff,roughness:.32,metalness:.5,map:slits(false),emissive:MINT,emissiveMap:slits(true),emissiveIntensity:1.1});
  var ring=new THREE.Mesh(new THREE.TorusGeometry(11,3.6,28,110),mat);ring.position.set(0,1,0);ring.scale.set(.9,1.2,1);g.add(ring);
  var pl=new THREE.PointLight(MINT,1.4,70);pl.position.set(0,2,20);g.add(pl);
  sign(g,"2035","The ring museum",0,31,0,"#2dffa5",38)})(G[2]);

/* museum 4, 2045: the orbital museum, with the portal */
var portalMat=new THREE.ShaderMaterial({uniforms:{t:{value:0},e:{value:0}},
  vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:"varying vec2 v;uniform float t;uniform float e;void main(){vec2 p=(v-.5)*2.;float r=length(p);float a=atan(p.y,p.x);float w=sin(r*14.-t*3.+a*3.)*.5+.5;float w2=sin(r*30.-t*5.-a*2.)*.5+.5;vec3 c1=vec3(0.,.9,1.);vec3 c2=vec3(1.,.17,.84);vec3 c3=vec3(.48,.24,1.);vec3 col=mix(mix(c1,c2,w),c3,w2*.6);float glow=smoothstep(1.3,0.,r);col=col*(.3+glow*(.9+e))+vec3(1.)*pow(glow,4.)*(.4+e);gl_FragColor=vec4(col,1.);}"});
var r4a,r4b,r4c,sats=new THREE.Group();
(function(g){
  r4a=new THREE.Mesh(new THREE.TorusGeometry(15.2,.7,12,120),basic(MAG));r4a.position.y=1;
  r4b=new THREE.Mesh(new THREE.TorusGeometry(12.8,.34,10,120),basic(CYAN));r4b.position.y=1;
  r4c=new THREE.Mesh(new THREE.TorusGeometry(18.6,.28,8,120),basic(VIO));r4c.position.y=1;r4c.rotation.x=1.15;
  var disc=new THREE.Mesh(new THREE.CircleGeometry(14.6,72),portalMat);disc.position.set(0,1,0);
  g.add(r4a,r4b,r4c,disc);sats.position.set(0,1,0);g.add(sats);
  for(var i=0;i<7;i++){var a=i/7*Math.PI*2,s=new THREE.Mesh(new THREE.SphereGeometry(.9,16,12),basic(i%2?CYAN:ACID));s.position.set(Math.cos(a)*18.6,Math.sin(a)*18.6*Math.cos(1.15)*0+Math.sin(a)*8,Math.sin(a)*17);sats.add(s)}
  sign(g,"2045","The museum beyond",0,30,0,"#b6ff4d",38)})(G[3]);

/* time tunnel behind the last portal */
(function(){var c=new THREE.Color(),a=new THREE.Color(CYAN),b=new THREE.Color(MAG),d=new THREE.Color(VIO);
  for(var i=0;i<36;i++){var f=i/35;c.copy(f<.5?a:b).lerp(f<.5?b:d,(f<.5?f*2:(f-.5)*2));
    var t=new THREE.Mesh(new THREE.TorusGeometry(5.6,.07,8,64),basic(c.getHex(),.9));t.position.set(0,.6,-6-i*4);tunG.add(t)}
  var n=800,p=new Float32Array(n*6),col=new Float32Array(n*6),pal=[a,b,d,new THREE.Color(ACID),new THREE.Color(0xffffff)].map(function(q){return q.clone().convertSRGBToLinear()});
  for(var j=0;j<n;j++){var th=Math.random()*Math.PI*2,r=3.2+Math.random()*7,z=-4-Math.random()*150,len=2+Math.random()*5,x=Math.cos(th)*r,y=Math.sin(th)*r*.7+.6,cc=pal[j%5];
    p[j*6]=x;p[j*6+1]=y;p[j*6+2]=z;p[j*6+3]=x;p[j*6+4]=y;p[j*6+5]=z-len;
    for(var k=0;k<2;k++){col[j*6+k*3]=cc.r;col[j*6+k*3+1]=cc.g;col[j*6+k*3+2]=cc.b}}
  var g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(p,3));g.setAttribute("color",new THREE.BufferAttribute(col,3));
  tunG.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.85})));
  [[2026,-22,"Now",-3.2],[2030,-46,"First lunar landings planned",3.2],[2035,-72,"LISA listens for ripples in space",-3.2],[2040,-98,"Plans keep moving",3.2],[2045,-124,"Total solar eclipse over the Americas",-3.2]].forEach(function(y){
    var o=mk(1024,512),x=o[1];x.fillStyle="#ffffff";x.font='italic 900 300px Inter,Arial,sans-serif';x.textAlign="center";x.textBaseline="alphabetic";x.fillText(String(y[0]),512,310);
    x.fillStyle="#00e5ff";x.font='600 44px Inter,Arial,sans-serif';x.fillText(y[2],512,400);
    var m=new THREE.Mesh(UNIT,new THREE.MeshBasicMaterial({map:tex(o[0]),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.scale.set(11,5.5,1);m.position.set(y[3],.6,y[1]);tunG.add(m)})})();
tunG.position.set(XP,0,zP+1.4);
/* the blast */
var BN=1700,bpos=new Float32Array(BN*3),bvel=new Float32Array(BN*3),bcol=new Float32Array(BN*3),bgeo=new THREE.BufferGeometry(),bpal=[CYAN,MAG,ACID,0xffffff,VIO].map(lin);
for(var bi=0;bi<BN;bi++){var u=Math.random()*2-1,ph=Math.random()*Math.PI*2,rr2=Math.sqrt(1-u*u),sp=6+Math.pow(Math.random(),1.6)*46;
  bvel[bi*3]=Math.cos(ph)*rr2*sp;bvel[bi*3+1]=u*sp*.8;bvel[bi*3+2]=(Math.random()*1.2-.2)*sp;var c0=bpal[bi%5];bcol[bi*3]=c0.r;bcol[bi*3+1]=c0.g;bcol[bi*3+2]=c0.b}
bgeo.setAttribute("position",new THREE.BufferAttribute(bpos,3));bgeo.setAttribute("color",new THREE.BufferAttribute(bcol,3));
var bpts=new THREE.Points(bgeo,new THREE.PointsMaterial({size:.55,vertexColors:true,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));bpts.visible=false;bpts.frustumCulled=false;rs.add(bpts);
var shock=new THREE.Mesh(new THREE.RingGeometry(.92,1,72),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));shock.position.set(XP,1,zP+.2);shock.visible=false;rs.add(shock);
var shock2=shock.clone();shock2.material=shock.material.clone();shock2.material.color.copy(lin(MAG));rs.add(shock2);
function sizeRoom(){var w=innerWidth,h=innerHeight;rr.setSize(w,h,false);rc.aspect=w/h;rc.updateProjectionMatrix()}
var roomP=0,roomCur=0,roomPrev=0,roomVel=0,blasted=false,blastT0=0,mx=0,my=0,tmx=0,tmy=0,screenEl=$("screen"),cue=$("scroll-cue"),BLAST=1.6,eraIdx=-1;
ScrollTrigger.create({trigger:roomEl,start:"top top",end:"bottom bottom",onUpdate:function(s){roomP=s.progress}});
function sstep(t){t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
function camX(z){for(var i=0;i<WZ.length-1;i++){if(z<=WZ[i]&&z>=WZ[i+1]){return WX[i]+(WX[i+1]-WX[i])*sstep((WZ[i]-z)/(WZ[i]-WZ[i+1]))}}return z>WZ[0]?WX[0]:XP}
function camZ(c){if(c<TH){var u=c/TH;return zStart-(zStart-zP)*Math.pow(u,1.45)}var v=(c-TH)/(1-TH);return zP-138*(1-Math.pow(1-v,2.4))}
var ERAS=[["2006","The classical museum","#ffd24a"],["2026","The glass museum","#00e5ff"],["2035","The ring museum","#2dffa5"],["2045","The museum beyond","#b6ff4d"]];

/* =====================================================  RING  ===================================================== */
var tlEl=$("timeline"),ringCanvas=$("ring-gl");
var gr=new THREE.WebGLRenderer({canvas:ringCanvas,antialias:true,alpha:true});
gr.outputEncoding=THREE.sRGBEncoding;gr.setPixelRatio(Math.min(devicePixelRatio||1,2));gr.setClearColor(0x000000,0);
var gs=new THREE.Scene(),gc=new THREE.PerspectiveCamera(55,1,.1,100);
var NPAST=EX.filter(function(e){return e.wing==="past"}).length;
var seq=[];EX.forEach(function(e,i){if(i===NPAST)seq.push({gate:true,year:2026});seq.push({e:e,ex:i,room:e.room,year:e.year})});
var N=seq.length,PW=5.2,PH=3.9,R=12,STEP=.44,PITCH=.36;
function posterTex(e){
  var o=mk(768,576),x=o[1],col=RC[e.room],tx=onColor(col),im=imgs[e.id];
  x.fillStyle=col;x.fillRect(0,0,768,576);
  if(im)cover(x,im,14,14,740,400);else{x.fillStyle=INK;x.fillRect(14,14,740,400);x.fillStyle=WHITE;x.font='700 34px Inter,Arial,sans-serif';x.textAlign="center";x.fillText("No open-licensed photograph.",384,200);x.fillStyle=col;x.fillText("Open it for video and sources.",384,252);x.textAlign="left"}
  fit(x,String(e.year),30,436,250,110,tx);
  x.fillStyle=tx;x.font='800 36px Inter,Arial,sans-serif';wrap(x,e.title,430).slice(0,3).forEach(function(l,i){x.fillText(l,312,466+i*40)});
  x.font='600 24px Inter,Arial,sans-serif';x.fillText(e.wing==="future"?"Forecast":RLABEL[e.room],312,430);
  x.lineWidth=14;x.strokeStyle=INK;if(e.wing==="future")x.setLineDash([34,20]);x.strokeRect(7,7,754,562);
  return tex(o[0]);
}
function gateTex(){var o=mk(768,576),x=o[1],cols=[ORG,PINK,"#f5ff3b","#2dffa5",BLUE,"#ff5a5f"];
  cols.forEach(function(c,i){x.fillStyle=c;x.fillRect(0,i*96,768,97)});
  x.fillStyle=INK;x.fillRect(40,60,688,456);fit(x,"2026",70,90,628,230,WHITE);fit(x,"THE RECORD",70,350,628,60,ORG);fit(x,"ENDS HERE",70,430,628,60,WHITE);return tex(o[0])}
var meshes=seq.map(function(it,i){
  var m=new THREE.Mesh(UNIT,new THREE.MeshBasicMaterial({map:it.gate?gateTex():posterTex(it.e),transparent:true}));
  m.scale.set(PW,PH,1);m.userData={i:i,it:it,hover:0,vis:1};gs.add(m);return m});
var ringTarget=0,ringCur=0,focus=-1,filter="all",hoverM=null,ptr={x:0,y:0,cx:0,cy:0},vel=0,lastCur=0;
function sizeRing(){var w=innerWidth,h=innerHeight;gr.setSize(w,h,false);gc.aspect=w/h;gc.fov=w/h<1?75:55;gc.updateProjectionMatrix()}
ScrollTrigger.create({trigger:tlEl,start:"top top",end:"bottom bottom",onUpdate:function(s){ringTarget=s.progress*(N-1)}});

/* ring HUD */
var capYear=$("cap-year"),capTitle=$("cap-title"),capRoom=$("cap-room"),ghost=$("ghost-year"),capOpen=$("cap-open");
function matches(it){return filter==="all"||(!it.gate&&it.room===filter)}
function setFocus(i){
  if(i===focus)return;focus=i;var it=seq[i],col=it.gate?"#ff2bd6":RC[it.room];
  capYear.textContent=it.year;ghost.textContent=it.year;
  capTitle.textContent=it.gate?"The record ends here":it.e.title;
  capRoom.textContent=it.gate?"Everything after this is a plan":(it.e.wing==="future"?"Forecast":RLABEL[it.room]);
  tlEl.style.setProperty("--ac",col);tlEl.style.setProperty("--txt",onColor(col));
  capOpen.style.display=it.gate?"none":"";
  if(!reduce)gsap.fromTo(capYear,{y:30,opacity:0},{y:0,opacity:1,duration:.45,ease:"power3.out"});
}
function seqTop(i){return tlEl.offsetTop+i/(N-1)*(tlEl.offsetHeight-innerHeight)}
function goSeq(i,instant){i=Math.max(0,Math.min(N-1,i));scrollTo({top:seqTop(i),behavior:(reduce||instant)?"auto":"smooth"})}
function step(dir){
  var f=Math.round(ringCur),i=f+dir;while(i>=0&&i<N&&!matches(seq[i]))i+=dir;
  if(i<0||i>=N)return;goSeq(i);
}
$("cap-next").addEventListener("click",function(){step(1)});
$("cap-prev").addEventListener("click",function(){step(-1)});
capOpen.addEventListener("click",function(){var it=seq[Math.round(ringCur)];if(it&&it.e)openPanel(it.e,capOpen)});
/* chips */
var chipsEl=$("chips");
function setFilter(k,jump){filter=k;Array.prototype.forEach.call(chipsEl.children,function(b){b.setAttribute("aria-pressed",b.dataset.k===k?"true":"false")});
  if(jump&&k!=="all"){var f=Math.round(ringCur),a=seq.map(function(it,i){return i}).filter(function(i){return matches(seq[i])&&i>=f});var t=a.length?a[0]:seq.map(function(it,i){return i}).filter(function(i){return matches(seq[i])})[0];if(t!=null)goSeq(t)}}
[["all","All",WHITE]].concat(["space","physics","life","ai","energy","future"].map(function(k){return[k,RLABEL[k],RC[k]]})).forEach(function(c){
  var b=document.createElement("button");b.type="button";b.textContent=c[1];b.dataset.k=c[0];b.style.setProperty("--c",c[2]);b.style.setProperty("--tc",onColor(c[2]));b.setAttribute("aria-pressed",c[0]==="all"?"true":"false");
  b.addEventListener("click",function(){setFilter(filter===c[0]&&c[0]!=="all"?"all":c[0],true)});chipsEl.appendChild(b)});

/* ---------- rooms list ---------- */
var rl=$("room-list");
["space","physics","life","ai","energy","future"].forEach(function(k){
  var n=EX.filter(function(e){return e.room===k}).length,li=document.createElement("li"),b=document.createElement("button");
  b.type="button";b.style.setProperty("--c",RC[k]);
  var t=document.createElement("span");t.textContent=RLABEL[k];var c=document.createElement("span");c.className="n";c.textContent=n+" exhibits";
  b.appendChild(t);b.appendChild(c);
  b.addEventListener("click",function(){setFilter(k,false);var idx=seq.map(function(it,i){return i}).filter(function(i){return matches(seq[i])})[0];
    var y=seqTop(idx);scrollTo({top:y,behavior:reduce?"auto":"smooth"})});
  li.appendChild(b);rl.appendChild(li)});

/* ---------- pointer ---------- */
var ray=new THREE.Raycaster();
addEventListener("pointermove",function(ev){tmx=ev.clientX/innerWidth*2-1;tmy=ev.clientY/innerHeight*2-1;ptr.x=tmx;ptr.y=-tmy;ptr.cx=ev.clientX;ptr.cy=ev.clientY});
var downAt=null;
addEventListener("pointerdown",function(ev){downAt={x:ev.clientX,y:ev.clientY,t:ev.target}});
addEventListener("pointerup",function(ev){if(!downAt)return;var d=downAt;downAt=null;if(d.t!==ringCanvas)return;if(Math.hypot(ev.clientX-d.x,ev.clientY-d.y)>8)return;
  ptr.x=ev.clientX/innerWidth*2-1;ptr.y=-(ev.clientY/innerHeight*2-1);var m=pickRing();if(m&&m.userData.it.e)openPanel(m.userData.it.e,null)});
function pickRing(){gc.updateMatrixWorld();ray.setFromCamera({x:ptr.x,y:ptr.y},gc);var vis=meshes.filter(function(m){return m.visible&&m.userData.vis>.5});var r=ray.intersectObjects(vis,false);return r.length?r[0].object:null}

/* ---------- chrome: chapters, ruler, reveals, torn edges, marquee ---------- */
var chNum=$("ch-num"),chName=$("ch-name"),rulerFill=$("ruler-fill");
var snText=$("sn-text");
[["room","01","Home","Scroll fast to enter"],["rooms","02","Rooms","Pick a room or keep scrolling"],["timeline","03","Timeline","Scroll to turn the ring"],["credits","04","Credits","Scroll up to go back"]].forEach(function(c){
  var el=$(c[0]);ScrollTrigger.create({trigger:el,start:"top 55%",end:"bottom 55%",onToggle:function(s){if(s.isActive){chNum.textContent=c[1];chName.textContent=c[2];snText.textContent=c[3];document.getElementById("scroll-note").style.display=c[1]==="01"?"none":""}}})});
function onScrollRuler(){var m=document.documentElement.scrollHeight-innerHeight;rulerFill.style.transform="scaleX("+(m>0?scrollY/m:0)+")"}
addEventListener("scroll",onScrollRuler,{passive:true});onScrollRuler();
function torn(el){var pts=["0 100%"],n=26;for(var i=0;i<=n;i++){pts.push((i/n*100).toFixed(1)+"% "+(Math.random()*62+(i%2?0:18)).toFixed(0)+"%")}pts.push("100% 100%");el.style.clipPath="polygon("+pts.join(",")+")"}
var t1=document.createElement("div");t1.className="torn";t1.setAttribute("aria-hidden","true");$("rooms").insertBefore(t1,$("rooms").firstChild);
document.querySelectorAll(".torn").forEach(torn);
if(!reduce){
  gsap.from("#room-list li",{clipPath:"inset(0 100% 0 0)",duration:.8,ease:"power3.out",stagger:.09,scrollTrigger:{trigger:"#room-list",start:"top 82%"}});
  gsap.from("#rooms h2",{yPercent:40,opacity:0,duration:.9,ease:"power3.out",scrollTrigger:{trigger:"#rooms",start:"top 70%"}});
  var rows=document.querySelectorAll(".marq .row");
  ScrollTrigger.create({onUpdate:function(s){var v=Math.max(-10,Math.min(10,s.getVelocity()/-260));gsap.to(rows,{skewX:v,duration:.35,overwrite:true,ease:"power2.out"})}});
}

/* ---------- panel and index ---------- */
function h(tag,attrs){var n=document.createElement(tag);if(attrs)for(var k in attrs){var v=attrs[k];if(v==null||v===false)continue;if(k==="class")n.className=v;else if(k==="text")n.textContent=v;else if(k.slice(0,2)==="on")n.addEventListener(k.slice(2),v);else n.setAttribute(k,v===true?"":v)}for(var i=2;i<arguments.length;i++){var c=arguments[i];if(c==null)continue;n.appendChild(typeof c==="string"?document.createTextNode(c):c)}return n}
function ext(href,text){return h("a",{href:href,target:"_blank",rel:"noopener noreferrer",text:text+" (opens in a new tab)"})}
var panel=$("panel"),phead=$("panel-head"),pbody=$("panel-body"),idx=$("index"),openBtn=$("open-index"),panelOpen=false,indexOpen=false,lastFocus=null;
var CONFTXT={"certain":"Certain: astronomy fixes this date","company target":"A company's own target","planned":"An agency's plan","planned (proposal)":"A plan still being validated","planned, shifting":"A plan whose dates keep shifting"};
function playBox(v){var box=h("div",{class:"video"}),note=h("p",{class:"note",text:"Nothing loads from YouTube until you press play."});
  var btn=h("button",{type:"button",text:"Play video from "+v.channel,onclick:function(){var f=h("iframe",{src:"https://www.youtube-nocookie.com/embed/"+encodeURIComponent(v.youtubeId)+"?autoplay=1&cc_load_policy=1&rel=0",title:"Video from "+v.channel,allow:"autoplay; encrypted-media; picture-in-picture",allowfullscreen:true});btn.remove();note.remove();box.insertBefore(f,box.firstChild);f.focus()}});
  box.appendChild(btn);box.appendChild(note);box.appendChild(h("p",{class:"note"},ext("https://www.youtube.com/watch?v="+v.youtubeId,"Watch on YouTube")));return box}
function openPanel(e,from){
  lastFocus=from||document.activeElement;var col=RC[e.room];panel.style.setProperty("--bg",col);panel.style.setProperty("--tx",onColor(col));
  phead.textContent="";pbody.textContent="";
  phead.appendChild(h("div",{class:"row"},h("button",{type:"button",id:"close-panel",text:"Close",onclick:closePanel})));
  phead.appendChild(h("p",{class:"yr",text:String(e.year)}));phead.appendChild(h("h2",{id:"panel-title",text:e.title}));
  phead.appendChild(h("p",{class:"tag",text:e.wing==="future"?(CONFTXT[e.confidence]||"A plan"):ROOMS[e.room]}));
  e.images.forEach(function(im){pbody.appendChild(h("figure",null,h("img",{src:im.file,alt:e.title+". "+(im.title||"").replace("File:","").replace(/\.\w+$/,"")}),h("figcaption",null,"Credit: "+(im.author||"unknown")+", "+im.license+". ",ext(im.sourcePage,"Source page"))))});
  pbody.appendChild(h("p",{text:e.summary}));
  if(e.wing==="future")pbody.appendChild(h("p",{class:"note",text:"This is a forecast. Check the sources before relying on the date."}));
  if(e.videos.length){pbody.appendChild(h("h3",{text:"Watch"}));e.videos.forEach(function(v){pbody.appendChild(playBox(v))})}else pbody.appendChild(h("p",{class:"note",text:"No verified official video for this exhibit yet."}));
  if(e.credit)pbody.appendChild(h("p",{class:"note",text:"Basis: "+e.credit}));
  pbody.appendChild(h("h3",{text:"Sources"}));var ul=h("ul");e.links.forEach(function(l){ul.appendChild(h("li",null,ext(l.url,l.label)))});pbody.appendChild(ul);
  panel.scrollTop=0;closeIndex(true);panel.hidden=false;requestAnimationFrame(function(){panel.classList.add("open");panelOpen=true;$("close-panel").focus()})}
function closePanel(){if(!panelOpen)return;panel.classList.remove("open");panelOpen=false;setTimeout(function(){if(!panelOpen)panel.hidden=true},reduce?0:380);if(lastFocus&&lastFocus.focus)lastFocus.focus()}
(function(){var list=$("index-list");[["Recorded, 2006 to 2026","past"],["Forecast, 2027 to 2045","future"]].forEach(function(g){var ul=h("ul");
  EX.forEach(function(e){if(e.wing!==g[1])return;var col=RC[e.room],yr=h("b",{text:String(e.year)});yr.style.background=col;yr.style.color=onColor(col);
    ul.appendChild(h("li",null,h("button",{type:"button",onclick:function(){var si=seq.findIndex(function(it){return it.e===e});goSeq(si,true);openPanel(e,openBtn)}},yr,h("span",{text:e.title}))))});
  list.appendChild(h("h3",{text:g[0]}));list.appendChild(ul)})})();
function openIndex(){if(indexOpen)return;closePanel();idx.hidden=false;requestAnimationFrame(function(){idx.classList.add("open");indexOpen=true;openBtn.setAttribute("aria-expanded","true");$("close-index").focus()})}
function closeIndex(quiet){if(!indexOpen)return;idx.classList.remove("open");indexOpen=false;openBtn.setAttribute("aria-expanded","false");setTimeout(function(){if(!indexOpen)idx.hidden=true},reduce?0:380);if(!quiet)openBtn.focus()}
openBtn.addEventListener("click",function(){indexOpen?closeIndex():openIndex()});$("close-index").addEventListener("click",function(){closeIndex()});
addEventListener("keydown",function(ev){
  var box=panelOpen?panel:indexOpen?idx:null;
  if(ev.key==="Escape"){if(panelOpen)closePanel();else if(indexOpen)closeIndex();return}
  if(ev.key==="Tab"&&box){var f=box.querySelectorAll("a[href],button,iframe");if(!f.length)return;var a=f[0],b=f[f.length-1];
    if(ev.shiftKey&&document.activeElement===a){ev.preventDefault();b.focus()}else if(!ev.shiftKey&&document.activeElement===b){ev.preventDefault();a.focus()}return}
  if(box||ev.altKey||ev.ctrlKey||ev.metaKey)return;
  var inTl=scrollY>tlEl.offsetTop-innerHeight*.5&&scrollY<tlEl.offsetTop+tlEl.offsetHeight-innerHeight*.5;
  if(inTl&&ev.key==="ArrowRight"){ev.preventDefault();step(1)}else if(inTl&&ev.key==="ArrowLeft"){ev.preventDefault();step(-1)}
  else if(inTl&&ev.key==="Enter"&&hoverM&&hoverM.userData.it.e&&document.activeElement.tagName!=="BUTTON"){openPanel(hoverM.userData.it.e,null)}});

/* ---------- frame loop ---------- */
var clock=new THREE.Clock();
function frame(){
  var dt=Math.min(clock.getDelta(),.05),k=reduce?1:1-Math.pow(.0008,dt);
  var y=scrollY,vh=innerHeight;
  mx+=(tmx-mx)*.06;my+=(tmy-my)*.06;
  // hero: chain of museums
  var roomVisible=y<roomEl.offsetTop+roomEl.offsetHeight;
  if(roomVisible){
    var tt=clock.elapsedTime;roomPrev=roomCur;roomCur+=(roomP-roomCur)*(reduce?1:1-Math.pow(.0012,dt));
    roomVel+=((roomCur-roomPrev)/Math.max(dt,.001)-roomVel)*.2;
    if(roomCur>=TH&&!blasted){blasted=true;blastT0=tt}else if(roomCur<TH-.04&&blasted){blasted=false}
    var bt=blasted?(tt-blastT0)/BLAST:2,z=camZ(roomCur),inside=z<zP-3;
    outG.visible=!inside;tunG.visible=z<zP+80;
    rs.background.copy(inside?BG_IN:BG_OUT);rs.fog.color.copy(inside?BG_IN:BG_OUT);
    portalMat.uniforms.t.value=tt;portalMat.uniforms.e.value=Math.min(1.4,Math.pow(Math.max(0,roomCur/TH),4)*1.4);
    if(!reduce){r4b.rotation.z=tt*.5;r4c.rotation.y=tt*.25;sats.rotation.z=tt*.35}
    var kick=bt<1?Math.pow(1-bt,2):0,shake=reduce?0:kick*.5,cx=camX(z),ax=camX(z-30);
    rc.position.set(cx+(reduce?0:mx*.5)+(Math.random()-.5)*shake,.6+(reduce?0:-my*.3)+(Math.random()-.5)*shake,z);
    rc.lookAt(ax+(reduce?0:mx*1.5),.8+(reduce?0:-my*.6),z-30);
    var f2=55+Math.min(34,Math.abs(roomVel)*70)+(reduce?0:kick*34);if(Math.abs(rc.fov-f2)>.05){rc.fov=f2;rc.updateProjectionMatrix()}
    var ei=z>-42?0:z>-127?1:z>-212?2:3;
    if(ei!==eraIdx){eraIdx=ei;eraYear.textContent=ERAS[ei][0];eraName.textContent=ERAS[ei][1];eraYear.style.color=ERAS[ei][2]}
    eraEl.classList.toggle("on",roomCur>.025&&roomCur<TH-.01);
    if(bt<1){bpts.visible=true;shock.visible=true;shock2.visible=true;var te=bt*BLAST,ee=1-Math.pow(1-bt,2.2);
      for(var q=0;q<BN;q++){bpos[q*3]=XP+bvel[q*3]*te*(.4+ee);bpos[q*3+1]=1+bvel[q*3+1]*te*(.4+ee);bpos[q*3+2]=zP+.2+bvel[q*3+2]*te*(.4+ee)}
      bgeo.attributes.position.needsUpdate=true;bpts.material.opacity=Math.pow(1-bt,1.2);
      var s1=1+bt*70;shock.scale.set(s1,s1,1);shock.material.opacity=(1-bt)*.9;var s2=1+Math.max(0,bt-.08)*55;shock2.scale.set(s2,s2,1);shock2.material.opacity=Math.max(0,(1-bt)-.1)*.8}
    else{bpts.visible=false;shock.visible=false;shock2.visible=false}
    flashEl.style.opacity=reduce?0:(bt<1?(bt<.09?bt/.09:Math.pow(1-(bt-.09)/.91,2)):0)*.96;
    var s=smooth(.86,.98,roomCur);screenEl.style.opacity=s;screenEl.style.transform="translate(-50%,-50%) scale("+(.92+.08*s)+")";
    cue.style.opacity=1-smooth(0,.05,roomCur);
    rr.render(rs,rc);
  }
  // ring
  var tVis=y>tlEl.offsetTop-vh&&y<tlEl.offsetTop+tlEl.offsetHeight;
  if(tVis){
    lastCur=ringCur;ringCur+=(ringTarget-ringCur)*k;vel+=((ringCur-lastCur)*60-vel)*.15;
    setFocus(Math.max(0,Math.min(N-1,Math.round(ringCur))));
    var hv=(!panelOpen&&!indexOpen)?pickRing():null;
    if(hv!==hoverM){hoverM=hv;ringCanvas.style.cursor=hv&&hv.userData.it.e?"pointer":""}
    meshes.forEach(function(m){
      var d=m.userData.i-ringCur,th=d*STEP,ad=Math.abs(d);
      m.visible=Math.abs(th)<1.75;if(!m.visible)return;
      var yy=-d*PITCH+.95;m.position.set(Math.sin(th)*R,yy,-Math.cos(th)*R);m.lookAt(0,yy,0);
      m.userData.hover+=((m===hoverM?1:0)-m.userData.hover)*(reduce?1:.15);
      var near=1-smooth(0,1.2,ad),match=matches(m.userData.it)?1:.18;
      m.userData.vis+=(match-m.userData.vis)*(reduce?1:.12);
      var sc=1+near*.14+m.userData.hover*.07;m.scale.set(PW*sc,PH*sc,1);
      m.material.opacity=m.userData.vis*(1-smooth(2.2,3.8,ad)*.85);
      m.rotation.z=reduce?0:-vel*.012*(d>0?1:-1)*.0+0;
    });
    gc.position.set(reduce?0:mx*.8,reduce?0:-my*.5,0);gc.rotation.set(reduce?0:-my*.05,reduce?0:-mx*.12,reduce?0:Math.max(-.05,Math.min(.05,-vel*.003)));
    gr.render(gs,gc);
  }
  requestAnimationFrame(frame);
}
function resize(){sizeRoom();sizeRing();ScrollTrigger.refresh()}
addEventListener("resize",function(){sizeRoom();sizeRing()});
sizeRoom();sizeRing();setFocus(0);ScrollTrigger.refresh();
document.fonts&&document.fonts.ready.then(function(){ScrollTrigger.refresh()});
requestAnimationFrame(frame);
/* loader exit */
if(reduce)hideLoader();else{gsap.to(loaderEl,{clipPath:"inset(0 0 100% 0)",duration:.9,ease:"power3.inOut",delay:.1,onComplete:hideLoader});setTimeout(hideLoader,2500)} /* never leave the loader stuck, even if animation frames are paused */
}
})();
