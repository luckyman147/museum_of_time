(function(){
"use strict";
var M=window.MUSEUM, EX=M.exhibits, ROOMS=M.rooms;
var $=function(id){return document.getElementById(id)};
var notice=$("notice");
function say(msg){notice.hidden=false;notice.textContent="";notice.appendChild(document.createTextNode(msg+" "));var a=document.createElement("a");a.href="classic.html";a.textContent="Open the classic version";notice.appendChild(a)}
if(!window.THREE){say("The 3D library could not load (are you offline?).");return}
if(location.protocol==="file:"){say("Photos cannot be used as 3D textures from a file:// address. Run python -m http.server in this folder and open http://localhost:8000, or use the classic version.");return}

var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* every room has its own colour world: a bright background (bg) and a deep accent (ac) for type and frames */
var COL={
  space:{bg:"#7fd0ff",ac:"#1b2bd1"},
  physics:{bg:"#ff93d2",ac:"#5b0a7a"},
  life:{bg:"#a2f0b4",ac:"#0a5a2e"},
  ai:{bg:"#ffd23f",ac:"#8f1d00"},
  energy:{bg:"#ffab73",ac:"#0b2a8a"},
  future:{bg:"#c9b8ff",ac:"#2a0a8a"}
};
var CHIP_ORDER=["space","physics","life","ai","energy","future"];
var CHIP_LABEL={space:"Space",physics:"Physics",life:"Life sciences",ai:"Artificial intelligence",energy:"Energy and materials",future:"Forecasts"};
Object.keys(COL).forEach(function(k){COL[k].bgC=new THREE.Color(COL[k].bg);COL[k].acC=new THREE.Color(COL[k].ac)});

var PAST=EX.filter(function(e){return e.wing==="past"}), NP=PAST.length;
var SP=13, GAP=18, Z0=-12, N=EX.length;
var Z={}; EX.forEach(function(e,i){Z[e.id]=Z0-i*SP-(i>=NP?GAP:0)});
var gateZ=(Z[EX[NP-1].id]+Z[EX[NP].id])/2, endZ=Z[EX[N-1].id]-16, startZ=8;

/* ---------- renderer ---------- */
var canvas=$("gl"),renderer;
try{renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,powerPreference:"high-performance"})}catch(err){say("WebGL is not available in this browser.");return}
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
var scene=new THREE.Scene(), bg=COL.space.bgC.clone();
scene.background=bg; scene.fog=new THREE.FogExp2(bg.getHex(),0.014);
var camera=new THREE.PerspectiveCamera(62,1,0.1,260);

