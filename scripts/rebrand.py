import re
def rd(p): return open(p, encoding="utf-8").read()
def wr(p, s): open(p, "w", encoding="utf-8").write(s)

# ---------- index.html ----------
p = "index.html"; s = rd(p)
fav = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%230a0a24'/%3E"
       "%3Cpolygon points='3,12 16,4 29,12' fill='%23ff2bd6'/%3E%3Crect x='4' y='13.5' width='24' height='2' fill='white'/%3E"
       "%3Crect x='6' y='17' width='4' height='8' fill='white'/%3E%3Crect x='22' y='17' width='4' height='8' fill='white'/%3E"
       "%3Ccircle cx='16' cy='21' r='3.8' fill='none' stroke='%2300e5ff' stroke-width='2'/%3E%3Crect x='3' y='26.5' width='26' height='2.5' fill='white'/%3E%3C/svg%3E")
s = s.replace('<link rel="icon" href="data:,">', '<link rel="icon" href="' + fav + '">')
s = s.replace("<title>Musée du Réel</title>", "<title>Museum of the Future</title>")
s = re.sub(r'<meta name="description" content="[^"]*">',
           '<meta name="description" content="A museum of what humanity achieved from 2006 to 2026 and what is planned to 2045. Fly through a room of real photographs, then scroll around a ring of 41 exhibits with official videos and linked sources.">', s, count=1)
sym = ('<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><symbol id="mf-logo" viewBox="0 0 32 32">'
       '<polygon points="2,12 16,3 30,12" fill="var(--logo-a,#ff2bd6)"/><rect x="3" y="13.5" width="26" height="2" fill="currentColor"/>'
       '<rect x="5" y="17" width="4" height="9" fill="currentColor"/><rect x="23" y="17" width="4" height="9" fill="currentColor"/>'
       '<circle cx="16" cy="21.5" r="4.2" fill="none" stroke="var(--logo-b,#00e5ff)" stroke-width="2"/>'
       '<circle cx="16" cy="21.5" r="1.3" fill="var(--logo-b,#00e5ff)"/><rect x="2" y="27.5" width="28" height="2.5" fill="currentColor"/></symbol></svg>\n')
s = s.replace('<a class="skip" href="#rooms">Skip the 3D intro</a>', sym + '<a class="skip" href="#rooms">Skip the 3D intro</a>')
s = s.replace('<div class="pix" aria-hidden="true"><i></i><i></i><i></i><i></i></div>', '<svg class="mf big" aria-hidden="true"><use href="#mf-logo"/></svg>')
s = s.replace("000 / 100 — Musée du Réel, loading", "000 / 100 — Museum of the Future, loading")
s = s.replace('<span class="pix sm" aria-hidden="true"><i></i><i></i><i></i><i></i></span><b>Musée du Réel</b>', '<svg class="mf" aria-hidden="true"><use href="#mf-logo"/></svg><b>Museum of the Future</b>')
s = s.replace("(01) Musée du Réel", "(01) Museum of the Future")
s = s.replace('<h1 id="screen">\n        <span class="ln big">Real things</span>', '<h1 id="screen">\n        <span class="sr">Museum of the Future. </span>\n        <span class="ln big">Real things</span>')
s = s.replace('<span class="ln thin">2027 to 2045</span>\n      </h1>', '<span class="ln thin">2027 to 2045</span>\n        <span class="ln keep">Keep scrolling<i></i></span>\n      </h1>')
s = s.replace('<p id="scroll-cue">Scroll to enter</p>', '<p id="scroll-cue"><span>Scroll to fly in</span><i></i></p>')
s = s.replace('<p id="notice" role="status" hidden></p>', '<p id="scroll-note" aria-hidden="true"><span id="sn-text">Scroll to fly in</span><i></i></p>\n\n<p id="notice" role="status" hidden></p>')
wr(p, s)

# ---------- css ----------
p = "css/room.css"; s = rd(p)
s = s.replace("--ink:#0d0d0f;--white:#fff;--org:#ff4d1f;--pink:#ff4fa3;--blue:#2f4bff;--lime:#c8ff3d;--sun:#ffd400;--mint:#3dffc4;--violet:#8a4dff;--ac:#ff4d1f;",
              "--ink:#0a0a24;--white:#fff;--org:#ff2bd6;--pink:#00e5ff;--blue:#7a3cff;--lime:#f5ff3b;--sun:#f5ff3b;--mint:#2dffa5;--violet:#7a3cff;--coral:#ff5a5f;--ac:#ff2bd6;")
s = s.replace("#ff4d1f", "#ff2bd6").replace("#0d0d0f", "#0a0a24").replace("rgba(13,13,15,", "rgba(10,10,36,")
s = re.sub(r"/\* pixel mark \*/.*?\.pix\.sm i\{width:9px;height:9px\}\n",
           "/* logo */\n.mf{width:34px;height:34px;color:#fff;display:block;--logo-a:#ff2bd6;--logo-b:#00e5ff}\n.mf.big{width:96px;height:96px}\n", s, flags=re.S)
s = s.replace("#loader .pix i{animation:blink 1.2s infinite steps(2)}\n#loader .pix i:nth-child(3){animation-delay:.3s}#loader .pix i:nth-child(4){animation-delay:.6s}#loader .pix i:nth-child(1){animation-delay:.9s}\n@keyframes blink{50%{opacity:.25}}",
              "#loader .mf{animation:pulse 1.4s ease-in-out infinite}\n@keyframes pulse{50%{transform:scale(1.12);opacity:.7}}")
