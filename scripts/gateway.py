import re
def rd(p): return open(p, encoding="utf-8").read()
def wr(p, s): open(p, "w", encoding="utf-8").write(s)

HERO = r'''/* =====================================================  HERO GATEWAY  ===================================================== */
var roomEl=$("room"),roomCanvas=$("room-gl"),flashEl=$("flash");
var rr=new THREE.WebGLRenderer({canvas:roomCanvas,antialias:true});
rr.outputEncoding=THREE.sRGBEncoding;rr.setPixelRatio(Math.min(devicePixelRatio||1,2));
var rs=new THREE.Scene();rs.background=new THREE.Color("#05051a");rs.fog=new THREE.FogExp2(0x05051a,.011);
var rc=new THREE.PerspectiveCamera(55,1,.1,500);
var CYAN=0x00e5ff,MAG=0xff2bd6,VIO=0x7a3cff,ACID=0xf5ff3b;
var outG=new THREE.Group(),tunG=new THREE.Group();rs.add(outG);rs.add(tunG);
rs.add(new THREE.AmbientLight(0x7070b0,.95));
var l1=new THREE.PointLight(CYAN,1.7,70);l1.position.set(0,2,12);rs.add(l1);
var l2=new THREE.PointLight(MAG,1.4,70);l2.position.set(0,16,14);rs.add(l2);
function std(c,r){return new THREE.MeshStandardMaterial({color:c,roughness:r==null?.7:r,metalness:.12})}
function basic(c,o){return new THREE.MeshBasicMaterial({color:c,transparent:o!=null,opacity:o==null?1:o})}
function box(w,h,d,x,y,z,m){var b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);return b}
/* sky dome, grid ground, stars */
(function(){var o=mk(4,512),x=o[1],g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,"#05051a");g.addColorStop(.55,"#1a0b4a");g.addColorStop(.8,"#6a1a8c");g.addColorStop(.93,"#ff2bd6");g.addColorStop(1,"#ff9be8");x.fillStyle=g;x.fillRect(0,0,4,512);
  var t=new THREE.CanvasTexture(o[0]);t.encoding=THREE.sRGBEncoding;
  outG.add(new THREE.Mesh(new THREE.SphereGeometry(300,24,16),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,fog:false})))})();
var grid=new THREE.GridHelper(500,250,0x00e5ff,0x2c2c7a);grid.position.y=-3.5;outG.add(grid);
outG.add(box(500,.2,500,0,-3.62,0,basic(0x08082a)));
(function(){var n=1400,p=new Float32Array(n*3);for(var i=0;i<n;i++){var a=Math.random()*Math.PI*2,e=Math.random()*1.2+.05,r=220+Math.random()*60;p[i*3]=Math.cos(a)*r*Math.cos(e*.5);p[i*3+1]=Math.sin(e)*r*.6;p[i*3+2]=-Math.abs(Math.sin(a))*r+60}
  var g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(p,3));outG.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.2,sizeAttenuation:false,fog:false})))})();
/* the museum facade */
var wing=std(0x1d1d66,.75),stone=std(0xdcdcff,.45),trim=std(0x2a2a80,.6);
outG.add(box(14,16,3,-11,4.5,0,wing),box(14,16,3,11,4.5,0,wing),box(8.2,6,3,0,8.5,0,wing));
outG.add(box(38.5,3.2,3.4,0,13,0,trim));
(function(){var sh=new THREE.Shape();sh.moveTo(-19.5,0);sh.lineTo(19.5,0);sh.lineTo(0,6.8);sh.lineTo(-19.5,0);
  var pg=new THREE.ExtrudeGeometry(sh,{depth:3.6,bevelEnabled:false}),ped=new THREE.Mesh(pg,std(0x26267a,.6));ped.position.set(0,14.6,-1.8);outG.add(ped);
  var ed=new THREE.LineSegments(new THREE.EdgesGeometry(pg),new THREE.LineBasicMaterial({color:MAG}));ed.position.copy(ped.position);outG.add(ed)})();
[-13.5,-9.5,-5.6,5.6,9.5,13.5].forEach(function(x){var c=new THREE.Mesh(new THREE.CylinderGeometry(.85,.95,15,24),stone);c.position.set(x,4,2.4);outG.add(c);
  outG.add(box(2.4,.5,2.4,x,-3.25,2.4,trim),box(2.4,.5,2.4,x,11.75,2.4,trim))});
(function(){var o=mk(2048,160),x=o[1];x.fillStyle="#ffffff";x.font='900 118px Inter,Arial,sans-serif';x.textAlign="center";x.textBaseline="middle";
  if("letterSpacing" in x)x.letterSpacing="14px";x.fillText("MUSEUM OF THE FUTURE",1024,84);x.fillStyle="#00e5ff";x.fillRect(120,146,1808,6);
  var t=tex(o[0]),m=new THREE.Mesh(UNIT,new THREE.MeshBasicMaterial({map:t,transparent:true}));m.scale.set(35,2.7,1);m.position.set(0,13,1.75);outG.add(m)})();
var neon=basic(CYAN);
outG.add(box(8.8,.3,.3,0,5.6,1.7,neon),box(.3,9.4,.3,-4.25,1.05,1.7,neon),box(.3,9.4,.3,4.25,1.05,1.7,neon));
/* the portal in the doorway */
var portalMat=new THREE.ShaderMaterial({uniforms:{t:{value:0},e:{value:0}},
  vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:"varying vec2 v;uniform float t;uniform float e;void main(){vec2 p=(v-.5)*2.;float r=length(p);float a=atan(p.y,p.x);float w=sin(r*14.-t*3.+a*3.)*.5+.5;float w2=sin(r*30.-t*5.-a*2.)*.5+.5;vec3 c1=vec3(0.,.9,1.);vec3 c2=vec3(1.,.17,.84);vec3 c3=vec3(.48,.24,1.);vec3 col=mix(mix(c1,c2,w),c3,w2*.6);float glow=smoothstep(1.3,0.,r);col=col*(.3+glow*(.9+e))+vec3(1.)*pow(glow,4.)*(.4+e);gl_FragColor=vec4(col,1.);}"});
var portal=new THREE.Mesh(new THREE.PlaneGeometry(8.2,9.4),portalMat);portal.position.set(0,1.05,-1.4);outG.add(portal);
/* neon arches along the approach: they whoosh past as you speed up */
var arches=[];for(var ai=0;ai<8;ai++){var ar=new THREE.Mesh(new THREE.TorusGeometry(7.4,.11,8,72),basic(ai%2?MAG:CYAN));ar.position.set(0,1,15+ai*9);outG.add(ar);arches.push(ar)}
/* time tunnel behind the door */
(function(){var c=new THREE.Color(),a=new THREE.Color(CYAN),b=new THREE.Color(MAG),d=new THREE.Color(VIO);
  for(var i=0;i<36;i++){var f=i/35;c.copy(f<.5?a:b).lerp(f<.5?b:d,(f<.5?f*2:(f-.5)*2));
    var t=new THREE.Mesh(new THREE.TorusGeometry(5.6,.07,8,64),basic(c.getHex(),.9));t.position.set(0,.6,-6-i*4);tunG.add(t)}
  var n=800,p=new Float32Array(n*6),col=new Float32Array(n*6),pal=[a,b,d,new THREE.Color(ACID),new THREE.Color(0xffffff)];
  for(var j=0;j<n;j++){var th=Math.random()*Math.PI*2,r=3.2+Math.random()*7,z=-4-Math.random()*150,len=2+Math.random()*5,x=Math.cos(th)*r,y=Math.sin(th)*r*.7+.6,cc=pal[j%5];
    p[j*6]=x;p[j*6+1]=y;p[j*6+2]=z;p[j*6+3]=x;p[j*6+4]=y;p[j*6+5]=z-len;
    for(var k=0;k<2;k++){col[j*6+k*3]=cc.r;col[j*6+k*3+1]=cc.g;col[j*6+k*3+2]=cc.b}}
  var g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(p,3));g.setAttribute("color",new THREE.BufferAttribute(col,3));
  tunG.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.85})));
  [[2026,-22,"Now",-3.2],[2030,-46,"First lunar landings planned",3.2],[2035,-72,"LISA listens for ripples in space",-3.2],[2040,-98,"Plans keep moving",3.2],[2045,-124,"Total solar eclipse over the Americas",-3.2]].forEach(function(y){
    var o=mk(1024,512),x=o[1];x.fillStyle="#ffffff";x.font='italic 900 300px Inter,Arial,sans-serif';x.textAlign="center";x.textBaseline="alphabetic";x.fillText(String(y[0]),512,310);
    x.fillStyle="#00e5ff";x.font='600 44px Inter,Arial,sans-serif';x.fillText(y[2],512,400);
    var m=new THREE.Mesh(UNIT,new THREE.MeshBasicMaterial({map:tex(o[0]),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));m.scale.set(11,5.5,1);m.position.set(y[3],.6,y[1]);tunG.add(m)})})();
/* the blast */
var BN=1700,bpos=new Float32Array(BN*3),bvel=new Float32Array(BN*3),bcol=new Float32Array(BN*3),bgeo=new THREE.BufferGeometry(),bpal=[new THREE.Color(CYAN),new THREE.Color(MAG),new THREE.Color(ACID),new THREE.Color(0xffffff),new THREE.Color(VIO)];
for(var bi=0;bi<BN;bi++){var u=Math.random()*2-1,ph=Math.random()*Math.PI*2,rr2=Math.sqrt(1-u*u),sp=6+Math.pow(Math.random(),1.6)*46;
  bvel[bi*3]=Math.cos(ph)*rr2*sp;bvel[bi*3+1]=u*sp*.8;bvel[bi*3+2]=(Math.random()*1.2-.2)*sp;var c0=bpal[bi%5];bcol[bi*3]=c0.r;bcol[bi*3+1]=c0.g;bcol[bi*3+2]=c0.b}
bgeo.setAttribute("position",new THREE.BufferAttribute(bpos,3));bgeo.setAttribute("color",new THREE.BufferAttribute(bcol,3));
var bpts=new THREE.Points(bgeo,new THREE.PointsMaterial({size:.55,vertexColors:true,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));bpts.visible=false;bpts.frustumCulled=false;rs.add(bpts);
var shock=new THREE.Mesh(new THREE.RingGeometry(.92,1,72),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));shock.position.set(0,1,-1.3);shock.visible=false;rs.add(shock);
var shock2=shock.clone();shock2.material=shock.material.clone();shock2.material.color.set(MAG);rs.add(shock2);
function sizeRoom(){var w=innerWidth,h=innerHeight;rr.setSize(w,h,false);rc.aspect=w/h;rc.updateProjectionMatrix()}
var roomP=0,roomCur=0,roomPrev=0,roomVel=0,blasted=false,blastT0=0,mx=0,my=0,tmx=0,tmy=0,screenEl=$("screen"),cue=$("scroll-cue"),BLAST=1.6;
ScrollTrigger.create({trigger:roomEl,start:"top top",end:"bottom bottom",onUpdate:function(s){roomP=s.progress}});
function camZ(c){if(c<.5){var u=c/.5;return 58-58*Math.pow(u,2.2)}var v=(c-.5)/.5;return -138*(1-Math.pow(1-v,2.4))}

'''