/* ---------- helpers ---------- */
function ctex(c){var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function wrap(ctx,text,maxW){var w=text.split(" "),lines=[],cur="";w.forEach(function(x){var t=cur?cur+" "+x:x;if(ctx.measureText(t).width>maxW&&cur){lines.push(cur);cur=x}else cur=t});if(cur)lines.push(cur);return lines}
var FONT='Inter,system-ui,"Segoe UI",sans-serif';
function labelCanvas(e){
  var c=document.createElement("canvas");c.width=1024;c.height=300;var x=c.getContext("2d"),k=COL[e.room];
  x.fillStyle=k.ac;x.font='900 150px '+FONT;x.textBaseline="alphabetic";x.fillText(String(e.year),4,140);
  x.fillStyle="#15112b";x.font='600 38px '+FONT;
  x.fillText(e.wing==="future"?"Forecast":ROOMS[e.room],10,198);
  x.font='500 44px '+FONT;
  wrap(x,e.title,610).slice(0,4).forEach(function(l,i){x.fillText(l,372,58+i*54)});
  return c;
}
function floorYearCanvas(txt,col){
  var c=document.createElement("canvas");c.width=1024;c.height=384;var x=c.getContext("2d");
  x.fillStyle=col;x.font='900 330px '+FONT;x.textAlign="center";x.textBaseline="middle";x.fillText(txt,512,200);return c;
}
var glowTex=(function(){var c=document.createElement("canvas");c.width=c.height=128;var x=c.getContext("2d"),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,"rgba(255,255,255,.7)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
var UNIT=new THREE.PlaneGeometry(1,1);
function smooth(a,b,x){var t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}

/* ---------- frames ---------- */
var frames=[],hits=[],loader=new THREE.TextureLoader(),W0=6.8,H0=3.83;
EX.forEach(function(e,i){
  var fut=e.wing==="future",k=COL[e.room],g=new THREE.Group(),side=i%2===0?-1:1,im=e.images[0];
  var tm=function(o){o.transparent=true;return new THREE.MeshBasicMaterial(o)};
  var imgMat=tm({color:0xffffff});
  var img=new THREE.Mesh(UNIT,imgMat);
  var back=new THREE.Mesh(UNIT,tm({color:fut?0xffffff:k.acC}));back.position.z=-.03;
  var glow=new THREE.Mesh(UNIT,new THREE.MeshBasicMaterial({map:glowTex,color:k.acC,transparent:true,opacity:.3,depthWrite:false,fog:false}));glow.position.z=-.2;
  var lab=new THREE.Mesh(UNIT,tm({map:null,depthWrite:false}));
  var dash=null;
  if(fut){dash=new THREE.LineLoop(new THREE.BufferGeometry(),new THREE.LineDashedMaterial({color:k.acC,dashSize:.2,gapSize:.14,transparent:true}));dash.position.z=-.01}
  g.add(glow,back,img,lab);if(dash)g.add(dash);
  var st={e:e,i:i,g:g,img:img,imgMat:imgMat,back:back,glow:glow,lab:lab,dash:dash,w:W0,h:H0,tex:null,loading:false,z:Z[e.id],side:side,hover:0,fut:fut,labTex:null,vis:1,match:true,k:k};
  img.userData.st=st;g.userData.st=st;frames.push(st);hits.push(img);
  if(im){imgMat.color.set(0xe6e2f5)}
  else{ // poster for exhibits with no open-licensed photograph
    var pc=document.createElement("canvas");pc.width=1024;pc.height=576;var x=pc.getContext("2d");
    x.fillStyle="#ffffff";x.fillRect(0,0,1024,576);x.strokeStyle=k.ac;x.lineWidth=6;x.setLineDash([22,14]);x.strokeRect(40,40,944,496);
    x.setLineDash([]);x.fillStyle="#15112b";x.font='600 44px '+FONT;x.textAlign="center";
    x.fillText("No open-licensed photograph",512,262);x.fillStyle=k.ac;x.fillText("Open it for the video and sources",512,326);
    imgMat.map=ctex(pc);imgMat.needsUpdate=true;
  }
  scene.add(g);
});
function layoutFrame(st){
  var w=st.w,h=st.h;
  st.img.scale.set(w,h,1);
  st.back.scale.set(st.fut?w+.24:w+.18,st.fut?h+.24:h+.18,1);
  st.glow.scale.set(w*1.75,h*2.2,1);
  var lw=w,lh=w*300/1024;st.lab.scale.set(lw,lh,1);st.lab.position.set(0,-(h/2+.3+lh/2),0);
  if(st.dash){var a=w/2+.32,b=h/2+.32,pts=new Float32Array([-a,-b,0,a,-b,0,a,b,0,-a,b,0]);st.dash.geometry.dispose();st.dash.geometry=new THREE.BufferGeometry();st.dash.geometry.setAttribute("position",new THREE.BufferAttribute(pts,3));st.dash.computeLineDistances()}
}
frames.forEach(layoutFrame);
var dims={xoff:4.3,k:1};
function place(){
  var asp=innerWidth/innerHeight,port=asp<1;
  dims.xoff=port?2.5:5;dims.k=port?.5:1;camera.fov=port?80:62;camera.aspect=asp;camera.updateProjectionMatrix();
  frames.forEach(function(st){st.g.position.set(st.side*dims.xoff,.55,st.z)});
}
function makeLabels(){frames.forEach(function(st){if(st.labTex)st.labTex.dispose();st.labTex=ctex(labelCanvas(st.e));st.lab.material.map=st.labTex;st.lab.material.needsUpdate=true})}
makeLabels();

/* floor years, guides, gate, dust */
var floorMeshes=[];
function makeFloor(){
  floorMeshes.forEach(function(m){scene.remove(m);m.material.map.dispose()});floorMeshes=[];
  var seen={};
  EX.forEach(function(e){
    if(seen[e.year])return;seen[e.year]=1;
    var m=new THREE.Mesh(new THREE.PlaneGeometry(13,4.9),new THREE.MeshBasicMaterial({map:ctex(floorYearCanvas(String(e.year),COL[e.room].ac)),transparent:true,opacity:.3,depthWrite:false}));
    m.rotation.x=-Math.PI/2;m.position.set(0,-1.9,Z[e.id]-5.5);scene.add(m);floorMeshes.push(m);
  });
}
makeFloor();
[-1.6,1.6].forEach(function(x){
  var g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x,-1.9,startZ),new THREE.Vector3(x,-1.9,endZ)]);
  scene.add(new THREE.Line(g,new THREE.LineBasicMaterial({color:0x15112b,transparent:true,opacity:.35})));
});
var gate=new THREE.Group(),rings=[];
[[4.5,.08,"#ff2e88"],[4.05,.07,"#1b2bd1"],[3.6,.06,"#00a86b"],[3.15,.05,"#ff8a00"]].forEach(function(r){var t=new THREE.Mesh(new THREE.TorusGeometry(r[0],r[1],8,128),new THREE.MeshBasicMaterial({color:r[2]}));gate.add(t);rings.push(t)});
var gc=document.createElement("canvas");gc.width=1024;gc.height=300;
function drawGate(){var x=gc.getContext("2d");x.clearRect(0,0,1024,300);x.textAlign="center";x.fillStyle="#15112b";x.font='900 150px '+FONT;x.fillText("2026",512,140);x.font='500 46px '+FONT;x.fillText("the record ends here",512,210)}
drawGate();var gt=ctex(gc);
var gl=new THREE.Mesh(new THREE.PlaneGeometry(5.6,1.64),new THREE.MeshBasicMaterial({map:gt,transparent:true,depthWrite:false}));gl.position.set(0,.2,0);gate.add(gl);
gate.position.set(0,.55,gateZ);scene.add(gate);
if(document.fonts&&document.fonts.load){Promise.all([document.fonts.load('900 150px Inter'),document.fonts.load('500 44px Inter'),document.fonts.load('600 38px Inter')]).then(function(){makeLabels();makeFloor();drawGate();gt.needsUpdate=true}).catch(function(){})}
var DN=1700,dpos=new Float32Array(DN*3),dgeo=new THREE.BufferGeometry();
for(var d=0;d<DN;d++){dpos[d*3]=(Math.random()-.5)*34;dpos[d*3+1]=-2+Math.random()*9;dpos[d*3+2]=startZ-Math.random()*(startZ-endZ)}
dgeo.setAttribute("position",new THREE.BufferAttribute(dpos,3));
var dust=new THREE.Points(dgeo,new THREE.PointsMaterial({color:0x15112b,size:.07,transparent:true,opacity:.35,depthWrite:false}));scene.add(dust);

