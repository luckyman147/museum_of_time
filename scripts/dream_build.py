"""Builds dream.html and js/dream.js: the same site, but the intro is scroll-scrubbed Flow footage of ONE dream museum."""
import re
def rd(p): return open(p, encoding="utf-8").read()
def wr(p, s): open(p, "w", encoding="utf-8").write(s)

HERO_HTML = '''<section id="room" aria-label="The path to the museum">
    <div class="stage">
      <video id="path-video" muted playsinline preload="auto" aria-hidden="true" tabindex="-1"></video>
      <div class="vignette" aria-hidden="true"></div>
      <h1 class="sr">Museum of the Future: a path to the dream museum</h1>
      <div id="path-cap" aria-hidden="true"><p class="k" id="path-k"></p><h2 id="path-h"></h2></div>
      <p id="scroll-cue"><span>Scroll to walk to the museum</span><i></i></p>
      <div id="path-barwrap" aria-hidden="true"><div id="path-bar"></div></div>
    </div>
  </section>
'''

HERO_JS = r'''/* =====================================================  HERO: SCROLL-SCRUBBED FOOTAGE OF THE DREAM MUSEUM  ===================================================== */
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

'''

HERO_FRAME = r'''  // hero: scrubbed footage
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
'''

# ---------- js ----------
s = rd("js/room.js")
a = s.index("/* =====================================================  HERO: A CHAIN OF MUSEUMS  ===================================================== */")
b = s.index("/* =====================================================  RING  ===================================================== */")
s = s[:a] + HERO_JS + s[b:]
a = s.index("  // hero: chain of museums\n")
b = s.index("  // ring\n")
s = s[:a] + HERO_FRAME + s[b:]
old = '["room","01","Home","Scroll fast to enter"]'
assert old in s, "chapter entry"
s = s.replace(old, '["room","01","Path","Scroll to walk to the museum"]')
# loader exit waits for the footage
old = "if(reduce)hideLoader();else{gsap.to(loaderEl"
assert old in s, "loader exit"
i = s.index(old)
s = s[:i] + "function leave(){" + s[i:]
j = s.index("/* never leave the loader stuck, even if animation frames are paused */", i)
j2 = j + len("/* never leave the loader stuck, even if animation frames are paused */")
s = s[:j2] + "}\nvideoReady.then(leave,leave);" + s[j2:]
wr("js/dream.js", s)

# ---------- html ----------
h = rd("index.html")
h2 = re.sub(r'<section id="room".*?</section>\n', HERO_HTML, h, count=1, flags=re.S)
assert h2 != h, "hero section"
h2 = h2.replace('<script src="js/room.js?v=8"></script>', '<script src="js/dream.js?v=1"></script>')
h2 = re.sub(r'<link rel="stylesheet" href="css/room\.css\?v=\d+">', lambda m: m.group(0) + '\n<link rel="stylesheet" href="css/dream.css?v=1">', h2, count=1)
h2 = h2.replace("id=\"sn-text\">Scroll fast to enter", "id=\"sn-text\">Scroll to walk to the museum").replace("<p id=\"scroll-note\" aria-hidden=\"true\">", "<p id=\"scroll-note\" aria-hidden=\"true\" style=\"display:none\">")
wr("dream.html", h2)

wr("css/dream.css", """#room{height:900vh}
#path-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#05051a}
.vignette{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(5,5,26,.6),transparent 24%,transparent 52%,rgba(5,5,26,.82))}
#path-cap{position:absolute;left:clamp(1rem,3vw,2.4rem);bottom:clamp(4.8rem,12vh,7.4rem);max-width:min(46rem,90vw);z-index:3;pointer-events:none;opacity:0}
#path-cap .k{margin:0 0 .6rem;display:inline-block;background:var(--pink);color:var(--ink);font-weight:800;padding:.1rem .75rem}
#path-cap h2{margin:0;font-weight:900;font-style:italic;font-size:clamp(2.2rem,6.2vw,5.4rem);line-height:.95;letter-spacing:-.045em;text-wrap:balance;text-shadow:0 2px 30px rgba(0,0,0,.45)}
#path-barwrap{position:absolute;left:0;right:0;bottom:0;height:6px;background:rgba(255,255,255,.18);z-index:3}
#path-bar{height:100%;background:linear-gradient(90deg,#00e5ff,#7a3cff,#ff2bd6);transform-origin:left;transform:scaleX(0)}
""")
print("dream.html, js/dream.js and css/dream.css built")