s = s.replace("#loader .pix i{animation:none}", "#loader .mf{animation:none}")
s = s.replace("background:var(--org);transform-origin:left;transform:scaleX(0)}", "background:linear-gradient(90deg,#00e5ff,#7a3cff,#ff2bd6);transform-origin:left;transform:scaleX(0)}")
s = s.replace(".marq .r2{animation:mq 46s linear infinite reverse;color:var(--org)}", ".marq .r2{animation:mq 46s linear infinite reverse;color:var(--blue)}")
s = s.replace(".marq .r2 span::after{background:var(--org)}", ".marq .r2 span::after{background:var(--blue)}")
s = s.replace("color:var(--org);letter-spacing:.04em;padding:.35em 0}", "color:var(--pink);letter-spacing:.04em;padding:.35em 0}")
old = re.search(r"#scroll-cue\{[^}]*\}", s).group(0)
new = ("#scroll-cue{position:absolute;left:50%;bottom:clamp(1rem,5vh,2.6rem);transform:translateX(-50%);margin:0;z-index:3;display:flex;align-items:center;gap:.8rem;"
       "background:var(--pink);color:var(--ink);font-weight:900;font-size:clamp(1rem,2.2vw,1.5rem);letter-spacing:-.01em;padding:.55rem 1.2rem;border:3px solid #fff;animation:bob 1.6s ease-in-out infinite}\n"
       "#scroll-cue i,#scroll-note i,#screen .keep i{display:inline-block;width:.7em;height:.7em;border-right:.18em solid currentColor;border-bottom:.18em solid currentColor;transform:rotate(45deg) translate(-.1em,-.1em)}\n"
       "@keyframes bob{50%{transform:translateX(-50%) translateY(7px)}}\n"
       "#screen .keep{margin-top:.8em;font-weight:800;font-size:clamp(.95rem,2vw,1.3rem);color:var(--pink);display:flex;align-items:center;gap:.6rem;animation:nudge 1.6s ease-in-out infinite}\n"
       "@keyframes nudge{50%{transform:translateY(6px)}}\n"
       "#scroll-note{position:fixed;right:clamp(.8rem,2vw,1.6rem);bottom:1.1rem;z-index:25;margin:0;display:flex;align-items:center;gap:.6rem;background:var(--ink);color:#fff;border:2px solid #fff;padding:.35rem .85rem;font-weight:800;font-size:.9rem;pointer-events:none}\n"
       "#scroll-note i{animation:nudge 1.6s ease-in-out infinite}\n"
       ".sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}")
s = s.replace(old, new)
s = s.replace("@media (prefers-reduced-motion:reduce){", "@media (prefers-reduced-motion:reduce){#scroll-cue,#screen .keep,#scroll-note i{animation:none}", 1)
wr(p, s)

# ---------- js ----------
p = "js/room.js"; s = rd(p)
s = s.replace('var RC={space:"#2f4bff",physics:"#ff4fa3",life:"#3dffc4",ai:"#ffd400",energy:"#ff4d1f",future:"#8a4dff"};',
              'var RC={space:"#00e5ff",physics:"#ff2bd6",life:"#2dffa5",ai:"#f5ff3b",energy:"#ff5a5f",future:"#7a3cff"};')
s = s.replace('var INK="#0d0d0f",WHITE="#ffffff",ORG="#ff4d1f",PINK="#ff4fa3",BLUE="#2f4bff";',
              'var INK="#0a0a24",WHITE="#ffffff",ORG="#ff2bd6",PINK="#00e5ff",BLUE="#7a3cff";')
s = s.replace("Musée du Réel, loading", "Museum of the Future, loading")
s = s.replace('cols=[ORG,PINK,"#ffd400","#3dffc4",BLUE,"#8a4dff"]', 'cols=[ORG,PINK,"#f5ff3b","#2dffa5",BLUE,"#ff5a5f"]')
s = s.replace("#ff4d1f", "#ff2bd6").replace("#0d0d0f", "#0a0a24")
a = '[["room","01","Home"],["rooms","02","Rooms"],["timeline","03","Timeline"],["credits","04","Credits"]].forEach(function(c){\n  var el=$(c[0]);ScrollTrigger.create({trigger:el,start:"top 55%",end:"bottom 55%",onToggle:function(s){if(s.isActive){chNum.textContent=c[1];chName.textContent=c[2]}}})});'
assert a in s, "chapter block not found"
b = ('var snText=$("sn-text");\n[["room","01","Home","Scroll to fly in"],["rooms","02","Rooms","Pick a room or keep scrolling"],["timeline","03","Timeline","Scroll to turn the ring"],["credits","04","Credits","Scroll up to go back"]].forEach(function(c){\n'
     '  var el=$(c[0]);ScrollTrigger.create({trigger:el,start:"top 55%",end:"bottom 55%",onToggle:function(s){if(s.isActive){chNum.textContent=c[1];chName.textContent=c[2];snText.textContent=c[3]}}})});')
s = s.replace(a, b)
wr(p, s)

# ---------- brand rename elsewhere ----------
for p in ["classic.html", "js/app.js", "README.md"]:
    s = rd(p).replace("Musée du Réel", "Museum of the Future")
    wr(p, s)
print("rebrand done")