/* ---------- scroll + camera ---------- */
var scroller=$("scroller"),target=0,cur=0,mx=0,my=0,tmx=0,tmy=0;
function maxScroll(){return Math.max(1,scroller.offsetHeight-innerHeight)}
function onScroll(){target=Math.min(1,Math.max(0,scrollY/maxScroll()))}
addEventListener("scroll",onScroll,{passive:true});
function progressFor(z){return Math.min(1,Math.max(0,(startZ-(z+7))/(startZ-endZ)))}
function flyTo(st){scrollTo({top:progressFor(st.z)*maxScroll(),behavior:reduce?"auto":"smooth"})}
var pointer={x:0,y:0,cx:0,cy:0};
addEventListener("pointermove",function(ev){tmx=ev.clientX/innerWidth*2-1;tmy=ev.clientY/innerHeight*2-1;pointer.x=tmx;pointer.y=-tmy;pointer.cx=ev.clientX;pointer.cy=ev.clientY});

/* ---------- picking ---------- */
var ray=new THREE.Raycaster(),hovered=null,tip=$("tip");
function pick(){ray.setFromCamera({x:pointer.x,y:pointer.y},camera);var r=ray.intersectObjects(hits,false);for(var i=0;i<r.length;i++){var s=r[i].object.userData.st;if(s.vis>.5)return s}return null}
var down=null;
addEventListener("pointerdown",function(ev){down={x:ev.clientX,y:ev.clientY,t:ev.target}});
addEventListener("pointerup",function(ev){
  if(!down)return;var d=down;down=null;
  if(d.t!==canvas&&d.t.closest&&d.t.closest("button,a,#rail,#panel,#index,#outro,#chips"))return;
  if(Math.hypot(ev.clientX-d.x,ev.clientY-d.y)>8)return;
  pointer.x=ev.clientX/innerWidth*2-1;pointer.y=-(ev.clientY/innerHeight*2-1);
  var st=pick();if(st)openPanel(st.e,null);
});