FRAME = r'''  // hero gateway
  var roomVisible=y<roomEl.offsetTop+roomEl.offsetHeight;
  if(roomVisible){
    var tt=clock.elapsedTime;roomPrev=roomCur;roomCur+=(roomP-roomCur)*(reduce?1:1-Math.pow(.0012,dt));
    roomVel+=((roomCur-roomPrev)/Math.max(dt,.001)-roomVel)*.2;
    if(roomCur>=.5&&!blasted){blasted=true;blastT0=tt}else if(roomCur<.46&&blasted){blasted=false}
    var bt=blasted?(tt-blastT0)/BLAST:2,z=camZ(roomCur),inside=z<-2.4;
    outG.visible=!inside;tunG.visible=z<8;
    rs.background.set(inside?"#04041a":"#05051a");rs.fog.color.set(inside?0x04041a:0x05051a);
    portalMat.uniforms.t.value=tt;portalMat.uniforms.e.value=Math.min(1.4,Math.pow(Math.max(0,roomCur/.5),3)*1.4);
    var kick=bt<1?Math.pow(1-bt,2):0,shake=reduce?0:kick*.5;
    rc.position.set((reduce?0:mx*.5*(roomCur<.5?1:.3))+(Math.random()-.5)*shake,.6+(reduce?0:-my*.3)+(Math.random()-.5)*shake,z);
    rc.rotation.set(reduce?0:-my*.04,reduce?0:-mx*.05,reduce?0:(Math.random()-.5)*shake*.03);
    var f2=55+Math.min(34,Math.abs(roomVel)*95)+(reduce?0:kick*34);if(Math.abs(rc.fov-f2)>.05){rc.fov=f2;rc.updateProjectionMatrix()}
    arches.forEach(function(a,i){a.material.opacity=1});
    if(bt<1){bpts.visible=true;shock.visible=true;shock2.visible=true;var te=bt*BLAST,ee=1-Math.pow(1-bt,2.2);
      for(var q=0;q<BN;q++){bpos[q*3]=bvel[q*3]*te*(.4+ee);bpos[q*3+1]=1+bvel[q*3+1]*te*(.4+ee);bpos[q*3+2]=-1.3+bvel[q*3+2]*te*(.4+ee)}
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
a = s.index("/* =====================================================  HERO ROOM  ===================================================== */")
b = s.index("/* =====================================================  RING  ===================================================== */")
s = s[:a] + HERO + s[b:]
a = s.index("  // room\n")
b = s.index("  // ring\n")
s = s[:a] + FRAME + s[b:]
s = s.replace('"Scroll to fly in"', '"Scroll fast to enter"')
wr(p, s)

p = "index.html"; s = rd(p)
if 'id="flash"' not in s:
    s = s.replace('<header id="bar">', '<div id="flash" aria-hidden="true"></div>\n\n<header id="bar">', 1)
s = s.replace("<span>Scroll to fly in</span>", "<span>Scroll to enter</span>")
s = s.replace('id="sn-text">Scroll to fly in', 'id="sn-text">Scroll fast to enter')
s = s.replace("(01) Museum of the Future", "Gateway")
s = s.replace('<div class="tag tr" aria-hidden="true">2006 to 2045</div>', '<div class="tag tr" aria-hidden="true">2006 to 2045</div>')
wr(p, s)

p = "css/room.css"; s = rd(p)
if "#flash{" not in s:
    s += "\n#flash{position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:28}\n#screen::before{content:\"\";position:absolute;left:-30%;right:-30%;top:-25%;bottom:-25%;background:radial-gradient(closest-side,rgba(4,4,26,.88),rgba(4,4,26,.55) 60%,transparent);z-index:-1}\n"
s = s.replace("#room{position:relative;height:420vh}", "#room{position:relative;height:560vh}")
wr(p, s)
print("gateway installed")
