def rd(p): return open(p, encoding="utf-8").read()
def wr(p, s): open(p, "w", encoding="utf-8").write(s)

HERO = r'''/* =====================================================  HERO: A CHAIN OF MUSEUMS  ===================================================== */
var roomEl=$("room"),roomCanvas=$("room-gl"),flashEl=$("flash"),eraEl=$("era"),eraYear=$("era-year"),eraName=$("era-name");
var rr=new THREE.WebGLRenderer({canvas:roomCanvas,antialias:true});
rr.outputEncoding=THREE.sRGBEncoding;rr.setPixelRatio(Math.min(devicePixelRatio||1,2));
function lin(c){return new THREE.Color(c).convertSRGBToLinear()}
var BG_OUT=lin("#0b0922"),BG_IN=lin("#04041a");
var rs=new THREE.Scene();rs.background=BG_OUT.clone();rs.fog=new THREE.FogExp2(0x000000,.0031);rs.fog.color.copy(BG_OUT);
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
var MZ=[0,-85,-170,-255],MX=[0,34,-30,12],zP=MZ[3],XP=MX[3],zStart=75,TH=.64,WZ=[75,0,-85,-170,-255],WX=[0,0,34,-30,12];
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
  box(g,50,.4,22,0,-3.35,3,std(0x1a2a6a,.5));
  sign(g,"2026","The glass museum",0,29,6,"#00e5ff",38)})(G[1]);

/* museum 3, 2035: the ring museum (a huge ring, like the real Museum of the Future in Dubai) */
(function(g){
  function slits(inv){var o=mk(2048,512),c=o[1];c.fillStyle=inv?"#000000":"#e9eeff";c.fillRect(0,0,2048,512);c.fillStyle=inv?"#ffffff":"#2e3a78";
    for(var r=0;r<11;r++){var y=22+r*44,x=Math.random()*60;while(x<2048){var len=50+Math.random()*260,th=14+Math.random()*10;c.fillRect(x,y,len,th);x+=len+22+Math.random()*80}}
    var t=new THREE.CanvasTexture(o[0]);t.wrapS=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.repeat.set(2,1);return t}
  var mat=new THREE.MeshStandardMaterial({color:0xeef2ff,roughness:.32,metalness:.5,map:slits(false),emissive:MINT,emissiveMap:slits(true),emissiveIntensity:1.1});
  var ring=new THREE.Mesh(new THREE.TorusGeometry(11,3.6,28,110),mat);ring.position.set(0,1,0);ring.scale.set(.9,1.2,1);g.add(ring);
  var pl=new THREE.PointLight(MINT,1.4,70);pl.position.set(0,2,20);g.add(pl);
  box(g,40,.3,18,0,-3.35,0,std(0x0f2a4a,.5));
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

'''

FRAME = r'''  // hero: chain of museums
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
'''

p = "js/room.js"; s = rd(p)
a = s.index("/* =====================================================  HERO GATEWAY  ===================================================== */")
b = s.index("/* =====================================================  RING  ===================================================== */")
s = s[:a] + HERO + s[b:]
a = s.index("  // hero gateway\n")
b = s.index("  // ring\n")
s = s[:a] + FRAME + s[b:]
wr(p, s)

p = "index.html"; s = rd(p)
if 'id="era"' not in s:
    s = s.replace('<p id="scroll-cue">', '<p id="era" aria-hidden="true"><b id="era-year">2006</b><span id="era-name">The classical museum</span></p>\n      <p id="scroll-cue">', 1)
s = s.replace('<div class="tag tl" aria-hidden="true">Gateway</div>', '<div class="tag tl" aria-hidden="true">Museums through time</div>')
s = s.replace(">Scroll to enter<", ">Scroll to enter the museums<")
wr(p, s)

p = "css/room.css"; s = rd(p)
if "#era{" not in s:
    s += ("\n#era{position:absolute;left:clamp(1rem,3vw,2.2rem);bottom:clamp(4.4rem,10vh,6rem);margin:0;z-index:3;display:flex;flex-direction:column;gap:.4rem;opacity:0;transition:opacity .4s;pointer-events:none}\n"
          "#era.on{opacity:1}\n#era b{font-weight:900;font-style:italic;font-size:clamp(3.4rem,10vw,8rem);line-height:.85;letter-spacing:-.06em;color:var(--pink)}\n"
          "#era span{font-weight:800;font-size:clamp(1rem,2vw,1.4rem);background:#fff;color:var(--ink);padding:.1rem .7rem;width:max-content}\n")
wr(p, s)
print("museums installed")