/* ---------- room filter chips and keyboard ---------- */
var activeRoom="all",chipsEl=$("chips"),lastCur=null,lastCamZ=startZ;
function matches(st){return activeRoom==="all"||st.e.room===activeRoom}
function setRoom(r){
  activeRoom=r;frames.forEach(function(st){st.match=matches(st)});
  Array.prototype.forEach.call(chipsEl.children,function(b){b.setAttribute("aria-pressed",b.dataset.room===r?"true":"false")});
  if(r!=="all"){var ahead=frames.filter(function(st){return st.match&&st.z<lastCamZ-4});var go=ahead[0]||frames.filter(function(s){return s.match})[0];if(go)flyTo(go)}
}
[["all","All","#ffffff"]].concat(CHIP_ORDER.map(function(k){return[k,CHIP_LABEL[k],COL[k].bg]})).forEach(function(c){
  var b=document.createElement("button");b.type="button";b.textContent=c[1];b.dataset.room=c[0];b.style.setProperty("--c",c[2]);b.setAttribute("aria-pressed",c[0]==="all"?"true":"false");
  b.addEventListener("click",function(){setRoom(activeRoom===c[0]&&c[0]!=="all"?"all":c[0])});chipsEl.appendChild(b);
});
function step(dir){
  var list=frames.filter(function(s){return s.match});if(!list.length)return;
  var i=lastCur?lastCur.i:0,to;
  if(dir>0){to=list.filter(function(s){return s.i>i})[0]||list[list.length-1]}
  else{var before=list.filter(function(s){return s.i<i});to=before[before.length-1]||list[0]}
  flyTo(to);
}

