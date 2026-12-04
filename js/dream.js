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
/* =====================================================  HERO: SCROLL-SCRUBBED FOOTAGE OF THE DREAM MUSEUM  ===================================================== */
var roomEl=$("room"),vid=$("path-video"),capK=$("path-k"),capH=$("path-h"),capEl=$("path-cap"),cue=$("scroll-cue"),pbar=$("path-bar");
var mx=0,my=0,tmx=0,tmy=0,roomP=0,roomCur=0,vidReady=false,vidDur=0,capIdx=-1;
/* ?src= is only accepted for files on this same site under /media/flow/ (so a crafted link cannot load anything else) */
function safeSrc(p,dir){if(!p)return null;try{var u=new URL(p,location.href);return u.origin===location.origin&&u.pathname.indexOf("/"+dir+"/")!==-1?u.pathname+u.search:null}catch(e){return null}}
var SRC=safeSrc((new URLSearchParams(location.search)).get("src"),"media/flow")||"media/flow/dream-museum.mp4";
var BEATS=[[0,.18,"The path","There is a museum at the end of this road."],[.18,.36,"The plaza","It holds what humanity achieved from 2006 to 2026."],[.36,.54,"The gate","Real photographs. Official videos. Linked sources."],[.54,.72,"The great hall","Then everything planned for the next twenty years."],[.72,.9,"The last door","Plans move. Records do not."],[.9,1.01,"Keep scrolling","Six rooms. Forty-one exhibits."]];
function sizeRoom(){}
ScrollTrigger.create({trigger:roomEl,start:"top top",end:"bottom bottom",onUpdate:function(s){roomP=s.progress}});
function noFootage(){notice.hidden=false;notice.textContent="The footage for the path is not installed yet (media/flow/dream-museum.mp4). ";var a=document.createElement("a");a.href="index.html";a.textContent="Open the 3D version instead";notice.appendChild(a);capH.textContent="The footage is not installed yet.";capK.textContent="Path";capEl.style.opacity=1}
/* the whole video is fetched first, so scrubbing never waits on the network */
var videoReady=fetch(SRC).then(function(r){
  if(!r.ok)throw new Error("HTTP "+r.status);
  var total=+r.headers.get("Content-Length")||0,rd=r.body&&r.body.getReader?r.body.getReader():null;
  if(!rd)return r.blob();
  var chunks=[],got=0;
  return (function pump(){return rd.read().then(function(x){if(x.done)return new Blob(chunks,{type:"video/mp4"});chunks.push(x.value);got+=x.value.length;if(total)loaderText.textContent=pad(Math.min(99,Math.round(got/total*100)))+" / 100 — Museum of the Future, loading";return pump()})})();
}).then(function(b){return new Promise(function(res,rej){vid.onloadedmetadata=function(){vidDur=vid.duration;vidReady=true;vid.pause();vid.currentTime=0;res()};vid.onerror=function(){rej(new Error("The video could not be decoded"))};vid.src=URL.createObjectURL(b);vid.load()})}).catch(function(e){noFootage(e)});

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
[["room","01","Path","Scroll to walk to the museum"],["rooms","02","Rooms","Pick a room or keep scrolling"],["timeline","03","Timeline","Scroll to turn the ring"],["credits","04","Credits","Scroll up to go back"]].forEach(function(c){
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
  // hero: scrubbed footage
  var roomVisible=y<roomEl.offsetTop+roomEl.offsetHeight;
  if(roomVisible&&vidReady){
    roomCur+=(roomP-roomCur)*(reduce?1:1-Math.pow(.0009,dt));
    var tgt=Math.min(vidDur-.05,Math.max(0,roomCur*vidDur));
    if(!vid.seeking&&Math.abs(vid.currentTime-tgt)>1/50)vid.currentTime=tgt;
    var bi=BEATS.length-1;for(var b=0;b<BEATS.length;b++){if(roomCur>=BEATS[b][0]&&roomCur<BEATS[b][1]){bi=b;break}}
    if(bi!==capIdx){capIdx=bi;capK.textContent=BEATS[bi][2];capH.textContent=BEATS[bi][3]}
    var bb=BEATS[bi],fd=Math.min(smooth(bb[0],bb[0]+.035,roomCur),1-smooth(bb[1]-.035,bb[1],roomCur));
    capEl.style.opacity=bi===0&&roomCur<.01?1:fd;capEl.style.transform="translateY("+((1-fd)*14)+"px)";
    cue.style.opacity=1-smooth(0,.04,roomCur);pbar.style.transform="scaleX("+roomCur+")";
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
function leave(){if(reduce)hideLoader();else{gsap.to(loaderEl,{clipPath:"inset(0 0 100% 0)",duration:.9,ease:"power3.inOut",delay:.1,onComplete:hideLoader});setTimeout(hideLoader,2500)} /* never leave the loader stuck, even if animation frames are paused */}
videoReady.then(leave,leave);
}
})();