/* ---------- render loop ---------- */
var nowEl=$("now"),nowYear=$("now-year"),nowSub=$("now-sub"),intro=$("intro"),outro=$("outro"),root=document.documentElement,tmp=new THREE.Color(),lazyTick=0,clock=new THREE.Clock(),panelOpen=false,indexOpen=false;
function ensureTextures(camZ){
  frames.forEach(function(st){
    var im=st.e.images[0];if(!im)return;var dz=Math.abs(st.z-camZ);
    if(!st.tex&&!st.loading&&dz<115){
      st.loading=true;
      loader.load(im.file,function(t){
        if(Math.abs(st.z-lastCamZ)>210){t.dispose();st.loading=false;return}
        t.encoding=THREE.sRGBEncoding;t.anisotropy=4;st.tex=t;st.loading=false;
        st.imgMat.map=t;st.imgMat.color.set(0xffffff);st.imgMat.needsUpdate=true;
        var a=t.image.height/t.image.width;st.h=Math.min(4.6,Math.max(2.6,st.w*a));
        if(a>1){st.h=4.4;st.w=st.h/a}
        layoutFrame(st);
      },undefined,function(){st.loading=false});
    }else if(st.tex&&dz>210){st.tex.dispose();st.tex=null;st.imgMat.map=null;st.imgMat.color.set(0xe6e2f5);st.imgMat.needsUpdate=true}
  });
}
function frame(){
  var dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
  cur+=(target-cur)*(reduce?1:1-Math.pow(.001,dt));
  var z=startZ+(endZ-startZ)*cur;lastCamZ=z;
  mx+=(tmx-mx)*.06;my+=(tmy-my)*.06;
  camera.position.set(reduce?0:mx*1.1,.55+(reduce?0:Math.sin(z*.06)*.06-my*.3),z);
  camera.lookAt(reduce?0:mx*2.6,.5+(reduce?0:-my*.7),z-12);
  // the world takes the colour of the rooms around you
  var n1=null,n2=null,d1=1e9,d2=1e9;
  frames.forEach(function(st){var dd=Math.abs(st.z-z);if(dd<d1){n2=n1;d2=d1;n1=st;d1=dd}else if(dd<d2){n2=st;d2=dd}});
  var w1=Math.exp(-(d1*d1)/(2*4.5*4.5)),w2=n2?Math.exp(-(d2*d2)/(2*4.5*4.5)):0;
  tmp.copy(n1.k.bgC);if(n2&&w2>0)tmp.lerpHSL(n2.k.bgC,w2/(w1+w2)); // hues slide through the spectrum instead of going grey
  bg.copy(tmp);scene.fog.color.copy(tmp);
  var hv=(!panelOpen&&!indexOpen)?pick():null;
  if(hv!==hovered){hovered=hv;canvas.style.cursor=hv?"pointer":"";if(hv){tip.textContent=hv.e.year+": "+hv.e.title;tip.classList.add("on")}else tip.classList.remove("on")}
  if(hovered){tip.style.left=pointer.cx+"px";tip.style.top=pointer.cy+"px"}
  frames.forEach(function(st){
    var dzz=Math.abs(st.z-z);
    st.hover+=((st===hovered?1:0)-st.hover)*(reduce?1:.14);
    var face=reduce?0:1-smooth(5,15,dzz);           // frames turn to face you as you reach them
    st.g.rotation.y=-st.side*(.42-.3*face)+(reduce?0:st.hover*pointer.x*.12);
    st.g.rotation.x=reduce?0:-st.hover*pointer.y*.1;
    st.g.scale.setScalar(dims.k*(1+st.hover*.06+face*.04));
    st.vis+=((st.match?1:.14)-st.vis)*(reduce?1:.12);
    st.imgMat.opacity=st.vis;st.back.material.opacity=st.vis;st.lab.material.opacity=st.vis;
    if(st.dash)st.dash.material.opacity=st.vis;
    st.glow.material.opacity=(.22+st.hover*.3+face*.12)*st.vis;
  });
  rings.forEach(function(r,i){r.rotation.z=reduce?0:t*(.15+i*.07)*(i%2?-1:1)});
  if(!reduce){var p=dgeo.attributes.position.array;for(var i=0;i<DN;i++){p[i*3+1]+=Math.sin(t*.3+i)*.0007;p[i*3]+=Math.cos(t*.2+i*1.3)*.0007}dgeo.attributes.position.needsUpdate=true}
  if(++lazyTick%3===0)ensureTextures(z);
  var curEx=EX[N-1];for(var j=0;j<N;j++){if(Z[EX[j].id]<=z+4){curEx=EX[j];break}}
  if(curEx!==lastCur){
    lastCur=curEx;var k=COL[curEx.room];
    nowYear.textContent=curEx.year;nowSub.textContent=curEx.wing==="future"?"Forecast, not a fact":ROOMS[curEx.room];
    root.style.setProperty("--ac",k.ac);root.style.setProperty("--bg",k.bg);
    Array.prototype.forEach.call($("rail").querySelectorAll("i"),function(el,ii){el.classList.toggle("on",ii===curEx.i)});
  }
  nowEl.classList.toggle("on",cur>.045&&cur<.985);chipsEl.classList.toggle("on",cur>.02&&cur<.985);
  intro.style.opacity=String(Math.max(0,1-cur/.04));
  outro.classList.toggle("on",cur>.975);
  renderer.render(scene,camera);
  requestAnimationFrame(frame);
}
function resize(){renderer.setSize(innerWidth,innerHeight,false);place()}
addEventListener("resize",resize);resize();

/* ---------- rail ---------- */
var rail=$("rail");
EX.forEach(function(e,i){
  var el=document.createElement("i");el.style.top=(progressFor(Z[e.id])*100)+"%";el.style.background=COL[e.room].ac;
  el.addEventListener("click",function(){flyTo(frames[i])});rail.appendChild(el);
});
[[2006,0],[2026,progressFor(gateZ)*100],[2045,100]].forEach(function(y){var b=document.createElement("b");b.textContent=y[0];b.style.top=y[1]+"%";rail.appendChild(b)});

/* ---------- panel and index ---------- */
function h(tag,attrs){var n=document.createElement(tag);if(attrs)for(var k in attrs){var v=attrs[k];if(v==null||v===false)continue;if(k==="class")n.className=v;else if(k==="text")n.textContent=v;else if(k.slice(0,2)==="on")n.addEventListener(k.slice(2),v);else n.setAttribute(k,v===true?"":v)}for(var i=2;i<arguments.length;i++){var c=arguments[i];if(c==null)continue;n.appendChild(typeof c==="string"?document.createTextNode(c):c)}return n}
function ext(href,text){return h("a",{href:href,target:"_blank",rel:"noopener noreferrer",text:text+" (opens in a new tab)"})}
var panel=$("panel"),phead=$("panel-head"),pbody=$("panel-body"),lastFocus=null,idx=$("index"),openBtn=$("open-index");
var CONFTXT={"certain":"Certain: astronomy fixes this date","company target":"A company's own target","planned":"An agency's plan","planned (proposal)":"A plan still being validated","planned, shifting":"A plan whose dates keep shifting"};
function playBox(v){
  var box=h("div",{class:"video"}),note=h("p",{class:"note",text:"Nothing loads from YouTube until you press play."});
  var btn=h("button",{type:"button",text:"Play video from "+v.channel,onclick:function(){
    var f=h("iframe",{src:"https://www.youtube-nocookie.com/embed/"+encodeURIComponent(v.youtubeId)+"?autoplay=1&cc_load_policy=1&rel=0",title:"Video from "+v.channel,allow:"autoplay; encrypted-media; picture-in-picture",allowfullscreen:true});
    btn.remove();note.remove();box.insertBefore(f,box.firstChild);f.focus()}});
  box.appendChild(btn);box.appendChild(note);box.appendChild(h("p",{class:"note"},ext("https://www.youtube.com/watch?v="+v.youtubeId,"Watch on YouTube")));return box;
}
function openPanel(e,from){
  lastFocus=from||document.activeElement;var k=COL[e.room];
  panel.style.setProperty("--bg",k.bg);panel.style.setProperty("--ac",k.ac);
  phead.textContent="";pbody.textContent="";
  phead.appendChild(h("div",{class:"row"},h("button",{type:"button",id:"close-panel",text:"Close",onclick:closePanel})));
  phead.appendChild(h("p",{class:"yr",text:String(e.year)}));
  phead.appendChild(h("h2",{id:"panel-title",text:e.title}));
  phead.appendChild(h("p",{class:"tag",text:e.wing==="future"?(CONFTXT[e.confidence]||"A plan"):ROOMS[e.room]}));
  e.images.forEach(function(im){pbody.appendChild(h("figure",null,h("img",{src:im.file,alt:e.title+". "+(im.title||"").replace("File:","").replace(/\.\w+$/,"")}),h("figcaption",null,"Credit: "+(im.author||"unknown")+", "+im.license+". ",ext(im.sourcePage,"Source page"))))});
  pbody.appendChild(h("p",{text:e.summary}));
  if(e.wing==="future")pbody.appendChild(h("p",{class:"note",text:"This is a forecast. Check the sources before relying on the date."}));
  if(e.videos.length){pbody.appendChild(h("h3",{text:"Watch"}));e.videos.forEach(function(v){pbody.appendChild(playBox(v))})}
  else pbody.appendChild(h("p",{class:"note",text:"No verified official video for this exhibit yet."}));
  if(e.credit)pbody.appendChild(h("p",{class:"note",text:"Basis: "+e.credit}));
  pbody.appendChild(h("h3",{text:"Sources"}));
  var ul=h("ul");e.links.forEach(function(l){ul.appendChild(h("li",null,ext(l.url,l.label)))});pbody.appendChild(ul);
  panel.scrollTop=0;closeIndex(true);panel.hidden=false;requestAnimationFrame(function(){panel.classList.add("open");panelOpen=true;$("close-panel").focus()});
}
function closePanel(){if(!panelOpen)return;panel.classList.remove("open");panelOpen=false;setTimeout(function(){if(!panelOpen)panel.hidden=true},reduce?0:380);if(lastFocus&&lastFocus.focus)lastFocus.focus()}
(function buildIndex(){
  var list=$("index-list");
  [["Recorded, 2006 to 2026","past"],["Forecast, 2027 to 2045","future"]].forEach(function(g){
    var ul=h("ul");
    EX.forEach(function(e,i){if(e.wing!==g[1])return;var k=COL[e.room];
      var yr=h("b",{text:String(e.year)});yr.style.background=k.bg;yr.style.color=k.ac;
      ul.appendChild(h("li",null,h("button",{type:"button",onclick:function(){flyTo(frames[i]);openPanel(e,openBtn)}},yr,h("span",{text:e.title}))));
    });
    list.appendChild(h("h3",{text:g[0]}));list.appendChild(ul);
  });
})();
function openIndex(){if(indexOpen)return;closePanel();idx.hidden=false;requestAnimationFrame(function(){idx.classList.add("open");indexOpen=true;openBtn.setAttribute("aria-expanded","true");$("close-index").focus()})}
function closeIndex(quiet){if(!indexOpen)return;idx.classList.remove("open");indexOpen=false;openBtn.setAttribute("aria-expanded","false");setTimeout(function(){if(!indexOpen)idx.hidden=true},reduce?0:380);if(!quiet)openBtn.focus()}
openBtn.addEventListener("click",function(){indexOpen?closeIndex():openIndex()});
$("close-index").addEventListener("click",function(){closeIndex()});
$("restart").addEventListener("click",function(){setRoom("all");scrollTo({top:0,behavior:reduce?"auto":"smooth"})});
addEventListener("keydown",function(ev){
  var box=panelOpen?panel:indexOpen?idx:null;
  if(ev.key==="Escape"){if(panelOpen)closePanel();else if(indexOpen)closeIndex();return}
  if(ev.key==="Tab"&&box){
    var f=box.querySelectorAll("a[href],button,iframe");if(!f.length)return;var a=f[0],b=f[f.length-1];
    if(ev.shiftKey&&document.activeElement===a){ev.preventDefault();b.focus()}else if(!ev.shiftKey&&document.activeElement===b){ev.preventDefault();a.focus()}
    return}
  if(box||ev.altKey||ev.ctrlKey||ev.metaKey)return;
  var tag=(document.activeElement&&document.activeElement.tagName)||"";
  if(ev.key==="ArrowRight"){ev.preventDefault();step(1)}
  else if(ev.key==="ArrowLeft"){ev.preventDefault();step(-1)}
  else if(ev.key==="Enter"&&hovered&&tag!=="BUTTON"&&tag!=="A"){openPanel(hovered.e,null)}
});
onScroll();cur=target;
requestAnimationFrame(frame);
})();
